import { useObservable } from "@/hooks/use-observable";
import { $api } from "@/utils/api";
import type { GameTypeQuery } from "../constants";

export const useLeaderboardData = ({ game }: { game: GameTypeQuery }) => {
	const { data, isLoading, fetchNextPage, hasNextPage } = $api.useInfiniteQuery(
		"get",
		"/games/leaderboard/{game}",
		{
			params: {
				query: {
					limit: 4,
					page: 1,
				},
				path: { game },
			},
		},
		{
			initialPageParam: 1,
			pageParamName: "page",
			getNextPageParam: (lastPage) => {
				return lastPage.meta.page < lastPage.meta.totalPages
					? lastPage.meta.page + 1
					: undefined;
			},
		},
	);

	const observerRef = useObservable({ fetchNextPage, hasNextPage });

	const leaderboardEntries = data
		? data.pages.flatMap((page) => page.data)
		: [];

	return { observerRef, leaderboardEntries, isLoading };
};
