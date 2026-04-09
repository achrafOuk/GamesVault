"use client";

import { useChat, useChatWebSocket } from "./hooks";
import { ChatThreadsSidebar } from "./components/chat-threads-sidebar";
import { ChatConversation } from "./components/chat-conversation";
import { useQueryClient } from "@tanstack/react-query";

export const ChatLayout = () => {
	const {
		chats,
		friends,
		selectedChat,
		messages,
		isChatsLoading,
		isMessagesLoading,
		isChatsError,
		isMessagesError,
		selectChat,
		startOrSelectChat,
		sendMessage,
	} = useChat();

	const queryClient = useQueryClient();


		// WebSocket connection and real-time updates
		const {
			isConnected,
			typingUser,
			sendMessage: sendMessageWs,
			sendTyping,
		} = useChatWebSocket({
			queryClient,
			selectedChatId: selectedChat?.id ?? null,
		});

	return (
		<div
			className={
				"flex min-h-[calc(100vh-150px)] w-full flex-col gap-4 text-foreground md:flex-row md:gap-6"
			}
		>
			<ChatThreadsSidebar
				chats={chats}
				friends={friends as any[]}
				selectedChat={selectedChat}
				onSelectChat={selectChat}
				onStartChat={startOrSelectChat}
				loading={isChatsLoading}
				error={isChatsError}
			/>
			{selectedChat ? (
				<ChatConversation
					chat={selectedChat}
					messages={messages}
					typingUser={typingUser}
					onSendMessage={sendMessage}
					onTyping={(isTyping) => sendTyping(selectedChat.id, isTyping)}
					loading={isMessagesLoading}
					error={isMessagesError}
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
