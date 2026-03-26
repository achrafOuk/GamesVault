"use client";

import { useState, useRef, useEffect } from "react";
import type { FormEvent } from "react";
import { Button } from "@/components/atoms/button";
import { Input } from "@/components/atoms/input";
import { Search, SendHorizontal, EllipsisVertical } from "lucide-react";
import { useChat } from "@/hooks/useChat";
import type { ChatThread } from "@/services/chat.service";
import type { FriendUser } from "@/services/friends.service";

export const ChatLayout = () => {
	const {
		chats,
		friends,
		selectedChat,
		messages,
		typingUser,
		loading,
		selectChat,
		startOrSelectChat,
		sendMessage,
		sendTyping,
	} = useChat();

	return (
		<div
			className={
				"flex w-full min-h-[calc(100vh-150px)] flex-col gap-4 text-foreground md:flex-row md:gap-6"
			}
		>
			<ChatThreadsSidebar
				chats={chats}
				friends={friends}
				selectedChat={selectedChat}
				onSelectChat={selectChat}
				onStartChat={startOrSelectChat}
				loading={loading}
			/>
			{selectedChat ? (
				<ChatConversation
					chat={selectedChat}
					messages={messages}
					typingUser={typingUser}
					onSendMessage={sendMessage}
					onTyping={sendTyping}
				/>
			) : (
				<div className="flex flex-1 items-center justify-center bg-background/40 border border-border">
					<p className="text-muted-foreground text-sm">
						Select a conversation to start chatting
					</p>
				</div>
			)}
		</div>
	);
};

const ChatThreadsSidebar = ({
	chats,
	friends,
	selectedChat,
	onSelectChat,
	onStartChat,
	loading,
}: {
	chats: ChatThread[];
	friends: FriendUser[];
	selectedChat: ChatThread | null;
	onSelectChat: (chat: ChatThread) => void;
	onStartChat: (userId: number) => void;
	loading: boolean;
}) => {
	const [search, setSearch] = useState("");
	const [activeTab, setActiveTab] = useState<"messages" | "friends">("messages");

	const filteredChats = chats.filter((chat) =>
		chat.otherUser.username.toLowerCase().includes(search.toLowerCase()),
	);

	const filteredFriends = friends.filter((friend) =>
		friend.username.toLowerCase().includes(search.toLowerCase())
	);

	return (
		<section
			className={
				"flex h-full w-full flex-col bg-background/40 md:w-80"
			}
		>
			<header className={"flex items-center gap-6 px-6 py-4 md:py-5 border-b border-border/50 mb-4"}>
				<button
					className={`text-sm font-bold uppercase transition-colors ${activeTab === "messages" ? "text-foreground border-b-2 border-primary" : "text-muted-foreground"}`}
					onClick={() => setActiveTab("messages")}
				>
					Messages <span className="text-xs">({chats.length})</span>
				</button>
				<button
					className={`text-sm font-bold uppercase transition-colors ${activeTab === "friends" ? "text-foreground border-b-2 border-primary" : "text-muted-foreground"}`}
					onClick={() => setActiveTab("friends")}
				>
					Friends <span className="text-xs">({friends.length})</span>
				</button>
			</header>

			<div className={"flex w-full px-4 pb-3"}>
				<div className="relative w-full">
					<Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
					<Input
						placeholder="Search friend"
						className="w-full pl-9"
						value={search}
						onChange={(e) => setSearch(e.target.value)}
					/>
				</div>
			</div>

			<div className={"flex-1 space-y-1 overflow-y-auto px-2 py-3"}>
				{loading ? (
					<div className="flex items-center justify-center py-8">
						<span className="text-xs text-muted-foreground">Loading...</span>
					</div>
				) : activeTab === "messages" ? (
					filteredChats.length === 0 ? (
						<div className="flex items-center justify-center py-8">
							<span className="text-xs text-muted-foreground">
								{chats.length === 0 ? "No conversations yet" : "No results"}
							</span>
						</div>
					) : (
						filteredChats.map((chat) => (
							<ChatThreadListItem
								key={chat.id}
								chat={chat}
								isSelected={selectedChat?.id === chat.id}
								onClick={() => onSelectChat(chat)}
							/>
						))
					)
				) : (
					filteredFriends.length === 0 ? (
						<div className="flex items-center justify-center py-8">
							<span className="text-xs text-muted-foreground">
								{friends.length === 0 ? "You have no friends yet" : "No results"}
							</span>
						</div>
					) : (
						filteredFriends.map((friend) => (
							<ChatFriendListItem
								key={friend.id}
								friend={friend}
								onClick={() => {
									onStartChat(friend.id);
									setActiveTab("messages");
								}}
							/>
						))
					)
				)}
			</div>
		</section>
	);
};

