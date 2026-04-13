"use client";

import { EllipsisVertical, Search, SendHorizontal } from "lucide-react";
import type { FormEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/atoms/button";
import { Input } from "@/components/atoms/input";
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
				"flex h-[calc(100vh-150px)] w-full flex-col gap-4 overflow-hidden text-foreground md:flex-row md:gap-6"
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
				<div className="flex flex-1 items-center justify-center border border-border bg-background/40">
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
	const [activeTab, setActiveTab] = useState<"messages" | "friends">(
		"messages",
	);

	const filteredChats = chats.filter((chat) =>
		chat.otherUser.username?.toLowerCase().includes(search.toLowerCase()),
	);

	const filteredFriends = friends.filter((friend) =>
		friend.username.toLowerCase().includes(search.toLowerCase()),
	);

	return (
		<section className={"flex min-h-0 w-full flex-col bg-background/40 md:w-80 md:shrink-0"}>
			<header
				className={
					"mb-4 flex items-center gap-6 border-border/50 border-b px-6 py-4 md:py-5"
				}
			>
				<button
					className={`font-bold text-sm uppercase transition-colors ${activeTab === "messages" ? "border-primary border-b-2 text-foreground" : "text-muted-foreground"}`}
					onClick={() => setActiveTab("messages")}
				>
					Messages <span className="text-xs">({chats.length})</span>
				</button>
				<button
					className={`font-bold text-sm uppercase transition-colors ${activeTab === "friends" ? "border-primary border-b-2 text-foreground" : "text-muted-foreground"}`}
					onClick={() => setActiveTab("friends")}
				>
					Friends <span className="text-xs">({friends.length})</span>
				</button>
			</header>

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
				{loading ? (
					<div className="flex items-center justify-center py-8">
						<span className="text-muted-foreground text-xs">Loading...</span>
					</div>
				) : activeTab === "messages" ? (
					filteredChats.length === 0 ? (
						<div className="flex items-center justify-center py-8">
							<span className="text-muted-foreground text-xs">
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
				) : filteredFriends.length === 0 ? (
					<div className="flex items-center justify-center py-8">
						<span className="text-muted-foreground text-xs">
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
		?.split(/[\s_-]/)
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
			className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-accent ${
				isSelected ? "bg-accent text-foreground" : "text-muted-foreground"
			}`}
		>
			<AvatarLink userId={chat.otherUser.id} image={chat.otherUser.image} name={chat.otherUser.username} size={9} />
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

const ChatFriendListItem = ({
	friend,
	onClick,
}: {
	friend: FriendUser;
	onClick: () => void;
}) => {
	const initials = friend.username
		?.split(/[\s_-]/)
		.map((p) => p[0])
		.join("")
		.toUpperCase()
		.slice(0, 2);

	return (
		<button
			type={"button"}
			onClick={onClick}
			className={
				"flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-muted-foreground text-sm transition-colors hover:bg-accent"
			}
		>
			<div className="relative">
				<AvatarLink userId={friend.id} image={friend.image} name={friend.username} size={9} />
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

const ChatConversation = ({
	chat,
	messages,
	typingUser,
	onSendMessage,
	onTyping,
}: {
	chat: ChatThread;
	messages: {
		id: number;
		message: string;
		senderId: number;
		senderUsername: string;
		createdAt: string;
		read: boolean;
	}[];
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
		} catch {}
		return null;
	})();

	return (
		<section
			className={"flex min-h-0 flex-1 flex-col border border-border bg-background/40"}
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
		?.split(/[\s_-]/)
		.map((p) => p[0])
		.join("")
		.toUpperCase()
		.slice(0, 2);

	return (
		<header className={"flex items-center justify-between border-b px-6 py-4"}>
			<div className={"flex items-center gap-3"}>
				<div className="relative">
					<AvatarLink userId={chat.otherUser.id} image={chat.otherUser.image} name={chat.otherUser.username} size={10} />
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

const ChatMessagesArea = ({
	messages,
	currentUserId,
	typingUser,
}: {
	messages: {
		id: number;
		message: string;
		senderId: number;
		createdAt: string;
	}[];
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
					time={new Date(msg.createdAt).toLocaleTimeString([], {
						hour: "2-digit",
						minute: "2-digit",
					})}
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
					className={`inline-block max-w-xs break-words px-4 py-2 text-[11px] ${
						isOwn
							? "rounded-tl-lg rounded-br-lg rounded-bl-lg bg-[#1C2F8D] text-foreground"
							: "rounded-tr-lg rounded-br-lg rounded-bl-lg bg-white/10 text-muted-foreground"
					}`}
				>
					<div className="font-[400] text-base text-white md:text-base">
						{text}
					</div>
					<div className="flex items-center gap-2">
						<span className="mt-0.5 font-light text-[12px] text-muted-foreground">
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
			className={"flex items-center gap-3 bg-background/60 px-6 py-4 text-xs"}
		>
			<div className="relative flex-1">
				<Input
					placeholder="Type something to send..."
					className="w-full rounded-full border-none bg-[#d9d9d9]/10 px-4 pr-10 text-foreground text-xs"
					value={text}
					onChange={(e) => handleChange(e.target.value)}
				/>
				<button
					type="submit"
					className="-translate-y-1/2 absolute top-1/2 right-3 text-muted-foreground hover:text-foreground"
				>
					<SendHorizontal className="h-4 w-4" />
				</button>
			</div>
		</form>
	);
};

const AvatarLink = ({
	userId,
	image,
	name,
	size,
}: {
	userId: number;
	image: string | null;
	name: string;
	size: 9 | 10;
}) => {
	const router = useRouter();
	const initials = name
		?.split(/[\s_-]/)
		.map((p) => p[0])
		.join("")
		.toUpperCase()
		.slice(0, 2);

	const dim = size === 9 ? "h-9 w-9" : "h-10 w-10";

	return (
		<div
			role="button"
			tabIndex={0}
			onClick={(e) => {
				e.stopPropagation();
				router.push(`/profile/${userId}`);
			}}
			onKeyDown={(e) => {
				if (e.key === "Enter" || e.key === " ") {
					e.stopPropagation();
					router.push(`/profile/${userId}`);
				}
			}}
			className={`${dim} shrink-0 cursor-pointer rounded-full focus:outline-none`}
			title={`View ${name}'s profile`}
		>
			{image ? (
				// eslint-disable-next-line @next/next/no-img-element
				<img src={image} alt={name} className={`${dim} rounded-full object-cover`} />
			) : (
				<div className={`${dim} flex items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-pink-500`}>
					<span className="font-semibold text-white text-xs">{initials}</span>
				</div>
			)}
		</div>
	);
};
