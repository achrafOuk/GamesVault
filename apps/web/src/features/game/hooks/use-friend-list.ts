import {useQueryClient} from "@tanstack/react-query";
import type {User} from "@/features/game/components/atoms/friend-accept";
import {$api} from "@/utils/api";

export const useFriendList = (user: User) => {
	const acceptMutation = $api.useMutation("post", "/friends/accept");
	const rejectMutation = $api.useMutation("post", "/friends/reject");

	const statusTextColor = user.isOnline ? "text-green-500" : "text-red-500";
	const statusBgColor = user.isOnline ? "bg-green-500" : "bg-red-500";
	const queryClient = useQueryClient();

	const invalidateFriendList = () => {
		queryClient
			.invalidateQueries({
				queryKey: $api.queryOptions("get", "/friends/pending").queryKey,
			})
			.then();
	};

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
					invalidateFriendList();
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
					invalidateFriendList();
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