const ChatThreadListItem = ({
	chat,
	isSelected,
	onClick,
}: {
	chat: ChatThread;
	isSelected: boolean;
	onClick: () => void;
}) => {
	const initials = chat.otherUser.username
		.split(/[\s_-]/)
		.map((p) => p[0])
		.join("")
		.toUpperCase()
		.slice(0, 2);

	const timeStr = chat.lastMessage
		? new Date(chat.lastMessage.createdAt).toLocaleTimeString([], {
			hour: "2-digit",
			minute: "2-digit",
		})
		: "";

	return (
		<button
			type={"button"}
			onClick={onClick}
			className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-accent ${isSelected ? "bg-accent text-foreground" : "text-muted-foreground"
				}`}
		>
			<div
				className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-pink-500"
			>
				<span className={"text-xs font-semibold text-white"}>
					{initials}
				</span>
			</div>
			<div className={"flex flex-1 flex-col overflow-hidden"}>
				<div className={"flex items-center justify-between"}>
					<span className={"truncate text-xs font-medium text-foreground"}>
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
						<span className="ml-2 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-pink-500 text-[9px] font-bold text-white">
							{chat.unreadCount}
						</span>
					)}
				</div>
			</div>
		</button>
	);
};

const ChatFriendListItem = ({
	friend,
	onClick,
}: {
	friend: FriendUser;
	onClick: () => void;
}) => {
	const initials = friend.username
		.split(/[\s_-]/)
		.map((p) => p[0])
		.join("")
		.toUpperCase()
		.slice(0, 2);

	return (
		<button
			type={"button"}
			onClick={onClick}
			className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-accent text-muted-foreground`}
		>
			<div className="relative">
				<div
					className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-pink-500"
				>
					<span className={"text-xs font-semibold text-white"}>
						{initials}
					</span>
				</div>
				{friend.isOnline && (
					<span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-background bg-green-500" />
				)}
			</div>
			<div className={"flex flex-1 flex-col overflow-hidden"}>
				<span className={"truncate text-xs font-medium text-foreground"}>
					{friend.username}
				</span>
				<span className={"truncate text-[11px] text-muted-foreground"}>
					Tap to chat
				</span>
			</div>
		</button>
	);
};

const ChatConversation = ({
	chat,
	messages,
	typingUser,
	onSendMessage,
	onTyping,
}: {
	chat: ChatThread;
	messages: { id: number; message: string; senderId: number; senderUsername: string; createdAt: string; read: boolean }[];
	typingUser: string | null;
	onSendMessage: (text: string) => void;
	onTyping: (isTyping: boolean) => void;
}) => {
	const currentUserId = (() => {
		if (typeof window === "undefined") return null;
		try {
			const token = localStorage.getItem("access_token");
			if (token) {
				const payload = JSON.parse(atob(token.split(".")[1]));
				return payload.id ?? null;
			}
		} catch { }
		return null;
	})();

	return (
		<section
			className={
				"flex flex-1 flex-col border border-border bg-background/40"
			}
		>
			<ChatConversationHeader chat={chat} />
			<ChatMessagesArea
				messages={messages}
				currentUserId={currentUserId}
				typingUser={typingUser}
			/>
			<ChatInputBar onSendMessage={onSendMessage} onTyping={onTyping} />
		</section>
	);
};

