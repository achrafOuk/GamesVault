import type { QueryClient } from "@tanstack/react-query";
import type { Chat, Message } from "@/features/chat/types/chat";
import { $api } from "@/utils/api";
import { sortChatsByLastMessage } from "./chat-helpers";

const getChatsQueryKey = () => $api.queryOptions("get", "/chat").queryKey;
const getMessagesQueryKey = (chatId: number) =>
	$api.queryOptions("get", "/chat/{chatId}/messages", {
		params: { path: { chatId } },
	}).queryKey;

export function handleNewMessage(
	queryClient: QueryClient,
	message: Message,
	selectedChatId: number | null,
) {
	const targetChatId = (message as any).chatId || selectedChatId || 0;
	// Add message to cache if not duplicate
	queryClient.setQueryData(getMessagesQueryKey(targetChatId), (old: any) => {
		const messages = Array.isArray(old) ? old : (old?.messages ?? []);

		// Prevent duplicates
		if (messages.some((m: Message) => m.id === message.id)) {
			return old;
		}

		if (Array.isArray(old)) {
			return [...messages, message];
		}
		return { ...old, messages: [...messages, message] };
	});

	// Update chat preview and sort
	queryClient.setQueryData<Chat[]>(getChatsQueryKey(), (old) => {
		if (!old) return old;

		const updated = old.map((chat) =>
			chat.id === targetChatId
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
}

export function handleMessagesRead(
	queryClient: QueryClient,
	data: { chatId: number },
) {
	queryClient.setQueryData(getMessagesQueryKey(data.chatId), (old: any) => {
		const messages = Array.isArray(old) ? old : (old?.messages ?? []);
		const updatedMessages = messages.map((m: Message) => ({
			...m,
			read: true,
		}));

		if (Array.isArray(old)) {
			return updatedMessages;
		}
		return { ...old, messages: updatedMessages };
	});
}

export function handleNewConversation(
	queryClient: QueryClient,
	data: {
		chat: {
			id: number;
			otherUser: {
				id: number;
				username: string;
				image: any;
				isOnline: boolean;
			};
		};
		message: Message;
	},
	selectedChatId: number | null,
) {
	const updatedLastMessage = {
		id: data.message.id,
		message: data.message.message,
		createdAt: data.message.createdAt,
		senderId: data.message.senderId,
	};

	// Check if chat is currently open (don't increment unread)
	const isOpen = selectedChatId === data.chat.id;

	queryClient.setQueryData<Chat[]>(getChatsQueryKey(), (old) => {
		if (!old) return old;

		const existingIndex = old.findIndex((c) => c.id === data.chat.id);

		if (existingIndex === -1) {
			// Brand new conversation - prepend to list
			const newThread: Chat = {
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
}
