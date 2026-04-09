"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useState, useCallback } from "react";
import { useFriendsData } from "@/features/profile/hooks/use-friends-data";
import { useChatData } from "./use-chat-data";
import { useChatWebSocket } from "./use-chat-websocket";
import type { ChatResponse } from "@/types/chat";

/**
 * Main hook that orchestrates all chat functionality
 * Combines data fetching, WebSocket events, and UI state
 */

type ChatThread = ChatResponse;

export function useChat() {
	const queryClient = useQueryClient();
	const [selectedChat, setSelectedChat] = useState<ChatThread | null>(null);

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
	const { isConnected, typingUser, sendMessage: sendMessageWs, sendTyping } = useChatWebSocket({
		queryClient,
		selectedChatId: selectedChat?.id ?? null,
	});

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
				const existingChat = chats.find((c) => c.otherUser?.id === userId);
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
		[chats, selectChat, startChatMutation],
	);

	// Send message (use WebSocket for real-time, fallback to REST API)
	const sendMessage = useCallback(
		async (text: string) => {
			if (!selectedChat || !text.trim()) return;

			// Send via WebSocket for instant delivery
			if (isConnected) {
				sendMessageWs(selectedChat.id, text);
			} else {
				// Fallback to REST API if WebSocket is disconnected
				await sendMessageMutation(selectedChat.id, text);
			}
		},
		[selectedChat, isConnected, sendMessageWs, sendMessageMutation],
	);

	// Send typing indicator
	const handleTyping = useCallback(
		(isTyping: boolean) => {
			if (!selectedChat) return;
			sendTyping(selectedChat.id, isTyping);
		},
		[selectedChat, sendTyping],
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
