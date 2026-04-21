import { useQuery } from "@tanstack/react-query";
import type { GameTypeQuery } from "@/features/game/constants";
import { $api } from "@/utils/api";

export const useHistory = ({
	game,
	userId,
}: {
	game: GameTypeQuery;
	userId: number;
}) => {
	const historyQuery = $api.useInfiniteQuery(
		"get",
		"/games/history/{game}/{userId}",
		{
			params: {
				path: { game, userId: userId },
				query: { limit: 10 },
			},
		},
		{
			pageParamName: "page",
			getNextPageParam: (lastPage) => {
				const meta = lastPage?.meta;
				if (meta && meta.page < meta.totalPages) {
					return meta.page + 1;
				}
				return undefined;
			},
			initialPageParam: 1,
		},
	);

	const gameStatsQueryOptions = $api.queryOptions(
		"get",
		"/games/stats/{game}/{userId}",
		{
			params: {
				path: { game, userId: userId },
			},
		},
	);

	const gameStatsQuery = useQuery({
		...gameStatsQueryOptions,
	});

	return {
		history: historyQuery.data,
		historyLoading: historyQuery.isLoading,
		fetchNextPage: historyQuery.fetchNextPage,
		hasNextPage: !!historyQuery.hasNextPage,
		isFetchingNextPage: historyQuery.isFetchingNextPage,
		gameStats: gameStatsQuery.data,
		gameStatsLoading: gameStatsQuery.isLoading,
	};
};
