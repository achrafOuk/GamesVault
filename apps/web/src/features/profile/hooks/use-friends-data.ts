import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { $api } from "@/utils/api";
import { addListItem, removeListItem } from "@/utils/query-cache-helpers";

// Type for mutation variables
interface FriendRequestBody {
	friend_id: number;
}

interface UserActionBody {
	user_id: number;
}

interface BlockUserBody {
	blocked_user_id: number;
}

// Custom hook for debounced value
function useDebouncedValue<T>(value: T, delay: number): T {
	const [debouncedValue, setDebouncedValue] = useState(value);

	useEffect(() => {
		const timer = setTimeout(() => setDebouncedValue(value), delay);
		return () => clearTimeout(timer);
	}, [value, delay]);

	return debouncedValue;
}

export function useFriendsData() {
	const queryClient = useQueryClient();

	// Search state - only the input value needs useState
	const [searchQuery, setSearchQuery] = useState("");
	const debouncedSearchQuery = useDebouncedValue(searchQuery, 300);

	// Query options
	const QUERY_OPTIONS = {
		users: (q: string) =>
			$api.queryOptions("get", "/users/search", {
				params: { query: { q } },
			}),
		friends: $api.queryOptions("get", "/friends"),
		requests: $api.queryOptions("get", "/friends/pending"),
		blocked: $api.queryOptions("get", "/blocklist"),
	} as const;

	// Friends query
	const {
		data: friends,
		isLoading: friendsLoading,
		isError: friendsError,
	} = useQuery(QUERY_OPTIONS.friends);

	// Pending requests query
	const {
		data: requests = [],
		isLoading: requestsLoading,
		isError: requestsError,
	} = useQuery(QUERY_OPTIONS.requests);

	// Blocked users query
	const {
		data: blocked = [],
		isLoading: blockedLoading,
		isError: blockedError,
	} = useQuery({
		...QUERY_OPTIONS.blocked,
		select: (data) =>
			data.map((item) => ({
				...item,
				isOnline: false,
				profilePic: item.profilePic as string,
			})),
	});

	// Search users query - enabled only when there's a debounced search term
	const { data: searchResults, isLoading: searching } = useQuery({
		...QUERY_OPTIONS.users(debouncedSearchQuery),
		enabled: debouncedSearchQuery.trim().length > 0,
		staleTime: 30000, // Cache search results for 30s
	});

	// Mutations with optimistic updates
	const sendRequestMutation = $api.useMutation("post", "/friends/request", {
		onMutate: async (variables) => {
			// Optimistic update: add to pending
			const friendId = (variables.body as FriendRequestBody).friend_id;
			const user = searchResults?.find((u) => u.id === friendId);
			if (user) {
				addListItem(queryClient, QUERY_OPTIONS.requests.queryKey, user);
			}
		},
		onError: () => {
			// Rollback on error
			queryClient.invalidateQueries({
				queryKey: QUERY_OPTIONS.requests.queryKey,
			});
		},
		onSettled: () => {
			queryClient.invalidateQueries({
				queryKey: QUERY_OPTIONS.requests.queryKey,
			});
		},
	});

	const acceptRequestMutation = $api.useMutation("post", "/friends/accept", {
		// meta: {
		// 	invalidatesQueries: [QUERY_OPTIONS.requests.queryKey, QUERY_OPTIONS.friends.queryKey],
		// },
		onMutate: async (variables) => {
			const userId = (variables.body as UserActionBody).user_id;
			const user = requests.find((u) => u.id === userId);

			if (user) {
				// Remove from requests
				removeListItem(queryClient, QUERY_OPTIONS.requests.queryKey, userId);
				// Add to friends
				addListItem(queryClient, QUERY_OPTIONS.friends.queryKey, user);
			}
		},
		onError: () => {
			queryClient.invalidateQueries({
				queryKey: QUERY_OPTIONS.requests.queryKey,
			});
			queryClient.invalidateQueries({
				queryKey: QUERY_OPTIONS.friends.queryKey,
			});
		},
		onSettled: () => {
			queryClient.invalidateQueries({
				queryKey: QUERY_OPTIONS.requests.queryKey,
			});
			queryClient.invalidateQueries({
				queryKey: QUERY_OPTIONS.friends.queryKey,
			});
		},
	});

	const rejectOrRemoveMutation = $api.useMutation("post", "/friends/reject", {
		onMutate: async (variables) => {
			const userId = (variables.body as UserActionBody).user_id;
			// Remove from both requests and friends
			removeListItem(queryClient, QUERY_OPTIONS.requests.queryKey, userId);
			removeListItem(queryClient, QUERY_OPTIONS.friends.queryKey, userId);
		},
		onError: () => {
			queryClient.invalidateQueries({
				queryKey: QUERY_OPTIONS.requests.queryKey,
			});
			queryClient.invalidateQueries({
				queryKey: QUERY_OPTIONS.friends.queryKey,
			});
		},
	});

	const blockMutation = $api.useMutation("post", "/blocklist", {
		onMutate: async (variables) => {
			const userId = (variables.body as BlockUserBody).blocked_user_id;
			const user = friends?.find((u) => u.id === userId);

			if (user) {
				// Remove from friends
				removeListItem(queryClient, QUERY_OPTIONS.friends.queryKey, userId);
				// Add to blocked
				addListItem(queryClient, QUERY_OPTIONS.blocked.queryKey, user);
			}
		},
		onError: () => {
			queryClient.invalidateQueries({
				queryKey: QUERY_OPTIONS.friends.queryKey,
			});
			queryClient.invalidateQueries({
				queryKey: QUERY_OPTIONS.blocked.queryKey,
			});
		},
	});

	const unblockMutation = $api.useMutation("delete", "/blocklist/{id}", {
		onMutate: async (variables) => {
			const userId = variables.params?.path?.id;
			if (userId) {
				removeListItem(queryClient, QUERY_OPTIONS.blocked.queryKey, userId);
			}
		},
		onError: () => {
			queryClient.invalidateQueries({
				queryKey: QUERY_OPTIONS.blocked.queryKey,
			});
		},
	});

	// Computed loading/error states
	const isLoading = friendsLoading || requestsLoading || blockedLoading;
	const isError = friendsError || requestsError || blockedError;

	// Actions - directly return mutation functions (no need for wrapper async functions)
	return {
		// Data
		friends,
		requests,
		blocked,
		isLoading,
		isError,

		// Search - now managed by React Query
		searchQuery,
		setSearchQuery,
		searchResults,
		searching,

		// Actions - use mutate for fire-and-forget, mutateAsync if you need to await
		sendRequest: (friendId: number) =>
			sendRequestMutation.mutateAsync({ body: { friend_id: friendId } }),
		acceptRequest: (userId: number) =>
			acceptRequestMutation.mutateAsync({ body: { user_id: userId } }),
		rejectOrRemove: (userId: number) =>
			rejectOrRemoveMutation.mutateAsync({ body: { user_id: userId } }),
		block: (userId: number) =>
			blockMutation.mutateAsync({ body: { blocked_user_id: userId } }),
		unblock: (userId: number) =>
			unblockMutation.mutateAsync({ params: { path: { id: userId } } }),
	};
}
