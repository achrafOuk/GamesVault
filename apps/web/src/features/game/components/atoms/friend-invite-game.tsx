import { UserPlus } from "lucide-react";
import Image from "next/image";
import type React from "react";
import { Button } from "@/components/atoms/button";
import { PROFILE_IMG_PLACEHOLDER } from "../../constants";
import { useInviteGame } from "../../hooks/use-invite-game";
import type { User } from "../../types";

interface FriendInviteGameItemProps {
	user: User;
}

export const FriendInviteGameItem: React.FC<FriendInviteGameItemProps> = ({
	user,
	...props
}) => {
	const { inviteToTeam } = useInviteGame();
	const statusTextColor = user.isOnline ? "text-green-500" : "text-red-500";
	const statusBgColor = user.isOnline ? "bg-green-500" : "bg-red-500";
	////////console.log(`User: ${user.profilePic}`);
	return (
		<div
			className={
				"flex cursor-pointer gap-2 rounded-sm p-1.5 transition duration-500 hover:bg-white/5"
			}
			{...props}
		>
			<img
				src={
					!user.profilePic || !user.profilePic.startsWith("https://")
						? PROFILE_IMG_PLACEHOLDER
						: user.profilePic
				}
				alt={user.firstName}
				width={40}
				height={40}
				className="rounded-full border-2 border-amber-400 object-cover"
			/>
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
					inviteToTeam(user.id);
				}}
				className={"ml-auto p-1 text-yellow-400"}
				variant={"ghost"}
			>
				<UserPlus />
			</Button>
		</div>
	);
};
