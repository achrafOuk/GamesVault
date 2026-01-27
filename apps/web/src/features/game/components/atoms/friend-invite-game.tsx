import {UserPlus} from "lucide-react";
import type React from "react";
import {Button} from "@/components/atoms/button";
import {useGameOptions} from "@/features/game/hooks/use-game-options";
import {useMatchmakeStore} from "@/features/game/stores/use-matchmake";

export type User = {
	id: number;
	firstName: string;
	lastName: string;
	email: string;
	phoneNumber: string;
	profilePic?: string;
	isOnline: boolean;
};

interface FriendInviteGameItemProps {
	user: User;
}

export const FriendInviteGameItem: React.FC<FriendInviteGameItemProps> = ({
	user,
	...props
}) => {
	const { game, teamId } = useMatchmakeStore();
	const { inviteToTeam } = useGameOptions(game, teamId);
	const statusTextColor = user.isOnline ? "text-green-500" : "text-red-500";
	const statusBgColor = user.isOnline ? "bg-green-500" : "bg-red-500";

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
