"use client";

import type { QueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";
import { sortChatsByLastMessage } from "../utils/chat-helpers";
import {
	CHAT_CONFIG,
	CHAT_QUERY_KEYS,
	SOCKET_NAMESPACE,
	SOCKET_URL,
} from "../utils/constants";
import type { Message, ChatResponse } from "@/types/chat";

interface UseChatWebSocketParams {
	queryClient: QueryClient;
	selectedChatId: number | null;
	onConnectionChange?: (connected: boolean) => void;
}

interface WebSocketEmitters {
	joinChat: (chatId: number) => void;
	leaveChat: (chatId: number) => void;
	sendMessage: (chatId: number, message: string) => void;
	sendTyping: (chatId: number, isTyping: boolean) => void;
}

/**
 * Hook for managing WebSocket connection and real-time chat events
 * Handles socket.io connection, events, and React Query cache updates
 */
export function useChatWebSocket({
	queryClient,
	selectedChatId,
	onConnectionChange,
}: UseChatWebSocketParams) {
	const [isConnected, setIsConnected] = useState(false);
	const [typingUser, setTypingUser] = useState<string | null>(null);
	const socketRef = useRef<Socket | null>(null);
	const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
	const selectedChatIdRef = useRef<number | null>(null);

	// Keep ref in sync
	useEffect(() => {
		selectedChatIdRef.current = selectedChatId;
	}, [selectedChatId]);

	// Initialize socket connection
	useEffect(() => {
		const token = localStorage.getItem("access_token");
		if (!token) return;

		const socket = io(`${SOCKET_URL}${SOCKET_NAMESPACE}`, {
			auth: { token },
			transports: ["websocket", "polling"],
		});

		// Connection events
		socket.on("connect", () => {
			setIsConnected(true);
			onConnectionChange?.(true);
		});

		socket.on("disconnect", () => {
			setIsConnected(false);
			onConnectionChange?.(false);
		});

		// Message events
		socket.on("newMessage", (message: Message) => {
			// Add message to cache if not duplicate
			queryClient.setQueryData(
				CHAT_QUERY_KEYS.messages(message.chatId || 0),
				(old: any) => {
					const messages = Array.isArray(old) ? old : (old?.messages ?? []);

					// Prevent duplicates
					if (messages.some((m: Message) => m.id === message.id)) {
						return old;
					}

					if (Array.isArray(old)) {
						return [...messages, message];
					}
					return { ...old, messages: [...messages, message] };
				},
			);

			// Update chat preview and sort
			queryClient.setQueryData<ChatResponse[]>(CHAT_QUERY_KEYS.chats, (old) => {
				if (!old) return old;

				const updated = old.map((chat) =>
					chat.id === message.chatId
						? {
								...chat,
								lastMessage: {
									id: message.id,
									message: message.message,
									createdAt: message.createdAt,
									senderId: message.senderId,
								},
							}
						: chat,
				);

				return sortChatsByLastMessage(updated);
			});
		});

		// Typing indicator events
		socket.on("userTyping", (data: { username: string; isTyping: boolean }) => {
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
		});

		// Read receipts
		socket.on("messagesRead", (data: { chatId: number }) => {
			queryClient.setQueryData(
				CHAT_QUERY_KEYS.messages(data.chatId),
				(old: any) => {
					const messages = Array.isArray(old) ? old : (old?.messages ?? []);
					const updatedMessages = messages.map((m: Message) => ({
						...m,
						read: true,
					}));

					if (Array.isArray(old)) {
						return updatedMessages;
					}
					return { ...old, messages: updatedMessages };
				},
			);
		});

		// New conversation event
		socket.on(
			"newConversation",
			(data: {
				chat: {
					id: number;
					otherUser: {
						id: number;
						username: string;
						image: string | null;
						isOnline: boolean;
					};
				};
				message: Message;
			}) => {
				const updatedLastMessage = {
					id: data.message.id,
					message: data.message.message,
					createdAt: data.message.createdAt,
					senderId: data.message.senderId,
				};

				// Check if chat is currently open (don't increment unread)
				const isOpen = selectedChatIdRef.current === data.chat.id;

				queryClient.setQueryData<ChatResponse[]>(CHAT_QUERY_KEYS.chats, (old) => {
					if (!old) return old;

					const existingIndex = old.findIndex((c) => c.id === data.chat.id);

					if (existingIndex === -1) {
						// Brand new conversation - prepend to list
						const newThread: ChatResponse = {
							id: data.chat.id,
							otherUser: data.chat.otherUser,
							lastMessage: updatedLastMessage,
							unreadCount: isOpen ? 0 : 1,
						};
						return [newThread, ...old];
					}

					// Existing conversation - update preview
					const updated = old.map((chat) =>
						chat.id === data.chat.id
							? {
									...chat,
									lastMessage: updatedLastMessage,
									unreadCount: isOpen
										? chat.unreadCount
										: (chat.unreadCount || 0) + 1,
								}
							: chat,
					);

					return sortChatsByLastMessage(updated);
				});
			},
		);

		socketRef.current = socket;

		// Cleanup
		return () => {
			socket.disconnect();
			socketRef.current = null;
			if (typingTimeoutRef.current) {
				clearTimeout(typingTimeoutRef.current);
			}
		};
	}, [queryClient, onConnectionChange]);

	// Handle chat room joining/leaving when selection changes
	useEffect(() => {
		const socket = socketRef.current;
		if (!socket || !selectedChatId) return;

		// Join new chat room
		socket.emit("joinChat", { chatId: selectedChatId });

		// Leave on unmount or chat change
		return () => {
			socket.emit("leaveChat", { chatId: selectedChatId });
			setTypingUser(null); // Clear typing indicator
		};
	}, [selectedChatId]);

	// Emitter functions
	const emitters: WebSocketEmitters = {
		joinChat: useCallback((chatId: number) => {
			socketRef.current?.emit("joinChat", { chatId });
		}, []),

		leaveChat: useCallback((chatId: number) => {
			socketRef.current?.emit("leaveChat", { chatId });
		}, []),

		sendMessage: useCallback((chatId: number, message: string) => {
			if (!message.trim()) return;
			socketRef.current?.emit("sendMessage", {
				chatId,
				message: message.trim(),
			});
		}, []),

		sendTyping: useCallback((chatId: number, isTyping: boolean) => {
			socketRef.current?.emit("typing", { chatId, isTyping });
		}, []),
	};

	return {
		isConnected,
		typingUser,
		...emitters,
	};
}
