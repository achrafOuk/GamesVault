"use client";

import { cn } from "@/lib/utils";
import type { components } from "@/types/api";
import { $api } from "@/utils/api";
import { useParams } from "next/navigation";
import { WriteBox } from "./WriteBox";
import { useEffect, useState } from "react";
import { io, type Socket } from "socket.io-client";
import { useQueryClient } from "@tanstack/react-query";

// const formatMessage = (message: any): components["schemas"]["ChatMessageResponseDto"] => {
// 	return {
// 		sendAt: message.createdAt,
// 		id: message.id,
// 		isMine: message.isRead,
// 		message: message.message,
// 	};
// };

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
				<p className="text-sm py-2.5 text-body">{message.content}</p>
				<span className="text-sm text-body">
					{new Date(message.sendAt).toLocaleTimeString()}
				</span>
			</div>
		</div>
	);
}

export function ChatMessages() {
	const param = useParams();
	const chatId = param.id as number | undefined;

	const messagesListParams = {
		params: {
			path: { chatId: Number(chatId) },
			query: { page: 1, limit: 100 },
		},
	};
	const messagesQuery = $api.queryOptions(
		"get",
		"/chat/messages/{chatId}",
		messagesListParams,
	);
	const messages = $api.useQuery(
		"get",
		"/chat/messages/{chatId}",
		messagesListParams,
	);
	const queryClient = useQueryClient();

	// const socketRef = useRef<Socket | null>(null);
	const [socket, setSocket] = useState<Socket | null>(null);
	useEffect(() => {
		if (messages.isLoading || messages.isError) return;
		const s = io(`${process.env.NEXT_PUBLIC_SOCKET_SERVER}/chat`, {
			withCredentials: true,
			transports: ["websocket", "polling"],
		});
		s.emit("chat:join-room", Number(chatId));
		s.on(
			"chat:new_message",
			(data: components["schemas"]["ChatMessageResponseDto"]) => {
				queryClient.setQueryData(
					messagesQuery.queryKey,
					(
						old:
							| components["schemas"]["PaginatedChatMessagesResponseDto"]
							| undefined,
					) => {
						if (!old) return old;
						const total = old.meta.total + 1;
						const { limit } = old.meta;
						return {
							...old,
							data: [...old.data, data],
							meta: {
								...old.meta,
								total,
								totalPages:
									limit > 0 ? Math.ceil(total / limit) : 0,
							},
						};
					},
				);
				console.log("chat:new_message:", data);
			},
		);
		setSocket(s);
		return () => {
			s.disconnect();
		};
	}, [
		messages.isLoading,
		messages.isError,
		chatId,
		messagesQuery.queryKey,
		queryClient,
	]);

	if (messages.isLoading || !socket) return <div>Loading...</div>;
	if (messages.isError)
		return (
			<div>Error: {String(messages.error ?? "Request failed")}</div>
		);

	return (
		<div>
			<div className="flex flex-col gap-2 w-full p-2 max-h-[72vh] h-[72vh] overflow-y-auto scrollbar">
				{messages.data?.data.map((message) => {
					return <Message key={message.id} message={message} />;
				})}
			</div>
			<div className="border-t border-white/10 p-2">
				<WriteBox socket={socket as Socket} />
			</div>
		</div>
	);
}
