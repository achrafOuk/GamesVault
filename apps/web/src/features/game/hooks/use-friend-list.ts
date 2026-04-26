import { useQuery } from "@tanstack/react-query";
import { $api } from "@/utils/api";

export const usePendingFriendsList = () => {
	const pendingFriendListQueryOptions = $api.queryOptions(
		"get",
		"/friends/pending",
	);
	const friendsListQueryOptions = $api.queryOptions("get", "/friends");

	const acceptMutation = $api.useMutation("post", "/friends/accept", {
		meta: {
			invalidatesQueries: [
				pendingFriendListQueryOptions.queryKey as readonly string[],
				friendsListQueryOptions.queryKey as readonly string[],
			],
		},
	});
	const rejectMutation = $api.useMutation("post", "/friends/reject", {
		meta: {
			invalidatesQueries: [
				pendingFriendListQueryOptions.queryKey as readonly string[],
			],
		},
	});
	const pendingFriendsListQuery = useQuery(pendingFriendListQueryOptions);

	const acceptFriend = (friendId: number) => {
		acceptMutation.mutate(
			{
				body: {
					user_id: friendId,
				},
			},
			{
				onSuccess: () => {
					alert("Friend accepted!");
				},
			},
		);
	};

	const rejectFriend = (friendId: number) => {
		rejectMutation.mutate(
			{
				body: {
					user_id: friendId,
				},
			},
			{
				onSuccess: () => {
					alert("Friend rejected!");
				},
			},
		);
	};

	return {
		acceptFriend,
		rejectFriend,
		pendingFriendsListQuery,
	};
};

export const useFriendsList = ({ searchQuery }: { searchQuery?: string }) => {
	const friendsListQueryOptions = $api.queryOptions("get", "/friends");
	console.log(friendsListQueryOptions.queryKey as readonly string[]);

	const friendsListQuery = useQuery(friendsListQueryOptions);

	const friendsAddMutation = $api.useMutation("post", "/friends/request", {});

	const friendsDeleteMutation = $api.useMutation("delete", "/friends/{id}", {
		meta: {
			invalidatesQueries: [
				friendsListQueryOptions.queryKey as readonly string[],
			],
		},
	});

	const startChatMutation = $api.useMutation("post", "/chat/contact/{userid}", {
		onSuccess: (data) => {
			// biome-ignore lint/style/noNonNullAssertion: <sure in success data will be there>
			location.href = `/chat/${data!.conversationId}`;
		},
	});

	const startChat = (friendId: number) => {
		startChatMutation.mutate({ params: { path: { userid: friendId } } });
	};

	const sendFriendRequest = (friendId: number) => {
		friendsAddMutation.mutate({ body: { friend_id: friendId } });
	};

	const deleteFriend = (friendId: number) => {
		friendsDeleteMutation.mutate({ params: { path: { id: friendId } } });
	};

	const usersQueryOptions = $api.queryOptions("get", "/users/search", {
		params: { query: { q: searchQuery || "" } },
	});

	const usersQuery = useQuery(usersQueryOptions);

	return {
		friends: friendsListQuery.data,
		friendsLoading: friendsListQuery.isLoading,
		friendsError: friendsListQuery.isError,
		users: usersQuery.data,
		usersLoading: usersQuery.isLoading,
		usersError: usersQuery.isError,
		sendFriendRequest,
		deleteFriend,
		startChat: startChat,
	};
};
