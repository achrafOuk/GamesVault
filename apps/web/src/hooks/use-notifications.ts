import { useState, useMemo } from "react";
import { useSocketEvent } from "@/hooks/use-socket-event";
import { $api } from "@/utils/api";

export type Notification = {
	id: string;
	type: "friend_request" | "game_invite" | "message";
	name: string;
	message: string;
};

export function useNotifications() {
	const [gameInvites, setGameInvites] = useState<Notification[]>([]);

	// Pending friend requests from REST API
	const { data: pendingRequests } = $api.useQuery("get", "/friends/pending", {}, {
		refetchInterval: 30000,
	});

	// Listen for game invites via socket
	useSocketEvent<{ teamId: number; inviter: { firstName: string; nickname: string } }>(
		"matchmaking",
		"matchmaking:invite",
		(data) => {
			const name = data.inviter.nickname || data.inviter.firstName;
			setGameInvites((prev) => [
				...prev,
				{
					id: `game-${data.teamId}-${Date.now()}`,
					type: "game_invite",
					name,
					message: `${name} has invited you to play a game`,
				},
			]);
		},
	);

	const notifications = useMemo(() => {
		const items: Notification[] = [];

		// Friend requests
		if (Array.isArray(pendingRequests)) {
			for (const req of pendingRequests) {
				const name = (req as any).nickname || (req as any).firstName || "Someone";
				items.push({
					id: `friend-${(req as any).id}`,
					type: "friend_request",
					name,
					message: `You received a friend request from "${name}"`,
				});
			}
		}

		// Game invites
		items.push(...gameInvites);

		return items;
	}, [pendingRequests, gameInvites]);

	const total = notifications.length;

	const clearGameInvites = () => setGameInvites([]);

	return { notifications, total };
}
