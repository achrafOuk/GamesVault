import { useQuery } from "@tanstack/react-query";
import type { GameType } from "@/features/game/types";
import { $api } from "@/utils/api";

export const useGameProfile = (game: GameType, userId: number | null) => {
	const gameProfileQueryOptions = $api.queryOptions(
		"get",
		"/games/profile/{game}/{userId}",
		{
			params: {
				path: {
					game,
					userId: userId || 0,
				},
			},
		},
	);
	const gameProfileQuery = useQuery({
		...gameProfileQueryOptions,
		// game profile data is not changing often, so we can set it to infinite
		staleTime: Number.POSITIVE_INFINITY,
		enabled: !!userId,
	});
	return {
		gameProfile: gameProfileQuery.data,
		gameProfileLoading: gameProfileQuery.isLoading,
		gameProfileError: gameProfileQuery.error,
	};
};
