"use client";

import type { QueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import { CHAT_CONFIG, SOCKET_NAMESPACE } from "../utils/constants";
import type { Message } from "@/types/chat";
import {
	useSocketConnection,
	useSocketEmit,
	useSocketEvent,
} from "@/hooks/use-socket-event";
import { useChatStore } from "../store/use-chat-store";
import {
	handleNewMessage,
	handleMessagesRead,
	handleNewConversation,
} from "../utils/chat-websocket-events";

interface UseChatWebSocketParams {
	queryClient: QueryClient;
	selectedChatId: number | null;
}

interface WebSocketEmitters {
	joinChat: (chatId: number) => void;
	leaveChat: (chatId: number) => void;
	sendMessage: (chatId: number, message: string, onSendMessage: (text: string) => void) => void;
	sendTyping: (chatId: number, isTyping: boolean) => void;
}

/**
 * Hook for managing WebSocket connection and real-time chat events
 * Handles socket.io connection, events, and React Query cache updates
 */
export function useChatWebSocket({
	queryClient,
	selectedChatId,
}: UseChatWebSocketParams) {
	const {
		isConnected,
		setIsConnected,
		typingUser,
		setTypingUser,
	} = useChatStore();

	const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

	// Connect to socket namespace
	useSocketConnection(SOCKET_NAMESPACE);
	const { emit, isConnected: checkIsConnected } = useSocketEmit(SOCKET_NAMESPACE);

	// Track connection state
	useEffect(() => {
		setIsConnected(checkIsConnected());
	}, [checkIsConnected, setIsConnected]);

	useSocketEvent(SOCKET_NAMESPACE, "connect", () => {
		setIsConnected(true);
	}, { enabled: true });

	useSocketEvent(SOCKET_NAMESPACE, "disconnect", () => {
		setIsConnected(false);
	}, { enabled: true });

	// Register chat events
	useSocketEvent(
		SOCKET_NAMESPACE,
		"newMessage",
		(message: Message) => {
			handleNewMessage(queryClient, message, selectedChatId);
		},
		{ enabled: isConnected },
	);

	useSocketEvent(
		SOCKET_NAMESPACE,
		"userTyping",
		(data: { username: string; isTyping: boolean }) => {
			if (data.isTyping) {
				setTypingUser(data.username);

				// Clear existing timeout
				if (typingTimeoutRef.current) {
					clearTimeout(typingTimeoutRef.current);
				}

				// Auto-hide after timeout
				typingTimeoutRef.current = setTimeout(
					() => setTypingUser(null),
					CHAT_CONFIG.typingTimeout,
				);
			} else {
				setTypingUser(null);
			}
		},
		{ enabled: isConnected },
	);

	useSocketEvent(
		SOCKET_NAMESPACE,
		"messagesRead",
		(data: { chatId: number }) => {
			handleMessagesRead(queryClient, data);
		},
		{ enabled: isConnected },
	);

	useSocketEvent(
		SOCKET_NAMESPACE,
		"newConversation",
		(data: any) => {
			handleNewConversation(queryClient, data, selectedChatId);
		},
		{ enabled: isConnected },
	);

	// Handle chat room joining/leaving when selection changes
	useEffect(() => {
		if (!isConnected || !selectedChatId) return;

		// Join new chat room
		emit("joinChat", { chatId: selectedChatId });

		// Leave on unmount or chat change
		return () => {
			emit("leaveChat", { chatId: selectedChatId });
			setTypingUser(null); // Clear typing indicator
		};
	}, [selectedChatId, isConnected, emit]);

	// Cleanup typing timeout on unmount
	useEffect(() => {
		return () => {
			if (typingTimeoutRef.current) {
				clearTimeout(typingTimeoutRef.current);
			}
		};
	}, []);

	// Emitter functions matching original interface
	const emitters: WebSocketEmitters = {
		joinChat: useCallback(
			(chatId: number) => {
				emit("joinChat", { chatId });
			},
			[emit],
		),

		leaveChat: useCallback(
			(chatId: number) => {
				emit("leaveChat", { chatId });
			},
			[emit],
		),

		sendMessage: useCallback(
			(chatId: number, message: string, onSendMessage: (text: string) => void) => {
				if (!message.trim()) return;
				emit("sendMessage", {
					chatId,
					message: message.trim(),
				});
			},
			[emit],
		),

		sendTyping: useCallback(
			(chatId: number, isTyping: boolean) => {
				emit("typing", { chatId, isTyping });
			},
			[emit],
		),
	};

	return {
		isConnected,
		typingUser,
		...emitters,
	};
}
