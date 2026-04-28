import { useQuery } from "@tanstack/react-query";
import { $api } from "@/utils/api";

export const useAchievements = ({ userId }: { userId: number }) => {
	const achievementsQueryOptions = $api.queryOptions(
		"get",
		"/achievements/user/{id}",
		{
			params: {
				path: { id: userId },
			},
		},
	);

	const achievementsQuery = useQuery({
		...achievementsQueryOptions,
	});

	return {
		achievements: achievementsQuery.data,
		achievementsLoading: achievementsQuery.isLoading,
	};
};
