import { create } from "zustand";

interface ChatState {
	message: string;

	// Actions
	setMessage: (message: string) => void;
}

export const useChatStore = create<ChatState>((set) => ({
	message: "",
	setMessage: (message: string) => set({ message }),
}));
