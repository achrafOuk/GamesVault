import { useState } from "react";
import type { MatchDto } from "@/features/dashboard/types";
import { $api } from "@/utils/api";

export function useDashboardData() {
	const { data: me, isLoading, isError } = $api.useQuery("get", "/auth/me");
	const [game, setGame] = useState<"football" | "exploding-kittens">(
		"football",
	);

	const { data: gameStats } = $api.useQuery(
		"get",
		"/games/stats/{game}/{userId}",
		{ params: { path: { userId: me?.id || 0, game } } },
		{ enabled: !!me },
	);

	const {data: gameProfile, isLoading: gameProfileLoading} = $api.useQuery(
		"get",
		"/games/profile/{game}/{userId}",
		{ params: { path: { userId: me?.id || 0, game } } },
		{ enabled: !!me },
	);

	const leaderBoardQuery = $api.useQuery("get", "/games/leaderboard/{game}", {
		params: { path: { game: game } },
	});

	const { data: matchHistoryData } = $api.useQuery(
		"get",
		"/game/history/{userId}",
		{ params: { path: { userId: me?.id || 0 }, query: { limit: 5 } } },
		{ enabled: !!me },
	);

	const { data: friendsData } = $api.useQuery(
		"get",
		"/friends",
		{},
		{
			enabled: !!me,
			// select: (data) =>
			// 	data.map((f) => ({
			// 		...f,
			// 		status: (data ? "online" : "offline") as Status,
			// 		activity: "idle" as Activity,
			// 		quote: "I'm on top of the world",
			// 	})),
		},
	);

	const matchHistory = matchHistoryData as MatchDto[] | undefined;

	const friendsList = friendsData;

	return {
		me,
		isLoading,
		isError,
		gameStats,
		matchHistory,
		friendsList,
		gameProfile,
		gameProfileLoading,
		leaderBoardQuery,
		setGame,
		game,
	};
}
