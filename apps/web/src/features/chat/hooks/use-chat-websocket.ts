import type { Message } from "react-hook-form";
import { socketManager } from "@/utils/socket-manager";

type ChatWebsocketEvents = {
	joinChat: (chatId: number) => void;
	leaveChat: (chatId: number) => void;
	sendMessage: (chatId: number, message: string) => void;
	sendTyping: (chatId: number) => void;
	sendMarkAsRead: (chatId: number) => void;
};

interface ChatWebsocketCallbacks {
	newMessage: (data: Message) => void;
	userTyping: (data: { chatId: number; userId: number }) => void;
	newConversation: (data: { chatId: number; otherUserId: number }) => void;
	messagesRead: (data: { chatId: number }) => void;
}

export const useChatWebsocket = (callbacks: ChatWebsocketCallbacks) => {
	socketManager.connect("chat");

	socketManager.on("chat", "newMessage", (data: Message) => {
		callbacks.newMessage(data);
	});

	socketManager.on(
		"chat",
		"userTyping",
		(data: { chatId: number; userId: number }) => {
			callbacks.userTyping(data);
		},
	);

	socketManager.on(
		"chat",
		"newConversation",
		(data: { chatId: number; otherUserId: number }) => {
			callbacks.newConversation(data);
		},
	);

	socketManager.on("chat", "messagesRead", (data: { chatId: number }) => {
		callbacks.messagesRead(data);
	});

	const eventsEmitters: ChatWebsocketEvents = {
		joinChat: (chatId: number) => {
			socketManager.emit("chat", "joinChat", { chatId });
		},
		leaveChat: (chatId: number) => {
			socketManager.emit("chat", "leaveChat", { chatId });
		},
		sendMessage: (chatId: number, message: string) => {
			socketManager.emit("chat", "sendMessage", { chatId, message });
		},
		sendTyping: (chatId: number) => {
			socketManager.emit("chat", "sendTyping", { chatId });
		},
		sendMarkAsRead: (chatId: number) => {
			socketManager.emit("chat", "sendMarkAsRead", { chatId });
		},
	};

	return {
		eventsEmitters,
	};
};
