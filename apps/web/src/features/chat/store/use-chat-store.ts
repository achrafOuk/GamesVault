import { create } from "zustand";
import type { Chat } from "@/types/chat";

interface ChatState {
	selectedChat: Chat | null;
	isConnected: boolean;
	typingUser: string | null;
	
	// Actions
	setSelectedChat: (chat: Chat | null) => void;
	setIsConnected: (isConnected: boolean) => void;
	setTypingUser: (username: string | null) => void;
}

export const useChatStore = create<ChatState>((set) => ({
	selectedChat: null,
	isConnected: false,
	typingUser: null,
	
	setSelectedChat: (chat) => set({ selectedChat: chat }),
	setIsConnected: (isConnected) => set({ isConnected }),
	setTypingUser: (username) => set({ typingUser: username }),
}));
