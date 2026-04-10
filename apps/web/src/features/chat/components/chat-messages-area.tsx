"use client";

import { useEffect, useRef } from "react";
import type { Message } from "@/features/chat/types/chat";
import { formatMessageTime } from "../utils/chat-helpers";
import { ChatMessageBubble } from "./chat-message-bubble";

export const ChatMessagesArea = ({
	messages,
	currentUserId,
	typingUser,
	loading,
	error,
}: {
	messages: Message[];
	currentUserId: number | null;
	typingUser: string | null;
	loading?: boolean;
	error?: boolean;
}) => {
	const bottomRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		bottomRef.current?.scrollIntoView({ behavior: "smooth" });
	}, [messages, typingUser, loading, error]);

	return (
		<div
			className={
				"scrollbar flex max-h-[70vh] flex-1 flex-col gap-3 overflow-y-scroll px-8 py-6 text-xs"
			}
		>
			{error ? (
				<div className="flex flex-1 flex-col items-center justify-center gap-2">
					<p className="font-medium text-destructive text-sm">
						Failed to load messages
					</p>
					<p className="text-muted-foreground text-xs">
						Please check your connection and try again.
					</p>
				</div>
			) : loading ? (
				<div className="flex flex-col gap-4">
					<div className="flex items-end justify-start gap-2">
						<div className="h-6 w-24 animate-pulse rounded-2xl rounded-bl-none bg-muted" />
					</div>
					<div className="flex items-end justify-start gap-2">
						<div className="h-6 w-48 animate-pulse rounded-2xl rounded-bl-none bg-muted" />
					</div>
					<div className="flex items-end justify-end gap-2">
						<div className="h-6 w-32 animate-pulse rounded-2xl rounded-br-none bg-primary/20" />
					</div>
					<div className="flex items-end justify-start gap-2">
						<div className="h-6 w-40 animate-pulse rounded-2xl rounded-bl-none bg-muted" />
					</div>
				</div>
			) : messages.length === 0 ? (
				<div className="flex flex-1 items-center justify-center">
					<p className="text-muted-foreground text-xs">
						No messages yet. Say hello! 👋
					</p>
				</div>
			) : (
				<>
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
				</>
			)}
		</div>
	);
};
