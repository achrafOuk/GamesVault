"use client";

import type { ChatResponse, Message } from "@/types/chat";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { ChatConversationHeader } from "./chat-conversation-header";
import { ChatMessagesArea } from "./chat-messages-area";
import { ChatInputBar } from "./chat-input-bar";

export const ChatConversation = ({
	chat,
	messages,
	typingUser,
	onSendMessage,
	onTyping,
	loading,
	error,
}: {
	chat: ChatResponse;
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
			<ChatInputBar onSendMessage={onSendMessage} onTyping={onTyping} />
		</section>
	);
};
