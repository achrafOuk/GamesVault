import type {
	Activity,
	Friend,
	Status,
} from "@/features/dashboard/types";
import { GAME_SLUG_MAP } from "@/features/dashboard/constants";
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

/** XP threshold for a given level – mirrors the backend formula. */
function xpThresholdForLevel(level: number): number {
	if (level <= 1) return 0;
	return 5 * (level ** 3 - level ** 2);
}

export function useDashboardData(gameKey: string) {
	const gameSlug = GAME_SLUG_MAP[gameKey] ?? "football";

	const { data: me, isLoading, isError } = $api.useQuery("get", "/auth/me");

	const { data: gameStats } = $api.useQuery(
		"get",
		"/games/stats/{game}/{userId}",
		{ params: { path: { game: gameSlug, userId: me?.id ?? 0 } } },
		{ enabled: !!me, retry: false },
	);

	const { data: matchHistoryData } = $api.useQuery(
		"get",
		"/games/history/{game}/{userId}",
		{
			params: {
				path: { game: gameSlug, userId: me?.id ?? 0 },
				query: { limit: 5 },
			},
		},
		{ enabled: !!me, retry: false },
	);

	const { data: friendsData } = $api.useQuery(
		"get",
		"/friends",
		{},
		{ enabled: !!me },
	);

	const friends = friendsData as
		| { id: number; nickname: string; profilePic?: string; isOnline: boolean }[]
		| undefined;

	const stats = gameStats
		? { win: gameStats.win, loss: gameStats.loss, played: gameStats.played }
		: { win: 0, loss: 0, played: 0 };

	const winRate = stats.played > 0
		? Math.round((stats.win / stats.played) * 100)
		: 0;

	const level = gameStats?.level ?? 1;
	const totalXp = gameStats?.xp ?? 0;
	const xpFloor = xpThresholdForLevel(level);
	const xpCeiling = xpThresholdForLevel(level + 1);
	const xpInLevel = totalXp - xpFloor;
	const xpForLevel = xpCeiling - xpFloor;

	const friendsList = mapFriendData(friends || []);

	const matchHistory = undefined;

	return {
		me,
		isLoading,
		isError,
		stats,
		matchHistory,
		friendsList,
		winRate,
		level,
		xpInLevel,
		xpForLevel,
		gameSlug,
	};
}
