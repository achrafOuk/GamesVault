import { useQueryClient } from "@tanstack/react-query";
import { $api } from "@/utils/api";
import { updateItem } from "@/utils/query-cache-helpers";

export function useUpdateProfile() {
	const queryClient = useQueryClient();
	const meQueryKey = $api.queryOptions("get", "/auth/me").queryKey;

	const mutation = $api.useMutation("patch", "/users/{id}", {
		onMutate: async (variables: any) => {
			// Cancel outgoing refetches
			await queryClient.cancelQueries({ queryKey: meQueryKey });

			// Snapshot previous value
			const previousMe = queryClient.getQueryData(meQueryKey);

			// Optimistically update
			const updates = variables.body as { nickname?: string; email?: string };
			updateItem(queryClient, meQueryKey, (old: any) => ({
				...old,
				...updates,
			}));

			return { previousMe };
		},
		onError: (_err: any, _variables: any, context: any) => {
			// Rollback on error
			if (context?.previousMe) {
				queryClient.setQueryData(meQueryKey, context.previousMe);
			}
		},
		onSettled: () => {
			// Always refetch after error or success
			queryClient.invalidateQueries({ queryKey: meQueryKey });
		},
	} as any);

	return mutation;
}
