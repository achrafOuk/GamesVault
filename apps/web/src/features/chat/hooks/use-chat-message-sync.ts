import { useQueryClient } from "@tanstack/react-query";
import { useSocketEvent } from "@/hooks/use-socket-event";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { $api } from "@/utils/api";
import { updateListItem } from "@/utils/query-cache-helpers";
import type { Chat, Message, MessageResponse } from "../types/chat";

export function useChatMessageSync(selectedChatId: number | null) {
	const queryClient = useQueryClient();
	const { id: currentUserId } = useCurrentUser();

	const conversationsQueryOptions = $api.queryOptions("get", "/chat");

	useSocketEvent<MessageResponse>(
		"chat",
		"newMessage",
		(messageResponse: MessageResponse) => {
			const chatMessagesQueryOptions = $api.queryOptions(
				"get",
				"/chat/{chatId}/messages",
				{
					params: { path: { chatId: selectedChatId! } },
				},
				{
					enabled: !!selectedChatId,
				},
			);

			if (
				messageResponse.chatId === selectedChatId &&
				chatMessagesQueryOptions
			) {
				const new_message: Message = {
					id: messageResponse.id,
					message: messageResponse.message,
					senderId: messageResponse.senderId,
					senderUsername: "Unknown", // This should be populated from the server
					createdAt: messageResponse.createdAt,
					read: messageResponse.read || false,
				};
			}

			updateListItem<Chat>(
				queryClient,
				conversationsQueryOptions.queryKey,
				messageResponse.chatId,
				(chat: Chat) => ({
					...chat,
					lastMessage: {
						id: messageResponse.id,
						message: messageResponse.message,
						createdAt: messageResponse.createdAt,
						senderId: messageResponse.senderId,
					},
					unreadCount:
						messageResponse.senderId !== currentUserId &&
						messageResponse.chatId !== selectedChatId
							? chat.unreadCount + 1
							: chat.unreadCount,
				}),
			);
		},
		{ enabled: !!currentUserId },
	);

	// Listen for totally new conversations
	useSocketEvent<{
		chat: Omit<Chat, "lastMessage" | "unreadCount">;
		message: MessageResponse;
	}>(
		"chat",
		"newConversation",
		(data) => {
			console.log("Received new conversation via socket:", data);

			// Initialize the new conversation object correctly
			const newChat: Chat = {
				...data.chat,
				lastMessage: {
					id: data.message.id,
					message: data.message.message,
					createdAt: data.message.createdAt,
					senderId: data.message.senderId,
				},
				unreadCount: 1, // It's a new message, so it's unread
			};

			// Add new chat to conversations list
			queryClient.setQueryData<Chat[]>(
				conversationsQueryOptions.queryKey,
				(oldData) => {
					if (!oldData) return [newChat];

					// Check if it already exists
					if (oldData.some((c) => c.id === data.chat.id)) {
						return oldData;
					}

					// Add to beginning of array
					return [newChat, ...oldData];
				},
			);
		},
		{ enabled: !!currentUserId },
	);
}
