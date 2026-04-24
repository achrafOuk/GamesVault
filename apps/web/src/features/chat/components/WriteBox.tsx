"use client";
import { Button } from "@/components/atoms/button";
import type { components } from "@/types/api";
import { $api } from "@/utils/api";
import {
	addListItem,
	removeListItem,
	updateListItem,
} from "@/utils/query-cache-helpers";
import { useQueryClient } from "@tanstack/react-query";
import { SendHorizontal } from "lucide-react";
import { useParams } from "next/navigation";
import { useEffect, useRef } from "react";

export const getChatId = () => {
	const param = useParams();
	const chatId = param.id as number | undefined;
	return chatId;
};

export function WriteBox() {
	const messageRef = useRef<HTMLInputElement | null>(null);
	const chatId = getChatId();
	const queryClient = useQueryClient();
	useEffect(() => {
		messageRef.current?.focus();
	}, []);

	const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
		console.log("handleKeyDown", e.key);
		const messageBody = e.currentTarget.value.trim();
		if (messageBody.length > 0 && e.key === "Enter") {
			console.log("sendMessage");
			handleSendMessage();
		}
	};
	const mutate = $api.useMutation("post", "/chat/messages/{chatId}", {
		meta: {
			invalidatesQueries: ["get", "/chat/messages/{chatId}"],
		},
	});
	const messagesQuery = $api.queryOptions("get", "/chat/messages/{chatId}", {
		params: { path: { chatId: Number(chatId) } },
	});

	const handleSendMessage = () => {
		const message = messageRef.current?.value.trim();
		if (message && message.length > 0) {
			mutate.mutate(
				{
					params: { path: { chatId: Number(chatId) } },
					body: { message: message },
				},
				{
					onSuccess: () => {
						addListItem<components["schemas"]["ChatMessageResponseDto"]>(
							queryClient,
							messagesQuery.queryKey,
							{
								id: -1,
								content: message,
								sendAt: new Date().toISOString(),
								isMine: true,
							},
						);
						if (messageRef.current) {
							messageRef.current.value = "";
						}
					},
					onError: (error) => {
						removeListItem(queryClient, messagesQuery.queryKey, -1);
						console.log("error", error);
					},
				},
			);
		}
	};

	return (
		<div className="flex max-w-7xl mx-auto rounded-xl">
			<input
				ref={messageRef}
				className="w-full h-10  bg-white/10 p-2 text-white rounded-none focus:outline-none"
				placeholder="Write your message"
				onKeyDown={handleKeyDown}
			/>
			<Button
				variant="outline"
				className=" bg-white/10 rounded-none border-none text-white hover:bg-white/10! text-xl "
			>
				<SendHorizontal
					size={150}
					className="text-white"
					onClick={handleSendMessage}
				/>
			</Button>
		</div>
	);
}
