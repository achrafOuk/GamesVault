import { useQuery } from "@tanstack/react-query";
import { $api } from "@/utils/api";

export const useMe = () => {
	const profileQueryOptions = $api.queryOptions("get", "/auth/me");
	const userQuery = useQuery({
		...profileQueryOptions,
		// my profile data is not changing often, so we can set it to infinite
		staleTime: Number.POSITIVE_INFINITY,
	});
	return {
		user: userQuery.data,
		userLoading: userQuery.isLoading,
		userError: userQuery.error,
	};
};
