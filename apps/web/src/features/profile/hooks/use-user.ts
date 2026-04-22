import { useQuery } from "@tanstack/react-query";
import { $api } from "@/utils/api";

export const useUser = (userId?: number | null) => {
	const userQueryOptions = $api.queryOptions("get", "/users/{id}", {
params: {
path: { id: String(userId || 0) },
},
});
	const userQuery = useQuery({
...userQueryOptions,
enabled: !!userId,
staleTime: Number.POSITIVE_INFINITY,
});
	return {
		user: userQuery.data,
		userLoading: userQuery.isLoading,
		userError: userQuery.error,
	};
};
