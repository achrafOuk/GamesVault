import { $api } from "@/utils/api";

export type Notification = {
	id: number;
	type: string;
	message: string;
	isRead: boolean;
	createdAt: string;
};

export function useNotifications() {
	// const { data, refetch } = $api.useQuery("get", "/notifications", {}, {
	// 	refetchInterval: 15000,
	// });

	// const notifications: Notification[] = Array.isArray(data) ? data as Notification[] : [];
	// const unreadCount = notifications.filter((n) => !n.isRead).length;

	// const markAllAsRead = async () => {
	// 	await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/notifications/read`, {
	// 		method: "POST",
	// 		headers: {
	// 			Authorization: `Bearer ${localStorage.getItem("access_token")}`,
	// 		},
	// 	});
	// 	refetch();
	// };

	// return { notifications, unreadCount, markAllAsRead };
}
