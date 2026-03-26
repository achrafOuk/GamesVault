import { apiClient } from '../lib/api-client';

export interface ChatThread {
    id: number;
    otherUser: {
        id: number;
        username: string;
        image: string | null;
        isOnline: boolean;
    };
    lastMessage: {
        id: number;
        message: string;
        createdAt: string;
        senderId: number;
    } | null;
    unreadCount: number;
}

export interface ChatMessage {
    id: number;
    message: string;
    senderId: number;
    senderUsername: string;
    chatId: number;
    createdAt: string;
    read: boolean;
}

export interface MessagesResponse {
    messages: ChatMessage[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

function getAuthHeaders(): Record<string, string> {
    if (typeof window === 'undefined') return {};
    const token = localStorage.getItem('access_token');
    return token ? { Authorization: `Bearer ${token}` } : {};
}

export const chatService = {
    getChats: async (): Promise<ChatThread[]> => {
        return apiClient<ChatThread[]>('/chat', {
            headers: getAuthHeaders(),
        });
    },

    startChat: async (userId: number): Promise<{ id: number; otherUser: ChatThread['otherUser'] }> => {
        return apiClient('/chat/start/' + userId, {
            method: 'POST',
            headers: getAuthHeaders(),
        });
    },

    getMessages: async (chatId: number, page = 1, limit = 50): Promise<MessagesResponse> => {
        return apiClient<MessagesResponse>(
            `/chat/${chatId}/messages?page=${page}&limit=${limit}`,
            { headers: getAuthHeaders() },
        );
    },

    sendMessage: async (chatId: number, message: string): Promise<ChatMessage> => {
        return apiClient<ChatMessage>(`/chat/${chatId}/messages`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({ message }),
        });
    },

    markAsRead: async (chatId: number): Promise<void> => {
        return apiClient(`/chat/${chatId}/read`, {
            method: 'PATCH',
            headers: getAuthHeaders(),
        });
    },
};
