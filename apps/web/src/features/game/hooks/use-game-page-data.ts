import { usePresenceSync } from "@/features/game/hooks/use-presence-sync";
import { useMatchmakingContext } from "@/features/game/providers/matchmaking-provider";
import { $api } from "@/utils/api";
import { useMatchmakeStore } from "../stores/use-matchmake";

export const useGamePageData = () => {
	const { isLoading: isMatchmakingLoading, isError: isMatchmakingError } =
		useMatchmakingContext();

	const { game } = useMatchmakeStore();

	const { data: me } = $api.useQuery("get", "/auth/me");

	usePresenceSync({ enabled: !!me });

	const gameStats = $api.useQuery(
		"get",
		"/games/stats/{game}/{userId}",
		{
			params: {
				path: {
					userId: me?.id || 0,
					game: game === "foot" ? "football" : "exploding-kittens",
				},
			},
		},
		{
			enabled: !!me,
		},
	);

	const leaderBoard = $api.useQuery("get", "/games/leaderboard/{game}", {
		params: {
			path: {
				game: game === "foot" ? "football" : "exploding-kittens",
			},
		},
	});

	return {
		me,
		gameStats: gameStats.data || null,
		leaderBoard: leaderBoard.data || null,
		loader: leaderBoard.isLoading,
		isLoading: isMatchmakingLoading,
		isError: isMatchmakingError,
	};
};
