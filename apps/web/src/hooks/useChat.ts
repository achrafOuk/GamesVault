"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { io, Socket } from "socket.io-client";
import {
    chatService,
    type ChatThread,
    type ChatMessage,
} from "../services/chat.service";
import { friendsService, type FriendUser } from "../services/friends.service";

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_SERVER || "http://localhost:3000";

export function useChat() {
    const [chats, setChats] = useState<ChatThread[]>([]);
    const [friends, setFriends] = useState<FriendUser[]>([]);
    const [selectedChat, setSelectedChat] = useState<ChatThread | null>(null);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [isConnected, setIsConnected] = useState(false);
    const [typingUser, setTypingUser] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const socketRef = useRef<Socket | null>(null);
    const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    // Always reflects the latest selectedChat so socket handlers (registered once) can read it
    const selectedChatRef = useRef<ChatThread | null>(null);

    // Initialize socket connection
    useEffect(() => {
        const token = localStorage.getItem("access_token");
        if (!token) return;

        const socket = io(`${SOCKET_URL}/chat`, {
            auth: { token },
            transports: ["websocket", "polling"],
        });

        socket.on("connect", () => {
            setIsConnected(true);
            console.log("Chat socket connected");
        });

        socket.on("disconnect", () => {
            setIsConnected(false);
            console.log("Chat socket disconnected");
        });

        socket.on("newMessage", (message: ChatMessage) => {
            setMessages((prev) => {
                if (prev.some((m) => m.id === message.id)) return prev;
                return [...prev, message];
            });

            setChats((prev) =>
                prev
                    .map((chat) =>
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
                    )
                    .sort((a, b) => {
                        if (!a.lastMessage) return 1;
                        if (!b.lastMessage) return -1;
                        return (
                            new Date(b.lastMessage.createdAt).getTime() -
                            new Date(a.lastMessage.createdAt).getTime()
                        );
                    }),
            );
        });

        socket.on(
            "userTyping",
            (data: { username: string; isTyping: boolean }) => {
                if (data.isTyping) {
                    setTypingUser(data.username);
                    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
                    typingTimeoutRef.current = setTimeout(
                        () => setTypingUser(null),
                        3000,
                    );
                } else {
                    setTypingUser(null);
                }
            },
        );

        socket.on("messagesRead", () => {
            setMessages((prev) => prev.map((m) => ({ ...m, read: true })));
        });

        socket.on(
            "newConversation",
            (data: {
                chat: { id: number; otherUser: { id: number; username: string; image: string | null; isOnline: boolean } };
                message: ChatMessage;
            }) => {
                const updatedLastMessage = {
                    id: data.message.id,
                    message: data.message.message,
                    createdAt: data.message.createdAt,
                    senderId: data.message.senderId,
                };

                // Is this chat currently open? If so, skip the unread increment
                // (the user is already reading it and newMessage already updated the preview)
                const isOpen = selectedChatRef.current?.id === data.chat.id;

                setChats((prev) => {
                    const existingIndex = prev.findIndex((c) => c.id === data.chat.id);

                    if (existingIndex === -1) {
                        // Brand-new conversation — prepend to list
                        const newThread: ChatThread = {
                            id: data.chat.id,
                            otherUser: data.chat.otherUser,
                            lastMessage: updatedLastMessage,
                            unreadCount: 1,
                        };
                        return [newThread, ...prev];
                    }

                    // Existing conversation — update preview; only bump badge if not open
                    return prev
                        .map((chat) =>
                            chat.id === data.chat.id
                                ? {
                                    ...chat,
                                    lastMessage: updatedLastMessage,
                                    unreadCount: isOpen
                                        ? chat.unreadCount
                                        : (chat.unreadCount || 0) + 1,
                                }
                                : chat,
                        )
                        .sort((a, b) => {
                            if (!a.lastMessage) return 1;
                            if (!b.lastMessage) return -1;
                            return (
                                new Date(b.lastMessage.createdAt).getTime() -
                                new Date(a.lastMessage.createdAt).getTime()
                            );
                        });
                });
            },
        );

        socketRef.current = socket;

        return () => {
            socket.disconnect();
            socketRef.current = null;
        };
    }, []);

    // Load chats and friends
    useEffect(() => {
        const loadData = async () => {
            try {
                const [chatsData, friendsData] = await Promise.all([
                    chatService.getChats(),
                    friendsService.getFriends()
                ]);
                setChats(chatsData);
                setFriends(friendsData);
            } catch (err) {
                console.error("Failed to load chat data:", err);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    // Select a chat and load messages
    const selectChat = useCallback(
        async (chat: ChatThread) => {
            // Leave previous room
            if (selectedChatRef.current && socketRef.current) {
                socketRef.current.emit("leaveChat", { chatId: selectedChatRef.current.id });
            }

            selectedChatRef.current = chat;
            setSelectedChat(chat);
            setMessages([]);
            setTypingUser(null);

            // Join new room
            if (socketRef.current) {
                socketRef.current.emit("joinChat", { chatId: chat.id });
            }

            // Load messages
            try {
                const data = await chatService.getMessages(chat.id);
                setMessages(data.messages);
            } catch (err) {
                console.error("Failed to load messages:", err);
            }

            // Mark as read
            try {
                await chatService.markAsRead(chat.id);
                setChats((prev) =>
                    prev.map((c) =>
                        c.id === chat.id ? { ...c, unreadCount: 0 } : c,
                    ),
                );
            } catch (err) {
                // ignore read errors
            }
        },
        [],
    );

    // Send a message via WebSocket
    const sendMessage = useCallback(
        (text: string) => {
            if (!selectedChatRef.current || !socketRef.current || !text.trim()) return;
            socketRef.current.emit("sendMessage", {
                chatId: selectedChatRef.current.id,
                message: text.trim(),
            });
        },
        [],
    );

    // Send typing indicator
    const sendTyping = useCallback(
        (isTyping: boolean) => {
            if (!selectedChatRef.current || !socketRef.current) return;
            socketRef.current.emit("typing", {
                chatId: selectedChatRef.current.id,
                isTyping,
            });
        },
        [],
    );

    // Start a chat with a user (e.g. from friends list)
    const startOrSelectChat = useCallback(
        async (userId: number) => {
            try {
                const existingChat = chats.find(c => c.otherUser.id === userId);
                if (existingChat) {
                    await selectChat(existingChat);
                    return;
                }

                const newChatInfo = await chatService.startChat(userId);

                const newThread: ChatThread = {
                    id: newChatInfo.id,
                    otherUser: {
                        id: newChatInfo.otherUser.id,
                        username: newChatInfo.otherUser.username,
                        image: newChatInfo.otherUser.image,
                        isOnline: newChatInfo.otherUser.isOnline || false,
                    },
                    lastMessage: null,
                    unreadCount: 0,
                };

                setChats(prev => [newThread, ...prev]);
                await selectChat(newThread);
            } catch (err) {
                console.error("Failed to start chat:", err);
            }
        },
        [chats, selectChat]
    );

    return {
        chats,
        friends,
        selectedChat,
        messages,
        isConnected,
        typingUser,
        loading,
        selectChat,
        startOrSelectChat,
        sendMessage,
        sendTyping,
        setChats,
    };
}
