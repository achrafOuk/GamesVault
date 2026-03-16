import type {
	Activity,
	Friend,
	MatchDto,
	Status,
} from "@/features/dashboard/types";
import { $api } from "@/utils/api";

function mapFriendData(
	friends: {
		id: number;
		nickname: string;
		profilePic?: string;
		isOnline: boolean;
	}[],
): Friend[] {
	return friends.map((f) => ({
		...f,
		status: (f.isOnline ? "online" : "offline") as Status,
		activity: "idle" as Activity,
		quote: "I'm on top of the world",
	}));
}

export function useDashboardData() {
	const { data: me, isLoading, isError } = $api.useQuery("get", "/auth/me");

	const { data: gameStats } = $api.useQuery(
		"get",
		"/game/stats/{userId}",
		{ params: { path: { userId: me?.id || 0 } } },
		{ enabled: !!me },
	);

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
		{ enabled: !!me },
	);

	const matchHistory = matchHistoryData as MatchDto[] | undefined;
	const friends = friendsData as
		| { id: number; nickname: string; profilePic?: string; isOnline: boolean }[]
		| undefined;

	const winRate = gameStats?.totalMatches
		? Math.round((gameStats.wins / gameStats.totalMatches) * 100)
		: 0;
	const totalXp = gameStats
		? gameStats.wins * 3 + gameStats.totalGoals + gameStats.totalAssists
		: 0;
	const level = Math.floor(totalXp / 10) + 1;
	const xpCurrent = totalXp % 10;
	const friendsList = mapFriendData(friends || []);

	return {
		me,
		isLoading,
		isError,
		gameStats,
		matchHistory,
		friendsList,
		winRate,
		level,
		xpCurrent,
	};
}
