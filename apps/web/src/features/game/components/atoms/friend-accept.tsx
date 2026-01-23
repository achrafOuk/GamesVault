import {Check, UserPlus, X} from "lucide-react";
import type React from "react";
import {Button} from "@/components/atoms/button";
import {$api} from "@/utils/api";
import {QueryClient, useQueryClient} from "@tanstack/react-query";

export type User = {
	id: number
	firstName: string
	lastName: string
	email: string
	phoneNumber: string
	profilePic?: string
	isOnline: boolean
};

interface FriendAcceptItemProps {
	user: User;
}

export const FriendAcceptItem: React.FC<FriendAcceptItemProps> = ({
	user,
	...props
}) => {
	const acceptMutation = $api.useMutation("post", "/friends/accept");
	const rejectMutation = $api.useMutation("post", "/friends/reject");

	const statusTextColor = user.isOnline ? "text-green-500" : "text-red-500";
	const statusBgColor = user.isOnline ? "bg-green-500" : "bg-red-500";
	const {invalidateQueries} = useQueryClient();

	const acceptFriend = (friendId: number) => {
		acceptMutation.mutate({
			body: {
				user_id: friendId
			}
		}, {
			onSuccess: () => {
				alert("Friend accepted!");
				invalidateQueries($api.queryOptions("get", "/friends/pending"))
			}
		});
	}

	const rejectFriend = (friendId: number) => {
		rejectMutation.mutate({
			body: {
				user_id: friendId
			}
		}, {
			onSuccess: () => {
				alert("Friend rejected!");
				invalidateQueries($api.queryOptions("get", "/friends/pending"))
			}
		});
	}
	return (
		<div
			className={
				"flex cursor-pointer gap-2 rounded-sm p-1.5 transition duration-500 hover:bg-white/5"
			}
			{...props}
		>
			<div className={"h-10 w-10 rounded-full bg-red-500"} />
			<div className={"flex flex-col"}>
				<p className={"text-sm"}>{user.firstName} {user.lastName}</p>
				<div className={`flex items-center gap-1 text-xs ${statusTextColor}`}>
					<div className={`h-1.5 w-1.5 rounded-full ${statusBgColor}`} />
					<p>{user.isOnline ? "online" : "offline"}</p>
				</div>
			</div>
			<div className={"ml-auto flex items-center gap-2"}>
				<Button onClick={()=>{rejectFriend(user.id)}} className={"bg-red-500 p-1"}>
					<X />
				</Button>
				<Button onClick={()=>{acceptFriend(user.id)}} className={"bg-green-500 p-1"}>
					<Check />
				</Button>
			</div>

		</div>
	);
};
