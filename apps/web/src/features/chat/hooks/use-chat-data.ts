import { useQuery } from "@tanstack/react-query";
import type { Chat, ChatMessages } from "@/features/chat/types/chat";
import { $api } from "@/utils/api";
import { addListItem } from "@/utils/query-cache-helpers";

export const useConversations = () => {
	const conversationsQueryOptions = $api.queryOptions("get", "/chat");

	const conversationsQuery = useQuery(conversationsQueryOptions);

	const conversationsMutation = $api.useMutation(
		"post",
		"/chat/start/{userId}",
		{
			meta: {
				invalidatesQueries: [
					conversationsQueryOptions.queryKey as any as string,
				],
			},
			// optimistic updates
			onMutate: async (variables, context) => {
				const new_conversation: Chat = {
					id: Math.random(), // temporary ID
					lastMessage: null,
					otherUser: {
						id: variables.params.path.userId,
						username: "Loading...",
						image: null,
						isOnline: false,
					},
					unreadCount: 0,
				};

				addListItem(
					context.client,
					conversationsQueryOptions.queryKey,
					new_conversation,
				);
			},
			onSettled: (_data, _error, _variables, _context) => {
				// removed context because of _onMutateResult issue from code
			},
		},
	);

	// Removed infinite loop: conversationsMutation.mutate({ params: { path: { userId: 0 } } });

	return {
		conversations: conversationsQuery.data,
		conversationsLoading: conversationsQuery.isLoading,
		conversationsError: conversationsQuery.isError,
		conversationsMutation: conversationsMutation,
		conversationsMutationLoading: conversationsMutation.isPending,
	};
};

export const useChat = (chatId: number | null) => {
	const chatQueryOptions = $api.queryOptions("get", "/chat/{chatId}/messages", {
		params: { path: { chatId: chatId! } },
		enabled: !!chatId,
	});

	const chatQuery = useQuery({
		...chatQueryOptions,
		enabled: !!chatId,
	});

	const chatMutation = $api.useMutation("post", "/chat/{chatId}/messages", {
		meta: {
			invalidatesQueries: [chatQueryOptions.queryKey as any as string],
		},
		// optimistic updates
		onMutate: async (variables, context) => {
			const new_message = {
				chatId: chatId || 0,
				id: -1, // temporary ID
				message: variables.body.message,
				senderId: 0, // current user ID (should be replaced with actual user ID)
				senderUsername: "Me",
				// senderUsername: "Me",
				createdAt: new Date().toISOString(),
				read: true,
			};

			const chat: ChatMessages | undefined = context.client.getQueryData(
				chatQueryOptions.queryKey,
			);

			if (!chat) return;

			context.client.setQueryData(chatQueryOptions.queryKey, {
				...chat,
				messages: [new_message],
			});
		},
		onSettled(_data, _error, _variables, _onMutateResult, context) {
			context.client.invalidateQueries({
				queryKey: chatQueryOptions.queryKey,
			});
		},
	});

	const markAsReadMutation = $api.useMutation("patch", "/chat/{chatId}/read");

	return {
		messages: chatQuery.data?.messages,
		messagesTotal: chatQuery.data?.total,
		messagesLoading: chatQuery.isLoading,
		messagesError: chatQuery.isError,
		sendMessage: chatMutation.mutate,
		sendMessageLoading: chatMutation.isPending,
		markAsRead: markAsReadMutation.mutate,
		markAsReadLoading: markAsReadMutation.isPending,
	};
};
