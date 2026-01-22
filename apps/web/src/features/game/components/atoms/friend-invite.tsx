import {UserPlus} from "lucide-react";
import type React from "react";
import {Button} from "@/components/atoms/button";

export type User = {
	id: number;
	name: string;
	img: string;
	status: "online" | "offline";
};

interface FriendInviteProps {
	user: User;
}

export const FriendInviteItem: React.FC<FriendInviteProps> = ({
	user,
	...props
}) => {
	return (
		<div
			className={
				"flex cursor-pointer gap-2 rounded-sm p-1.5 transition duration-500 hover:bg-white/5"
			}
			{...props}
		>
			<div className={"h-10 w-10 rounded-full bg-red-500"} />
			<div className={"flex flex-col"}>
				<p className={"text-sm"}>{user.name}</p>
				<div className={"flex items-center gap-1 text-green-500 text-xs"}>
					<div className={"h-1.5 w-1.5 rounded-full bg-green-500"} />
					<p>online</p>
				</div>
			</div>
			<Button className={"ml-auto p-1 text-yellow-400"} variant={"ghost"}>
				<UserPlus />
			</Button>
		</div>
	);
};
