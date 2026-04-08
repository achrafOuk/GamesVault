import { useQuery } from "@tanstack/react-query";
import { $api } from "@/utils/api";

export function useProfileData() {
	const userQueryData = $api.queryOptions("get", "/auth/me");
	const {
		data: me,
		isLoading,
		isError,
	} = useQuery({
		...userQueryData,
		select: (data) => ({
			...data,
			nickname: data.nickname ?? `${data.firstName}_${data.lastName}`,
		}),
	});

	const { data: gameStats } = $api.useQuery(
		"get",
		"/game/stats/{userId}",
		{ params: { path: { userId: me?.id || 0 } } },
		{ enabled: !!me },
	);

	const totalXp = gameStats
		? gameStats.wins * 3 + gameStats.totalGoals + gameStats.totalAssists
		: 0;
	const level = Math.floor(totalXp / 10) + 1;
	const xpCurrent = totalXp % 10;

	return {
		me,
		isLoading,
		isError,
		gameStats,
		level,
		xpCurrent,
	};
}
