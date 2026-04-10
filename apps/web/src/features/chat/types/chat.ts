/**
 * Centralized chat types re-exported from backend API types.
 * All chat-related types are imported from the generated API types and
 * re-exported with semantic names for easier use across components.
 */

import type { components } from "@/types/api";

// Re-export backend chat types with semantic naming
export type Chat = components["schemas"]["UserChatDto"];
export type Message = components["schemas"]["ChatMessageDto"];
export type ChatMessages = components["schemas"]["ChatMessagesResponseDto"];
export type SendMessage = components["schemas"]["SendMessageDto"];
export type MessageResponse = components["schemas"]["MessageResponseDto"];
export type LastMessage = components["schemas"]["LastMessageDto"];
export type ChatUser = components["schemas"]["OtherUserDto"];
export type ChatResponse = components["schemas"]["ChatResponseDto"];
