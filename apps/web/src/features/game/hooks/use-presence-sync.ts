import {useQueryClient} from "@tanstack/react-query";
import type {User} from "@/features/game/components/atoms/friend-accept";
import {useSocketEvent} from "@/features/game/hooks/use-socket-event";
import {$api} from "@/utils/api";
import {updateListItem} from "@/utils/query-cache-helpers";

/**
 * Hook to sync friend presence status via socket events
 * Listens to presence events and updates the friends query cache
 */
export function usePresenceSync(options?: { enabled?: boolean }) {
	const queryClient = useQueryClient();
	const friendsQuery = $api.queryOptions("get", "/friends");
	// Listen to user connected events
	useSocketEvent<number>(
		"presence",
		"connected",
		(userId: number) => {
			updateListItem<User>(
				queryClient,
				friendsQuery.queryKey,
				userId,
				(user: User) => ({ ...user, isOnline: true }),
			);
		},
		options,
	);
	// Listen to user disconnected events
	useSocketEvent<number>(
		"presence",
		"disconnected",
		(userId: number) => {
			updateListItem<User>(
				queryClient,
				friendsQuery.queryKey,
				userId,
				(user: User) => ({ ...user, isOnline: false }),
			);
		},
		options,
	);
}
