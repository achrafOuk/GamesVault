import {UserPlus} from "lucide-react";
import type React from "react";
import {Button} from "@/components/atoms/button";
import {$api} from "@/utils/api";

export type User = {
	id: number;
	firstName: string;
	lastName: string;
	email: string;
	phoneNumber: string;
	profilePic?: string;
	isOnline: boolean;
};

interface FriendRequestItemProps {
	user: User;
}

export const FriendRequestItem: React.FC<FriendRequestItemProps> = ({
	user,
	...props
}) => {
	const { mutate } = $api.useMutation("post", "/friends/request");

	const statusTextColor = user.isOnline ? "text-green-500" : "text-red-500";
	const statusBgColor = user.isOnline ? "bg-green-500" : "bg-red-500";

	const sendFriendRequest = (friendId: number) => {
		mutate(
			{
				body: {
					friend_id: friendId,
				},
			},
			{
				onSuccess: () => {
					alert("Friend request sent!");
				},
			},
		);
	};
	return (
		<div
			className={
				"flex cursor-pointer gap-2 rounded-sm p-1.5 transition duration-500 hover:bg-white/5"
			}
			{...props}
		>
			<div className={"h-10 w-10 rounded-full bg-red-500"} />
			<div className={"flex flex-col"}>
				<p className={"text-sm"}>
					{user.firstName} {user.lastName}
				</p>
				<div className={`flex items-center gap-1 text-xs ${statusTextColor}`}>
					<div className={`h-1.5 w-1.5 rounded-full ${statusBgColor}`} />
					<p>{user.isOnline ? "online" : "offline"}</p>
				</div>
			</div>
			<Button
				onClick={() => {
					sendFriendRequest(user.id);
				}}
				className={"ml-auto p-1 text-yellow-400"}
				variant={"ghost"}
			>
				<UserPlus />
			</Button>
		</div>
	);
};
