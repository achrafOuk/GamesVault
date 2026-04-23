"use client";

import { cn } from "@/lib/utils";
import type { components } from "@/types/api";
import { $api } from "@/utils/api";
import { useParams } from "next/navigation";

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
				// className="max-w-[320px]"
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

	const messages = $api.useQuery("get", "/chat/messages/{chatId}", {
		params: {
			path: { chatId: Number(chatId) },
		},
	});
	if (messages.isLoading) return <div>Loading...</div>;
	if (messages.isError) return <div>Error: {messages.error?.message}</div>;
	console.log("messages:", messages.data);

	return (
		<div className="flex flex-col gap-2 w-full p-2 ">
			{messages.data?.map((message) => {
				return <Message key={message.id} message={message} />;
			})}
		</div>
	);
}
