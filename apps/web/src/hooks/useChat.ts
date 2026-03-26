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
                // Avoid duplicates
                if (prev.some((m) => m.id === message.id)) return prev;
                return [...prev, message];
            });

            // Update last message in chat list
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
                    // Clear typing after 3 seconds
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
            if (selectedChat && socketRef.current) {
                socketRef.current.emit("leaveChat", { chatId: selectedChat.id });
            }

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
        [selectedChat],
    );

    // Send a message via WebSocket
    const sendMessage = useCallback(
        (text: string) => {
            if (!selectedChat || !socketRef.current || !text.trim()) return;
            socketRef.current.emit("sendMessage", {
                chatId: selectedChat.id,
                message: text.trim(),
            });
        },
        [selectedChat],
    );

    // Send typing indicator
    const sendTyping = useCallback(
        (isTyping: boolean) => {
            if (!selectedChat || !socketRef.current) return;
            socketRef.current.emit("typing", {
                chatId: selectedChat.id,
                isTyping,
            });
        },
        [selectedChat],
    );

    // Start a chat with a user (e.g. from friends list)
    const startOrSelectChat = useCallback(
        async (userId: number) => {
            try {
                // Check if chat already exists
                const existingChat = chats.find(c => c.otherUser.id === userId);
                if (existingChat) {
                    await selectChat(existingChat);
                    return;
                }

                // Create new chat
                const newChatInfo = await chatService.startChat(userId);

                // Construct a new ChatThread object (assuming the backend returns enough info)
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
