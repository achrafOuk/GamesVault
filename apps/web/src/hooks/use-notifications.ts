import { getApiBaseUrl } from "@/lib/api-base-url";
import { $api } from "@/utils/api";

export type Notification = {
	id: number;
	type: string;
	message: string;
	isRead: boolean;
	createdAt: string;
	relatedUserId: number | null;
};

export function useNotifications() {
	const { data, refetch } = $api.useQuery(
		"get",
		"/notifications",
		{},
		{
			refetchInterval: 15000,
			enabled: false,
		},
	);

	const notifications: Notification[] = Array.isArray(data)
		? (data as unknown as Notification[])
		: [];
	const unreadCount = notifications.filter((n) => !n.isRead).length;

	const markAsRead = async (id?: number) => {
		const base = getApiBaseUrl();
		const url = id
			? `${base}/notifications/${id}/read`
			: `${base}/notifications/read`;
		await fetch(url, {
			method: "POST",
			headers: {
				Authorization: `Bearer ${localStorage.getItem("access_token")}`,
			},
		});
	};

	const deleteReadNotifications = async () => {
		await fetch(`${getApiBaseUrl()}/notifications/read`, {
			method: "DELETE",
			headers: {
				Authorization: `Bearer ${localStorage.getItem("access_token")}`,
			},
		});
		refetch();
	};

	return { notifications, unreadCount, markAsRead, deleteReadNotifications };
}
