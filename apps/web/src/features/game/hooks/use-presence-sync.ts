import { useState, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useSocketEvent } from "@/hooks/use-socket-event";
import { updateListItem } from "@/utils/query-cache-helpers";
import type { User } from "../types";

export type FriendStatus = "online" | "offline" | "busy" | "in_game";

/**
 * Hook to sync friend presence status via socket events
 * Listens to presence events and updates the friends query cache
 * Returns a statusMap for statuses not derivable from isOnline (e.g. busy)
 */
export function usePresenceSync(options?: { enabled?: boolean }) {
	const queryClient = useQueryClient();
	const friendsQueryKey = ["get", "/friends", {}] as const;
	const [statusMap, setStatusMap] = useState<Record<number, FriendStatus>>({});

	const updateFriend = useCallback(
		(userId: number, updater: (user: User) => User) => {
			// Update both possible cache key shapes
			const noInitKey = ["get", "/friends"];
			updateListItem<User>(queryClient, noInitKey, userId, updater);
			updateListItem<User>(queryClient, friendsQueryKey, userId, updater);
		},
		[queryClient],
	);

	// Listen to user connected events
	useSocketEvent<number>(
		"presence",
		"connected",
		(userId: number) => {
			updateFriend(userId, (user) => ({ ...user, isOnline: true }));
			setStatusMap((prev) => ({ ...prev, [userId]: "online" }));
		},
		options,
	);
	// Listen to user disconnected events
	useSocketEvent<number>(
		"presence",
		"disconnected",
		(userId: number) => {
			updateFriend(userId, (user) => ({ ...user, isOnline: false }));
			setStatusMap((prev) => ({ ...prev, [userId]: "offline" }));
		},
		options,
	);
	// Listen to status change events (online/busy/offline/in_game)
	useSocketEvent<{ userId: number; status: string }>(
		"presence",
		"status_changed",
		(data) => {
			const status = data.status as FriendStatus;
			updateFriend(data.userId, (user) => ({
				...user,
				isOnline: status !== "offline",
			}));
			setStatusMap((prev) => ({ ...prev, [data.userId]: status }));
		},
		options,
	);

	return { statusMap };
}
