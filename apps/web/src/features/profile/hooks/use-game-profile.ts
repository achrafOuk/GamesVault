import { useQuery } from "@tanstack/react-query";
import { $api } from "@/utils/api";
import type { GameType } from "@/features/game/types";

export const useGameProfile = (game: GameType, userId: string) => {
	const gameProfileQueryOptions = $api.queryOptions(
		"get",
		"/games/profile/{game}/{userId}",
		{
			params: {
				path: {
					game,
					userId: Number(userId),
				},
			},
		},
	);
	const gameProfileQuery = useQuery({
		...gameProfileQueryOptions,
		// game profile data is not changing often, so we can set it to infinite
		staleTime: Number.POSITIVE_INFINITY,
	});
	return {
		gameProfile: gameProfileQuery.data,
		gameProfileLoading: gameProfileQuery.isLoading,
		gameProfileError: gameProfileQuery.error,
	};
};
