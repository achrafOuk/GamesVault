"use client";

import { Search } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/atoms/input";
import type { Chat, ChatUser } from "@/types/chat";
import { formatMessageTime, getUserInitials } from "../utils/chat-helpers";

interface ChatThreadsSidebarProps {
	chats: Chat[];
	friends: ChatUser[]; // Accept ChatUser type from API
	selectedChat: Chat | null;
	onSelectChat: (chat: Chat) => void;
	onStartChat: (userId: number) => void;
	loading: boolean;
	error?: boolean;
}

export const ChatThreadsSidebar = ({
	chats,
	friends,
	selectedChat,
	onSelectChat,
	onStartChat,
	loading,
	error,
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
					Messages <span className="text-xs">({chats.length})</span>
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
				{error ? (
					<div className="flex flex-col items-center justify-center py-8 text-center px-4">
						<p className="text-destructive text-sm font-medium mb-1">Failed to load chats</p>
						<p className="text-muted-foreground text-xs">Please refresh to try again.</p>
					</div>
				) : loading ? (
					<div className="space-y-2">
						{[...Array(5)].map((_, i) => (
							<div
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
				) : chats.length === 0 ? (
					<div className="flex items-center justify-center py-8">
						<span className="text-muted-foreground text-xs">
							{chats.length === 0 ? "No conversations yet" : "No results"}
						</span>
					</div>
				) : (
					<div>
						{chats.map((chat) => (
							<ChatThreadListItem
								key={chat.id}
								chat={chat}
								isSelected={selectedChat?.id === chat.id}
								onClick={() => onSelectChat(chat)}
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
	const initials = getUserInitials(chat.otherUser.username);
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
			<div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-pink-500">
				<span className={"font-semibold text-white text-xs"}>{initials}</span>
			</div>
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
	const username = friend.username || (friend as any).nickname || "";
	const initials = getUserInitials(username);

	return (
		<button
			type={"button"}
			onClick={onClick}
			className={
				"flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-muted-foreground text-sm transition-colors hover:bg-accent"
			}
		>
			<div className="relative">
				<div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-pink-500">
					<span className={"font-semibold text-white text-xs"}>{initials}</span>
				</div>
				{friend.isOnline && (
					<span className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 border-background bg-green-500" />
				)}
			</div>
			<div className={"flex flex-1 flex-col overflow-hidden"}>
				<span className={"truncate font-medium text-foreground text-xs"}>
					{username}
				</span>
				<span className={"truncate text-[11px] text-muted-foreground"}>
					Tap to chat
				</span>
			</div>
		</button>
	);
};
