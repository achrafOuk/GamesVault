import type { User } from "@/features/game/components/atoms/friend-accept";
import { $api } from "@/utils/api";

export const useFriendList = (user: User) => {
	const pendingFriendListQueryOptions = $api.queryOptions("get", "/friends/pending");
	const acceptMutation = $api.useMutation("post", "/friends/accept", {
		meta: {
			invalidatesQueries: pendingFriendListQueryOptions.queryKey as readonly string[]
		}
	});
	const rejectMutation = $api.useMutation("post", "/friends/reject", {
		meta: {
			invalidatesQueries: pendingFriendListQueryOptions.queryKey as readonly string[]
		}
	});

	const statusTextColor = user.isOnline ? "text-green-500" : "text-red-500";
	const statusBgColor = user.isOnline ? "bg-green-500" : "bg-red-500";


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
		statusBgColor,
		statusTextColor,
	};
};
