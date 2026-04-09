"use client";

	import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useRef, useEffect } from "react";
import { useFriendsData } from "@/features/profile/hooks/use-friends-data";
import { $api } from "@/utils/api";
import type { Chat } from "@/types/chat";
import { useChatData } from "./use-chat-data";
import { useChatWebSocket } from "./use-chat-websocket";
import { useChatStore } from "../store/use-chat-store";

/**
 * Main hook that orchestrates all chat functionality
 * Combines data fetching, WebSocket events, and UI state
 */

type ChatThread = Chat;

export function useChat() {
	const queryClient = useQueryClient();
	const { selectedChat, setSelectedChat, isConnected, typingUser } = useChatStore();

	// Get friends list (reusing existing hook)
	const { friends } = useFriendsData();

	// Get chat data with React Query
	const {
		chats,
		messages,
		isLoading,
		isChatsLoading,
		isMessagesLoading,
		isError,
		isChatsError,
		isMessagesError,
		sendMessage: sendMessageMutation,
		markAsRead,
		startChat: startChatMutation,
		isSending,
	} = useChatData(selectedChat?.id ?? null);



	// WebSocket connection and real-time updates
	const {
		sendMessage: sendMessageWs,
		sendTyping,
	} = useChatWebSocket({
		queryClient,
		selectedChatId: selectedChat?.id ?? null,
	});

	// Use refs for stable callbacks to avoid re-renders
	const isConnectedRef = useRef(isConnected);
	useEffect(() => {
		isConnectedRef.current = isConnected;
	}, [isConnected]);

	const selectedChatId = selectedChat?.id ?? null;

	// Select a chat and load messages
	const selectChat = useCallback(
		async (chat: ChatThread) => {
			setSelectedChat(chat);

			// Mark as read
			try {
				await markAsRead(chat.id);
			} catch (err) {
				console.error("Failed to mark as read:", err);
			}
		},
		[markAsRead],
	);

	// Start or select chat with a user
	const startOrSelectChat = useCallback(
		async (userId: number) => {
			try {
				// Check if chat already exists
				const chatsQueryKey = $api.queryOptions("get", "/chat").queryKey;
				const existingChats = queryClient.getQueryData<Chat[]>(chatsQueryKey) || [];
				const existingChat = existingChats.find((c) => c.otherUser?.id === userId);
				if (existingChat) {
					await selectChat(existingChat);
					return;
				}

				// Start new chat
				const newChatInfo = await startChatMutation(userId);
				if (!newChatInfo) return;

				const newThread: ChatThread = {
					id: (newChatInfo as any).id,
					otherUser: {
						id: (newChatInfo as any).otherUser.id,
						username: (newChatInfo as any).otherUser.username,
						image: (newChatInfo as any).otherUser.image,
						isOnline: (newChatInfo as any).otherUser.isOnline || false,
					},
					lastMessage: null,
					unreadCount: 0,
				};

				setSelectedChat(newThread);
			} catch (err) {
				console.error("Failed to start chat:", err);
			}
		},
		[selectChat, startChatMutation, queryClient],
	);

	// Send message (use WebSocket for real-time, fallback to REST API)
	const sendMessage = useCallback(
		async (text: string) => {
			if (!selectedChatId || !text.trim()) return;

			// Send via WebSocket for instant delivery
			if (isConnectedRef.current) {
				sendMessageWs(selectedChatId, text);
			} else {
				// Fallback to REST API if WebSocket is disconnected
				await sendMessageMutation(selectedChatId, text);
			}
		},
		[selectedChatId, sendMessageWs, sendMessageMutation],
	);

	// Send typing indicator
	const handleTyping = useCallback(
		(isTyping: boolean) => {
			if (!selectedChatId) return;
			sendTyping(selectedChatId, isTyping);
		},
		[selectedChatId, sendTyping],
	);

	return {
		// Data
		chats,
		friends: friends ?? [],
		selectedChat,
		messages,
		typingUser,

		// State
		loading: isLoading,
		isChatsLoading,
		isMessagesLoading,
		isConnected,
		isSending,
		isError,
		isChatsError,
		isMessagesError,

		// Actions
		selectChat,
		startOrSelectChat,
		sendMessage,
		sendTyping: handleTyping,
	};
}