const ChatConversationHeader = ({ chat }: { chat: ChatThread }) => {
	const initials = chat.otherUser.username
		.split(/[\s_-]/)
		.map((p) => p[0])
		.join("")
		.toUpperCase()
		.slice(0, 2);

	return (
		<header className={"flex items-center justify-between border-b px-6 py-4"}>
			<div className={"flex items-center gap-3"}>
				<div className="relative">
					<div className={"flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-pink-500"}>
						<span className={"text-sm font-semibold text-white"}>
							{initials}
						</span>
					</div>
					{chat.otherUser.isOnline && (
						<span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-background bg-green-500" />
					)}
				</div>
				<div className={"flex flex-col"}>
					<span className={"text-sm font-semibold text-foreground"}>
						{chat.otherUser.username}
					</span>
					<span className={"text-[11px] text-muted-foreground"}>
						{chat.otherUser.isOnline ? "Online" : "Offline"}
					</span>
				</div>
			</div>
			<div className="flex items-center gap-2">
				<Button variant={"glow"} className={"px-6 py-2 text-xs uppercase tracking-[0.2em]"}>
					Challenge
				</Button>
				<div className="flex items-center justify-center border-[2.22px] border-solid border-[#B3B3B3] rounded-[10px] h-8 w-8">
					<Button className={"px-6 py-2 bg-transparent"}>
						<EllipsisVertical className="h-4 w-4" />
					</Button>
				</div>
			</div>
		</header>
	);
};

const ChatMessagesArea = ({
	messages,
	currentUserId,
	typingUser,
}: {
	messages: { id: number; message: string; senderId: number; createdAt: string }[];
	currentUserId: number | null;
	typingUser: string | null;
}) => {
	const bottomRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		bottomRef.current?.scrollIntoView({ behavior: "smooth" });
	}, [messages, typingUser]);

	return (
		<div className={"flex flex-1 flex-col gap-3 overflow-y-auto px-8 py-6 text-xs"}>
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
					time={new Date(msg.createdAt).toLocaleTimeString([], {
						hour: "2-digit",
						minute: "2-digit",
					})}
					isOwn={msg.senderId === currentUserId}
				/>
			))}
			{typingUser && (
				<div className="flex items-center gap-2 text-[11px] text-muted-foreground animate-pulse">
					<span>{typingUser} is typing...</span>
				</div>
			)}
			<div ref={bottomRef} />
		</div>
	);
};

const ChatMessageBubble = ({
	text,
	time,
	isOwn = false,
}: {
	text: string;
	time: string;
	isOwn?: boolean;
}) => {
	return (
		<div className={`flex gap-2 ${isOwn ? "justify-end" : "justify-start"}`}>
			<div className="flex flex-col gap-1">
				<div
					className={`inline-block max-w-xs px-4 py-2 text-[11px] ${isOwn
						? "bg-[#1C2F8D] text-foreground rounded-tl-lg rounded-bl-lg rounded-br-lg"
						: "bg-white/10 text-muted-foreground rounded-tr-lg rounded-br-lg rounded-bl-lg"
						}`}
				>
					<div className="text-base font-[400] md:text-base text-white">
						{text}
					</div>
					<div className="flex items-center gap-2">
						<span className="mt-0.5 text-[12px] text-muted-foreground font-light">
							{time}
						</span>
					</div>
				</div>
			</div>
		</div>
	);
};

const ChatInputBar = ({
	onSendMessage,
	onTyping,
}: {
	onSendMessage: (text: string) => void;
	onTyping: (isTyping: boolean) => void;
}) => {
	const [text, setText] = useState("");
	const typingTimerRef = useRef<NodeJS.Timeout | null>(null);

	const handleSubmit = (e: FormEvent) => {
		e.preventDefault();
		if (!text.trim()) return;
		onSendMessage(text);
		setText("");
		onTyping(false);
	};

	const handleChange = (val: string) => {
		setText(val);
		onTyping(true);

		// Debounce typing stop
		if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
		typingTimerRef.current = setTimeout(() => onTyping(false), 2000);
	};

	return (
		<form
			onSubmit={handleSubmit}
			className={
				"flex items-center gap-3 bg-background/60 px-6 py-4 text-xs"
			}
		>
			<div className="relative flex-1">
				<Input
					placeholder="Type something to send..."
					className="w-full rounded-full border-none bg-[#d9d9d9]/10 px-4 pr-10 text-xs text-foreground"
					value={text}
					onChange={(e) => handleChange(e.target.value)}
				/>
				<button
					type="submit"
					className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
				>
					<SendHorizontal className="h-4 w-4" />
				</button>
			</div>
		</form>
	);
};
