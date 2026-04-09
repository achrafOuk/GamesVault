"use client";

import { useEffect, useRef } from "react";
import type { Message } from "@/types/chat";
import { formatMessageTime } from "../utils/chat-helpers";
import { ChatMessageBubble } from "./chat-message-bubble";

export const ChatMessagesArea = ({
	messages,
	currentUserId,
	typingUser,
}: {
	messages: Message[];
	currentUserId: number | null;
	typingUser: string | null;
}) => {
	const bottomRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		bottomRef.current?.scrollIntoView({ behavior: "smooth" });
	}, [messages, typingUser]);

	return (
		<div
			className={"flex flex-1 flex-col gap-3 overflow-y-auto px-8 py-6 text-xs"}
		>
			{messages.length === 0 && (
				<div className="flex flex-1 items-center justify-center">
					<p className="text-muted-foreground text-xs">
						No messages yet. Say hello! 👋
					</p>
				</div>
			)}
			{messages.map((msg) => (
				<ChatMessageBubble
					key={msg.id}
					text={msg.message}
					time={formatMessageTime(msg.createdAt)}
					isOwn={msg.senderId === currentUserId}
				/>
			))}
			{typingUser && (
				<div className="flex animate-pulse items-center gap-2 text-[11px] text-muted-foreground">
					<span>{typingUser} is typing...</span>
				</div>
			)}
			<div ref={bottomRef} />
		</div>
	);
};
