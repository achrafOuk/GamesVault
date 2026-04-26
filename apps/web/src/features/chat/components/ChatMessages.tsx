"use client";

import { cn } from "@/lib/utils";
import type { components } from "@/types/api";
import { $api } from "@/utils/api";
import { useObservable } from "@/hooks/use-observable";
import { updateInfiniteItemsCache } from "@/utils/query-cache-helpers";
import { useParams } from "next/navigation";
import { WriteBox } from "./WriteBox";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";
import type {
	InfiniteData,
	QueryClient,
	QueryKey,
} from "@tanstack/react-query";
import { useQueryClient } from "@tanstack/react-query";
import { timeAgo } from "@/utils/date-difference";

function Message({
	message,
}: {
	message: components["schemas"]["ChatMessageResponseDto"];
}) {
	const isMine = message.isMine;
	return (
		<div
			className={cn(
				"w-full flex flex-col ",
				isMine ? "items-end b" : "items-start ",
			)}
		>
			<div
				className={cn(
					"rounded-xl p-2",
					isMine ? " bg-[#1C2F8D]" : " bg-white/10",
				)}
			>
				{message.id}
				<p className="text-sm py-2.5 text-body">{message.content}</p>
				<span className="text-sm text-body">
					{timeAgo(new Date(message.sendAt))}
					{/* {new Date(message.sendAt).toLocaleTimeString()} */}
				</span>
			</div>
		</div>
	);
}

function useMessages({ chatId, limit }: { chatId: number; limit: number }) {
	const messagesListParams = {
		params: {
			path: { chatId: Number(chatId) },
			query: { page: 1, limit },
		},
	};
	const messagesQueryKey = $api.queryOptions(
		"get",
		"/chat/messages/{chatId}",
		messagesListParams,
	).queryKey;
	const messages = $api.useInfiniteQuery(
		"get",
		"/chat/messages/{chatId}",
		messagesListParams,
		{
			pageParamName: "page",
			initialPageParam: 1,
			getNextPageParam: (lastPage) => {
				const { page, totalPages } = lastPage.meta;
				return page < totalPages ? page + 1 : undefined;
			},
		},
	);
	return { messages, messagesQueryKey };
}

// const useObserveNewMessages = ({
// 	messages,
// 	queryClient,
// 	messagesQueryKey,
// 	chatId,
// 	limit,
// }: {
// 	messages: ReturnType<typeof useMessages>["messages"];
// 	queryClient: QueryClient;
// 	messagesQueryKey: QueryKey;
// 	chatId: number;
// 	limit: number;
// }) => {
// 	useEffect(() => {
// 		if (messages.isLoading || messages.isError) return;
// 		const s = io(`${process.env.NEXT_PUBLIC_SOCKET_SERVER}/chat`, {
// 			withCredentials: true,
// 			transports: ["websocket", "polling"],
// 		});
// 		s.emit("chat:join-room", Number(chatId));
// 		s.on(
// 			"chat:new_message",
// 			(data: components["schemas"]["ChatMessageResponseDto"]) => {
// 				const oldData =
// 					queryClient.getQueryData<
// 						InfiniteData<
// 							components["schemas"]["PaginatedChatMessagesResponseDto"]
// 						>
// 					>(messagesQueryKey);
// 				if (!oldData) return;
// 				updateInfiniteItemsCache({
// 					queryClient,
// 					queryKey: messagesQueryKey,
// 					oldData,
// 					item: data,
// 					index: "last",
// 					limit,
// 				});
// 			},
// 		);
// 		// if (!s) setSocket(s);
// 		return () => {
// 			s.disconnect();
// 		};
// 	}, [
// 		messages.isLoading,
// 		messages.isError,
// 		chatId,
// 		messagesQueryKey,
// 		queryClient,
// 		limit,
// 	]);
// };

function onNewMessage(
	data: components["schemas"]["ChatMessageResponseDto"],
	queryClient: QueryClient,
	messagesQueryKey: QueryKey,
	limit: number,
) {
	const oldData =
		queryClient.getQueryData<
			InfiniteData<components["schemas"]["PaginatedChatMessagesResponseDto"]>
		>(messagesQueryKey);
	if (!oldData) return;
	console.log("oldData:", data);
	updateInfiniteItemsCache({
		queryClient,
		queryKey: messagesQueryKey,
		oldData,
		item: data,
		index: "last",
		limit,
	});
}

export function ChatMessages() {
	const param = useParams();
	const chatId = param.id as number | undefined;
	const limit = 10;

	const { messages, messagesQueryKey } = useMessages({
		chatId: Number(chatId),
		limit,
	});
	const queryClient = useQueryClient();
	const loadMoreRef = useObservable({
		hasNextPage: Boolean(messages.hasNextPage),
		fetchNextPage: messages.fetchNextPage,
	});

	// const socketRef = useRef<Socket | null>(null);
	// const [socket, setSocket] = useState<Socket | null>(null);
	const socketRef = useRef<Socket | null>(null);
	useEffect(() => {
		if (messages.isLoading || messages.isError) return;
		const s = io(`${process.env.NEXT_PUBLIC_SOCKET_SERVER}/chat`, {
			withCredentials: true,
			transports: ["websocket", "polling"],
		});
		s.on("connect", () => {
			s.emit("chat:join-room", chatId);
		});
		s.on("chat:new_message", (data) =>
			onNewMessage(data, queryClient, messagesQueryKey, limit),
		);
		socketRef.current = s;
		// setSocket((current) => (current === s ? current : s));
		return () => {
			s.off("chat:new_message", onNewMessage);
			s.disconnect();
			socketRef.current = null;
		};
	}, [
		messages.isLoading,
		messages.isError,
		chatId,
		messagesQueryKey,
		queryClient,
	]);

	const handleSendMessage = (message: string): boolean => {
		if (message && message.length > 0) {
			socketRef.current?.emit("chat:send_message", {
				message,
				chatid: Number(chatId),
			});
			return true;
		}
		return false;
	};

	const scrollContainerRef = useRef<HTMLDivElement | null>(null);

	// reverse the messages to show the latest messages at the bottom
	const flatMessages =
		messages.data?.pages
			// .slice()
			.flatMap((page) => page.data)
			.reverse() ?? [];

	useLayoutEffect(() => {
		if (!flatMessages || flatMessages.length === 0) return;
		const container = scrollContainerRef.current;
		if (!container) {
			return;
		}
		container.scrollTop = container.scrollHeight - container.clientHeight;
	}, [flatMessages]);

	if (messages.isLoading) return <div>Loading...</div>;
	if (messages.isError)
		return <div>Error: {String(messages.error ?? "Request failed")}</div>;

	return (
		<div>
			<div
				className="flex flex-col gap-2 w-full p-2 max-h-[72vh] h-[72vh] overflow-y-auto scrollbar"
				ref={scrollContainerRef}
			>
				{messages.isFetchingNextPage ? (
					<div className="text-sm text-white/70 py-2">Loading more...</div>
				) : (
					<div ref={loadMoreRef} className="h-3 w-full" />
				)}

				{flatMessages.map((message) => {
					return <Message key={message.id} message={message} />;
				})}
			</div>
			<div className="border-t border-white/10 p-2">
				<WriteBox handleSendMessage={handleSendMessage} />
			</div>
		</div>
	);
}
