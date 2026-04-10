import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { useSocketConnection } from "@/hooks/use-socket-event";
import { $api } from "@/utils/api";
import { updateListItem } from "@/utils/query-cache-helpers";
import { socketManager } from "@/utils/socket-manager";
import type { Chat } from "../types/chat";
import { useChat } from "./use-chat-data";

export function useChatRoomManagement(selectedChatId: number | null) {
	const queryClient = useQueryClient();
	const { markAsRead } = useChat(selectedChatId);

	// Establish and manage socket connection for the chat namespace
	useSocketConnection("chat", { enabled: !!selectedChatId });

	useEffect(() => {
		if (!selectedChatId) return;

		socketManager.emit("chat", "joinChat", { chatId: selectedChatId });

		// Mark messages as read and reset unread count
		markAsRead(
			{ params: { path: { chatId: selectedChatId } } },
			{
				onSuccess: () => {
					const conversationsQueryKey = $api.queryOptions(
						"get",
						"/chat",
					).queryKey;
					updateListItem<Chat>(
						queryClient,
						conversationsQueryKey,
						selectedChatId,
						(chat) => ({
							...chat,
							unreadCount: 0,
						}),
					);
				},
			},
		);

		return () => {
			socketManager.emit("chat", "leaveChat", { chatId: selectedChatId });
		};
	}, [selectedChatId, queryClient, markAsRead]);
}
