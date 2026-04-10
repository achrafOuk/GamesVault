"use client";

import { Search } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/atoms/input";
import { ProfilePicture } from "@/components/atoms/profile-picture";
import type { Chat, ChatUser } from "@/features/chat/types/chat";
import { formatMessageTime, getUserInitials } from "../utils/chat-helpers";

interface ChatThreadsSidebarProps {
	conversations: Chat[];
	conversationsLoading: boolean;
	conversationsError: boolean;
	selectedChat: number | null;
	onSelectChat: (chatId: number) => void;
}

export const ChatThreadsSidebar = ({
	conversations,
	conversationsLoading,
	conversationsError,
	onSelectChat,
	selectedChat,
}: ChatThreadsSidebarProps) => {
	const [search, setSearch] = useState("");

	return (
		<section className={"flex h-full w-full flex-col bg-background/40 md:w-80"}>
			<div
				className={
					"mb-4 flex items-center gap-6 border-border/50 border-b px-6 py-4 md:py-5"
				}
			>
				<div className={"font-bold text-sm uppercase transition-colors"}>
					Messages <span className="text-xs">({conversations.length})</span>
				</div>
			</div>

			<div className={"flex w-full px-4 pb-3"}>
				<div className="relative w-full">
					<Search className="-translate-y-1/2 pointer-events-none absolute top-1/2 left-3 h-5 w-5 text-muted-foreground" />
					<Input
						placeholder="Search friend"
						className="w-full pl-9"
						value={search}
						onChange={(e) => setSearch(e.target.value)}
					/>
				</div>
			</div>

			<div className={"flex-1 space-y-1 overflow-y-auto px-2 py-3"}>
				{conversationsError ? (
					<div className="flex flex-col items-center justify-center px-4 py-8 text-center">
						<p className="mb-1 font-medium text-destructive text-sm">
							Failed to load conversations
						</p>
						<p className="text-muted-foreground text-xs">
							Please refresh to try again.
						</p>
					</div>
				) : conversationsLoading ? (
					<div className="space-y-2">
						{[...Array(5)].map((_, i) => (
							<div
								// biome-ignore lint/suspicious/noArrayIndexKey: <skelton>
								key={i}
								className="flex w-full items-center gap-3 rounded-lg px-3 py-2"
							>
								<div className="h-9 w-9 shrink-0 animate-pulse rounded-full bg-muted" />
								<div className="flex flex-1 flex-col gap-2 overflow-hidden">
									<div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
									<div className="h-2 w-3/4 animate-pulse rounded bg-muted" />
								</div>
							</div>
						))}
					</div>
				) : conversations.length === 0 ? (
					<div className="flex items-center justify-center py-8">
						<span className="text-muted-foreground text-xs">
							{conversations.length === 0
								? "No conversations yet"
								: "No results"}
						</span>
					</div>
				) : (
					<div>
						{conversations.map((conversation) => (
							<ChatThreadListItem
								key={conversation.id}
								chat={conversation}
								isSelected={selectedChat === conversation.id}
								onClick={() => onSelectChat(conversation.id)}
							/>
						))}
					</div>
				)}
			</div>
		</section>
	);
};

export const ChatThreadListItem = ({
	chat,
	isSelected,
	onClick,
}: {
	chat: Chat;
	isSelected: boolean;
	onClick: () => void;
}) => {
	const timeStr = chat.lastMessage
		? formatMessageTime(chat.lastMessage.createdAt)
		: "";

	return (
		<button
			type={"button"}
			onClick={onClick}
			className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-accent ${
				isSelected ? "bg-accent text-foreground" : "text-muted-foreground"
			}`}
		>
			<ProfilePicture
				height={40}
				width={40}
				src={chat.otherUser.image}
				alt={getUserInitials(chat.otherUser.username)}
			/>
			<div className={"flex flex-1 flex-col overflow-hidden"}>
				<div className={"flex items-center justify-between"}>
					<span className={"truncate font-medium text-foreground text-xs"}>
						{chat.otherUser.username}
					</span>
					<span className={"ml-2 shrink-0 text-[10px] text-muted-foreground"}>
						{timeStr}
					</span>
				</div>
				<div className={"flex items-center justify-between"}>
					<p className={"truncate text-[11px] text-muted-foreground"}>
						{chat.lastMessage?.message || "No messages yet"}
					</p>
					{chat.unreadCount > 0 && (
						<span className="ml-2 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-pink-500 font-bold text-[9px] text-white">
							{chat.unreadCount}
						</span>
					)}
				</div>
			</div>
		</button>
	);
};

export const ChatFriendListItem = ({
	friend,
	onClick,
}: {
	friend: ChatUser; // Accept ChatUser type from API
	onClick: () => void;
}) => {
	return (
		<button
			type={"button"}
			onClick={onClick}
			className={
				"flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-muted-foreground text-sm transition-colors hover:bg-accent"
			}
		>
			<div className="relative">
				<ProfilePicture height={40} width={40} src={friend.image} />
				{friend.isOnline && (
					<span className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 border-background bg-green-500" />
				)}
			</div>
			<div className={"flex flex-1 flex-col overflow-hidden"}>
				<span className={"truncate font-medium text-foreground text-xs"}>
					{friend.username}
				</span>
				<span className={"truncate text-[11px] text-muted-foreground"}>
					Tap to chat
				</span>
			</div>
		</button>
	);
};
