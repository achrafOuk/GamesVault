import { apiClient } from '../lib/api-client';

export interface FriendUser {
    id: number;
    username: string;
    image: string | null;
    isOnline?: boolean;
}

function getAuthHeaders(): Record<string, string> {
    if (typeof window === 'undefined') return {};
    const token = localStorage.getItem('access_token');
    return token ? { Authorization: `Bearer ${token}` } : {};
}

// foot's /friends returns users with firstName, lastName, nickname, profilePic
function mapUser(user: any): FriendUser {
    return {
        id: user.id,
        username: user.nickname || user.firstName || '',
        image: user.profilePic || null,
        isOnline: user.isOnline ?? false,
    };
}

export const friendsService = {
    searchUsers: async (query: string): Promise<FriendUser[]> => {
        const users = await apiClient<any[]>(`/users/search?q=${encodeURIComponent(query)}`, {
            headers: getAuthHeaders(),
        });
        return users.map(mapUser);
    },

    getFriends: async (): Promise<FriendUser[]> => {
        const users = await apiClient<any[]>('/friends', { headers: getAuthHeaders() });
        return users.map(mapUser);
    },

    getPendingRequests: async (): Promise<FriendUser[]> => {
        const users = await apiClient<any[]>('/friends/pending', { headers: getAuthHeaders() });
        return users.map(mapUser);
    },

    sendRequest: async (friendId: number): Promise<{ success: boolean }> => {
        return apiClient('/friends/request', {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({ friend_id: friendId }),
        });
    },

    acceptRequest: async (userId: number): Promise<{ success: boolean }> => {
        return apiClient('/friends/accept', {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({ user_id: userId }),
        });
    },

    rejectOrRemove: async (userId: number): Promise<{ success: boolean }> => {
        return apiClient('/friends/reject', {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({ user_id: userId }),
        });
    },

    removeFriend: async (userId: number): Promise<{ success: boolean }> => {
        return apiClient(`/friends/${userId}`, {
            method: 'DELETE',
            headers: getAuthHeaders(),
        });
    },

    getBlocked: async (): Promise<FriendUser[]> => {
        const users = await apiClient<any[]>('/blocklist', { headers: getAuthHeaders() });
        return users.map(mapUser);
    },

    block: async (userId: number): Promise<{ success: boolean }> => {
        return apiClient('/blocklist', {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({ blocked_user_id: userId }),
        });
    },

    unblock: async (userId: number): Promise<{ success: boolean }> => {
        return apiClient(`/blocklist/${userId}`, {
            method: 'DELETE',
            headers: getAuthHeaders(),
        });
    },
};
