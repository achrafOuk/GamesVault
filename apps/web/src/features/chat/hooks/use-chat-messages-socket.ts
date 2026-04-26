"use client";

import { useSocketEmit, useSocketEvent } from "@/hooks/use-socket-event";
import type { components } from "@/types/api";
import { updateInfiniteItemsCache } from "@/utils/query-cache-helpers";
import { socketManager } from "@/utils/socket-manager";
import {
	useQueryClient,
	type InfiniteData,
	type QueryKey,
} from "@tanstack/react-query";
import { useCallback, useEffect, useRef } from "react";
import { io, type Socket } from "socket.io-client";

type ChatMessage = components["schemas"]["ChatMessageResponseDto"];
type PaginatedChatMessages =
	components["schemas"]["PaginatedChatMessagesResponseDto"];

interface UseChatMessagesSocketParams {
	chatId: number;
	enabled: boolean;
	limit: number;
	messagesQueryKey: QueryKey;
}

export function useChatMessagesSocket({
	chatId,
	enabled,
	limit,
	messagesQueryKey,
}: UseChatMessagesSocketParams) {
	const queryClient = useQueryClient();
	const socketRef = useRef<Socket | null>(null);

	const handleNewMessage = useCallback(
		(data: ChatMessage) => {
			const oldData =
				queryClient.getQueryData<InfiniteData<PaginatedChatMessages>>(
					messagesQueryKey,
				);

			if (!oldData) return;

			updateInfiniteItemsCache({
				queryClient,
				queryKey: messagesQueryKey,
				oldData,
				item: data,
				index: "first",
				limit,
			});
		},
		[limit, messagesQueryKey, queryClient],
	);

	const {emit} = useSocketEmit("chat");
	useSocketEvent("chat", "connect", () => {
		emit("chat:join-room", chatId);
	} );

	useSocketEvent("chat", "chat:new_message", handleNewMessage);

	// useEffect(() => {
	// 	if (!enabled || !Number.isFinite(chatId)) return;

	// 	const socket = io(`${process.env.NEXT_PUBLIC_SOCKET_SERVER}/chat`, {
	// 		withCredentials: true,
	// 		transports: ["websocket", "polling"],
	// 	});

	// 	const handleConnect = () => {
	// 		socket.emit("chat:join-room", chatId);
	// 	};

	// 	socket.on("connect", handleConnect);
	// 	socket.on("chat:new_message", handleNewMessage);
	// 	socketRef.current = socket;

	// 	return () => {
	// 		socket.off("connect", handleConnect);
	// 		socket.off("chat:new_message", handleNewMessage);
	// 		socket.disconnect();
	// 		socketRef.current = null;
	// 	};
	// }, [chatId, enabled, handleNewMessage]);

	const handleSendMessage = useCallback(
		(message: string): boolean => {
			if (!message) return false;

			emit("chat:send_message", {
				message,
				chatid: chatId,
			});

			return true;
		},
		[chatId, emit],
	);

	return { handleSendMessage };
}
