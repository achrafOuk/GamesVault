"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import type { Chat, Message } from "@/types/chat";
import { $api } from "@/utils/api";
import { updateListItem } from "@/utils/query-cache-helpers";

/**
 * Hook for managing chat data with React Query
 * Provides queries and mutations for chats and messages
 */
export function useChatData(selectedChatId: number | null) {
	const queryClient = useQueryClient();

	// Query: Get all chats
	const {
		data: chats = [],
		isLoading: chatsLoading,
		isError: chatsError,
	} = $api.useQuery(
		"get", 
		"/chat"
	);

	// Get correct query keys directly from API client
	const chatsQueryKey = $api.queryOptions("get", "/chat").queryKey;
	const messagesQueryKey = (chatId: number) => $api.queryOptions("get", "/chat/{chatId}/messages", { params: { path: { chatId } } }).queryKey;

	// Query: Get messages for selected chat
	const {
		data: messagesResponse,
		isLoading: messagesLoading,
		isError: messagesError,
	} = $api.useQuery(
		"get",
		"/chat/{chatId}/messages",
		{
			params: {
				path: { chatId: selectedChatId ?? 0 },
			},
		},
		{
			enabled: selectedChatId !== null,
		},
	);

	// Extract messages array - handle both array and object response types
	const extractedMessages = Array.isArray(messagesResponse)
		? messagesResponse
		: ((messagesResponse as any)?.messages ?? []);

	// Mutation: Send message (optimistic update)
	const sendMessageMutation = $api.useMutation(
		"post",
		"/chat/{chatId}/messages",
		{
			onMutate: async (variables) => {
				const chatId = variables.params.path.chatId;
				const messageText = (variables.body as { message: string }).message;

				// Cancel outgoing refetches
				await queryClient.cancelQueries({
					queryKey: messagesQueryKey(chatId),
				});

				// Snapshot previous value
				const previousMessages = queryClient.getQueryData(
					messagesQueryKey(chatId),
				);

				// Optimistically add message
				const optimisticMessage: Message = {
					id: Date.now(), // Temporary ID
					message: messageText,
					senderId: 0, // Will be set by server
					senderUsername: "You",
					createdAt: new Date().toISOString(),
					read: false,
				};

				// Update cache with new message
				queryClient.setQueryData(
					messagesQueryKey(chatId),
					(old: any) => {
						if (Array.isArray(old)) {
							return [...old, optimisticMessage];
						}
						return {
							...old,
							messages: [...(old?.messages ?? []), optimisticMessage],
						};
					},
				);

				return { previousMessages };
			},
			onError: (_err, variables, context: any) => {
				// Rollback on error
				const chatId = variables.params.path.chatId;
				if (context?.previousMessages) {
					queryClient.setQueryData(
						messagesQueryKey(chatId),
						context.previousMessages,
					);
				}
			},
			onSettled: (_data, _error, variables) => {
				// Refetch after mutation
				const chatId = variables.params.path.chatId;
				queryClient.invalidateQueries({
					queryKey: messagesQueryKey(chatId),
				});
				queryClient.invalidateQueries({ queryKey: chatsQueryKey });
			},
		},
	);

	// Mutation: Mark chat as read
	const markAsReadMutation = $api.useMutation("patch", "/chat/{chatId}/read", {
		onMutate: async (variables) => {
			const chatId = variables.params.path.chatId;

			// Optimistically update unread count
			updateListItem<Chat>(
				queryClient,
				chatsQueryKey,
				chatId,
				(chat) => ({ ...chat, unreadCount: 0 }),
			);
		},
		onError: () => {
			// Rollback on error
			queryClient.invalidateQueries({ queryKey: chatsQueryKey });
		},
	});

	// Mutation: Start new chat
	const startChatMutation = $api.useMutation("post", "/chat/start/{userId}");

	// Actions
	const sendMessage = useCallback(
		(chatId: number, message: string) => {
			if (!message.trim()) return;
			return sendMessageMutation.mutateAsync({
				params: { path: { chatId } },
				body: { message: message.trim() },
			});
		},
		[sendMessageMutation],
	);

	const markAsRead = useCallback(
		(chatId: number) => {
			return markAsReadMutation.mutateAsync({
				params: { path: { chatId } },
			});
		},
		[markAsReadMutation],
	);

	const startChat = useCallback(
		(userId: number) => {
			return startChatMutation.mutateAsync({
				params: { path: { userId } },
			});
		},
		[startChatMutation],
	);

	return {
		// Data
		chats,
		messages: extractedMessages,
		isLoading: false,
		isChatsLoading: chatsLoading,
		isMessagesLoading: selectedChatId !== null && messagesLoading,
		isError: false,
		isChatsError: chatsError,
		isMessagesError: messagesError,

		// Actions
		sendMessage,
		markAsRead,
		startChat,

		// Mutation states (for loading indicators)
		isSending: sendMessageMutation.isPending,
		isStartingChat: startChatMutation.isPending,
	};
}
