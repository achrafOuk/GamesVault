import { useState } from "react";
import { useSocketEvent } from "@/hooks/use-socket-event";
import { $api } from "@/utils/api";

export function useNotificationCount() {
	const [gameInvites, setGameInvites] = useState(0);

	// Pending friend requests from REST API
	const { data: pendingRequests } = $api.useQuery("get", "/friends/pending", {}, {
		refetchInterval: 30000,
	});

	// Listen for game invites via socket
	useSocketEvent("matchmaking", "matchmaking:invite", () => {
		setGameInvites((prev) => prev + 1);
	});

	const pendingCount = Array.isArray(pendingRequests) ? pendingRequests.length : 0;
	const total = pendingCount + gameInvites;

	const clearGameInvites = () => setGameInvites(0);

	return { total, pendingCount, gameInvites, clearGameInvites };
}
