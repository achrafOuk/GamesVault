"use client";

import type { Chat, Message } from "@/features/chat/types/chat";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { ChatConversationHeader } from "./chat-conversation-header";
import { ChatInputBar } from "./chat-input-bar";
import { ChatMessagesArea } from "./chat-messages-area";

export const ChatConversation = ({
	chat,
	messages,
	typingUser,
	onSendMessage,
	onTyping,
	loading,
	error,
}: {
	chat: Chat;
	messages: Message[];
	typingUser: string | null;
	onSendMessage: (text: string) => void;
	onTyping: (isTyping: boolean) => void;
	loading?: boolean;
	error?: boolean;
}) => {
	const { id: currentUserId } = useCurrentUser();

	return (
		<section
			className={"flex flex-1 flex-col border border-border bg-background/40"}
		>
			<ChatConversationHeader chat={chat} />
			<ChatMessagesArea
				messages={messages}
				currentUserId={currentUserId}
				typingUser={typingUser}
				loading={loading}
				error={error}
			/>
			<ChatInputBar
				onSendMessage={onSendMessage}
				onTyping={onTyping}
				selectedChatId={chat.id}
			/>
		</section>
	);
};
