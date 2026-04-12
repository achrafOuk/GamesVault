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

	return {
		me,
		gameStats: gameStats.data || null,
		isLoading: isMatchmakingLoading,
		isError: isMatchmakingError,
	};
};
