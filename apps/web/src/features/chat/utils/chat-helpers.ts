/**
 * Utility functions for chat features
 */

/**
 * Generate user initials from username
 * @example getUserInitials("John Doe") => "JD"
 * @example getUserInitials("alice_smith") => "AS"
 */
export function getUserInitials(username?: string): string {
	if (!username) return "??";
	
	return username
		.split(/[\s_-]/)
		.map((part) => part[0])
		.join("")
		.toUpperCase()
		.slice(0, 2);
}

/**
 * Format message timestamp for display
 * @example formatMessageTime(new Date()) => "2:45 PM"
 */
export function formatMessageTime(date: string | Date): string {
	const dateObj = typeof date === "string" ? new Date(date) : date;
	
	return dateObj.toLocaleTimeString([], {
		hour: "2-digit",
		minute: "2-digit",
	});
}

/**
 * Sort chats by last message time (most recent first)
 */
export function sortChatsByLastMessage<T extends { lastMessage: { createdAt: string } | null }>(
	chats: T[],
): T[] {
	return [...chats].sort((a, b) => {
		if (!a.lastMessage) return 1;
		if (!b.lastMessage) return -1;
		return (
			new Date(b.lastMessage.createdAt).getTime() -
			new Date(a.lastMessage.createdAt).getTime()
		);
	});
}
