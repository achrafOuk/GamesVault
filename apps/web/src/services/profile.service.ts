import { getApiBaseUrl } from "@/lib/api-base-url";
import { tokenStorage } from "@/lib/token";

function getAuthHeaders(): Record<string, string> {
	const token = tokenStorage.get();
	return token ? { Authorization: `Bearer ${token}` } : {};
}

export const profileService = {
	updateProfile: async (
		userId: number,
		data: {
			nickname?: string;
			email?: string;
			quote?: string;
			profilePic?: string;
		},
	): Promise<void> => {
		const response = await fetch(`${getApiBaseUrl()}/users/${userId}`, {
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
