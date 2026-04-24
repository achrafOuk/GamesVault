import { useQuery } from "@tanstack/react-query";
import type { GameTypeQuery } from "@/features/game/constants";
import { useGameProfile } from "@/features/profile/hooks/use-game-profile";
import { $api } from "@/utils/api";

export function useDashboardData(gameKey: string) {
	const { data: me, isLoading, isError } = $api.useQuery("get", "/auth/me");

	const { gameProfile } = useGameProfile({
		game: gameKey as GameTypeQuery,
		userId: me?.id,
	});

	const gameStatsQueryOptions = $api.queryOptions(
		"get",
		"/games/stats/{game}/{userId}",
		{
			params: {
				path: {
					game: gameKey as GameTypeQuery,
					userId: me?.id ?? 0,
				},
			},
		},
	);

	const { data: gameStats } = useQuery({
		...gameStatsQueryOptions,
		enabled: !!me,
	});

	const { data: matchHistoryData } = $api.useQuery(
		"get",
		"/games/history/{game}/{userId}",
		{
			params: {
				path: { game: gameKey as GameTypeQuery, userId: me?.id ?? 0 },
				query: { limit: 5 },
			},
		},
		{ enabled: !!me },
	);

	const stats = gameStats
		? { win: gameStats.win, loss: gameStats.loss, played: gameStats.played }
		: { win: 0, loss: 0, played: 0 };

	const winRate =
		stats.played > 0 ? Math.round((stats.win / stats.played) * 100) : 0;

	return {
		me,
		isLoading,
		isError,
		stats,
		matchHistory: matchHistoryData?.data,
		winRate,
		level: gameProfile?.level ?? 0,
		xpInLevel: gameProfile?.xp ?? 0,
		xpForLevel: gameProfile?.xpToNextLevel ?? 0,
		gameSlug: gameKey as GameTypeQuery,
	};
}
