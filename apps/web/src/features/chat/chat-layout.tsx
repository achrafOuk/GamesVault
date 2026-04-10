"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useChat } from "@/features/chat/hooks/use-chat-data";
import { ChatConversation } from "./components/chat-conversation";
import { ChatThreadsSidebar } from "./components/chat-threads-sidebar";
import { useConversations } from "./hooks/use-chat-data";
import { useChatMessageSync } from "./hooks/use-chat-message-sync";
import { useChatRoomManagement } from "./hooks/use-chat-room-management";
import { useChatTypingSync } from "./hooks/use-chat-typing-sync";

export const ChatLayout = () => {
	const { chatId: urlChatId } = useParams<{ chatId?: string }>();
	const router = useRouter();

	const { conversations, conversationsLoading, conversationsError } =
		useConversations();

	const [typingUser, setTypingUser] = useState<string | null>(null);

	// Derived state from URL and data
	const numericChatId = urlChatId ? Number(urlChatId) : null;

	const selectedChat =
		conversations?.find((c) => c.id === numericChatId) || null;

	useChatMessageSync(numericChatId);
	useChatRoomManagement(numericChatId || null);
	useChatTypingSync(numericChatId || null, (username) => {
		setTypingUser(username);
		setTimeout(() => setTypingUser(null), 2000);
	});

	useEffect(() => {
		if (
			numericChatId &&
			!conversationsLoading &&
			!selectedChat &&
			conversations?.length
		) {
			// Invalid chat ID, redirect back to /chat
			router.replace("/chat");
		}
	}, [
		numericChatId,
		selectedChat,
		conversationsLoading,
		conversations,
		router,
	]);

	const { messages, messagesLoading, messagesError, sendMessage } = useChat(
		selectedChat ? selectedChat.id : null,
	);

	const onSelectChat = (id: number) => {
		router.push(`/chat/${id}`);
	};

	const handleSendMessage = (text: string) => {
		if (!selectedChat) return;

		console.log("Sending message:", selectedChat);

		sendMessage({
			params: { path: { chatId: Number(urlChatId) } },
			body: { message: text },
		});
	};

	return (
		<div
			className={
				"flex min-h-[calc(100vh-150px)] w-full flex-col gap-4 text-foreground md:flex-row md:gap-6"
			}
		>
			<ChatThreadsSidebar
				conversations={conversations || []}
				conversationsLoading={conversationsLoading}
				conversationsError={conversationsError}
				onSelectChat={onSelectChat}
				selectedChat={numericChatId}
			/>
			{selectedChat ? (
				<ChatConversation
					chat={selectedChat}
					messages={messages || []}
					typingUser={typingUser}
					onSendMessage={handleSendMessage}
					onTyping={(isTyping) => setTypingUser(isTyping ? typingUser : null)}
					loading={messagesLoading}
					error={messagesError}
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
