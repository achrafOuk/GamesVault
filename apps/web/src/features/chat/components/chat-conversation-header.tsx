"use client";

import { EllipsisVertical } from "lucide-react";
import { Button } from "@/components/atoms/button";
import type { ChatResponse } from "@/types/chat";
import { getUserInitials } from "../utils/chat-helpers";

export const ChatConversationHeader = ({ chat }: { chat: ChatResponse }) => {
	const initials = getUserInitials(chat.otherUser.username);

	return (
		<header className={"flex items-center justify-between border-b px-6 py-4"}>
			<div className={"flex items-center gap-3"}>
				<div className="relative">
					<div
						className={
							"flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-pink-500"
						}
					>
						<span className={"font-semibold text-sm text-white"}>
							{initials}
						</span>
					</div>
					{chat.otherUser.isOnline && (
						<span className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 border-background bg-green-500" />
					)}
				</div>
				<div className={"flex flex-col"}>
					<span className={"font-semibold text-foreground text-sm"}>
						{chat.otherUser.username}
					</span>
					<span className={"text-[11px] text-muted-foreground"}>
						{chat.otherUser.isOnline ? "Online" : "Offline"}
					</span>
				</div>
			</div>
			<div className="flex items-center gap-2">
				<Button
					variant={"glow"}
					className={"px-6 py-2 text-xs uppercase tracking-[0.2em]"}
				>
					Challenge
				</Button>
				<div className="flex h-8 w-8 items-center justify-center rounded-[10px] border-[#B3B3B3] border-[2.22px] border-solid">
					<Button className={"bg-transparent px-6 py-2"}>
						<EllipsisVertical className="h-4 w-4" />
					</Button>
				</div>
			</div>
		</header>
	);
};
