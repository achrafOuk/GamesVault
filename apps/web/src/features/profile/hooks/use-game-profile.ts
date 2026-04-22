import { useQuery } from "@tanstack/react-query";
import type { GameType } from "@/features/game/types";
import { $api } from "@/utils/api";

export const useGameProfile = ({
	game,
	userId,
}: {
	game: GameType;
	userId: number;
}) => {
	const gameProfileQueryOptions = $api.queryOptions(
		"get",
		"/games/profile/{game}/{userId}",
		{
			params: {
				path: {
					game,
					userId: userId,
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
