import { tokenStorage } from "@/lib/token";

const API_URL = process.env.NEXT_PUBLIC_SERVER_URL;

function getAuthHeaders(): Record<string, string> {
    const token = tokenStorage.get();
    return token ? { Authorization: `Bearer ${token}` } : {};
}

export const profileService = {
    updateProfile: async (
        userId: number,
        data: { nickname?: string; email?: string; quote?: string; profilePic?: string },
    ): Promise<void> => {
        const response = await fetch(`${API_URL}/users/${userId}`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                ...getAuthHeaders(),
            },
            body: JSON.stringify(data),
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(
                (errorData as { message?: string }).message ||
                    `API Error: ${response.statusText}`,
            );
        }
    },
};
