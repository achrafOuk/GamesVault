/**
 * WebSocket configuration
 */
export const SOCKET_URL =
	process.env.NEXT_PUBLIC_SOCKET_SERVER || "http://localhost:3000";

export const SOCKET_NAMESPACE = "chat";

/**
 * Chat configuration constants
 */
export const CHAT_CONFIG = {
	typingTimeout: 2000, // ms before "typing" indicator disappears
	messagesPerPage: 50,
	maxMessageLength: 2000,
} as const;
