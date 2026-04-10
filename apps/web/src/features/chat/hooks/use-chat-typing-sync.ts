import { useSocketEvent } from "@/hooks/use-socket-event";
import { useCurrentUser } from "@/hooks/useCurrentUser";

export function useChatTypingSync(
	selectedChatId: number | null,
	onTyping: (username: string | null) => void,
) {
	const { id: currentUserId } = useCurrentUser();

	useSocketEvent<{ chatId: number; userId: number; email: string; isTyping: boolean }>(
		"chat",
		"userTyping",
		(data) => {
			if (data.chatId === selectedChatId && data.userId !== currentUserId) {
				if (data.isTyping) {
					onTyping(data.email.split('@')[0]); // Use part of email as username placeholder or fetch real username if available
				} else {
					onTyping(null);
				}
			}
		},
		{ enabled: !!selectedChatId },
	);
}
