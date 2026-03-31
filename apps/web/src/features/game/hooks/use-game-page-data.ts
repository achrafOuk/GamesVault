import { usePresenceSync } from "@/features/game/hooks/use-presence-sync";
import { useMatchmakingContext } from "@/features/game/providers/matchmaking-provider";
import { $api } from "@/utils/api";

export const useGamePageData = () => {
	const { isLoading: isMatchmakingLoading, isError: isMatchmakingError } =
		useMatchmakingContext();
	const { data: me } = $api.useQuery("get", "/auth/me");

	usePresenceSync({ enabled: !!me });

	const gameStats = $api.useQuery(
		"get",
		"/game/stats/{userId}",
		{
			params: {
				path: {
					userId: me?.id || 0,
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
