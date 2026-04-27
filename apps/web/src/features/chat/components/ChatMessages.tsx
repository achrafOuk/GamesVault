"use client";

import { cn } from "@/lib/utils";
import type { components } from "@/types/api";
import { $api } from "@/utils/api";
import { useObservable } from "@/hooks/use-observable";
import { useParams } from "next/navigation";
import { ChatMessagesSkeleton } from "./chat-skeletons";
import { WriteBox } from "./WriteBox";
import { useLayoutEffect, useRef } from "react";
import { timeAgo } from "@/utils/date-difference";
import { useChatMessagesSocket } from "../hooks/use-chat-messages-socket";

function Message({
	message,
}: {
	message: components["schemas"]["ChatMessageResponseDto"];
}) {
	const isMine = message.isMine;
	return (
		<div
			className={cn(
				"w-full flex flex-col",
				isMine ? "items-end b" : "items-start ",
			)}
		>
			<div
				className={cn(
					"rounded-xl p-4 py-2 max-w-[200px] ",
					isMine ? " bg-[#1C2F8D] rounded-tr-none" : " bg-white/10 rounded-tl-none",
				)}
			>
				<p className="text-sm py-2.5 text-body break-after-all wrap-anywhere">{message.content}</p>
				<span className="text-xs text-body">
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

export function ChatMessages() {
	const param = useParams();
	const chatId = param.id as number | undefined;
	const limit = 10;

	const { messages, messagesQueryKey } = useMessages({
		chatId: Number(chatId),
		limit,
	});
	const loadMoreRef = useObservable({
		hasNextPage: Boolean(messages.hasNextPage),
		fetchNextPage: messages.fetchNextPage,
	});

	const { handleSendMessage } = useChatMessagesSocket({
		chatId: Number(chatId),
		enabled: !messages.isLoading && !messages.isError,
		limit,
		messagesQueryKey,
	});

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

	if (messages.isLoading) return <ChatMessagesSkeleton />;
	if (messages.isError)
		return <div>Error: {String(messages.error ?? "Request failed")}</div>;

	return (
		<div>
			<div
				className="flex flex-col gap-2 w-full p-2 max-h-[72vh] h-[72vh] overflow-y-auto scrollbar"
				ref={scrollContainerRef}
			>
				{messages.isFetchingNextPage ? (
					<div className="text-sm text-white/70 py-2 mx-auto">
						Loading more...
					</div>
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
