import {useQuery} from "@tanstack/react-query";
import {Plus, UserPlus} from "lucide-react";
import type React from "react";
import {Input} from "@/components/atoms/input";
import {Popover, PopoverContent, PopoverTrigger,} from "@/components/atoms/popover";
import {tomorrowSans} from "@/components/organism/header";
import {FriendInviteItem, type User} from "@/features/game/components/atoms/friend-invite";
import {$api} from "@/utils/api";

interface InvitePopoverProps {
	a?: number;
}

export const InviteFriendPopover: React.FC<InvitePopoverProps> = ({
	...props
}) => {
	const { data, isLoading } = useQuery({
		...$api.queryOptions("get", "/users/friends/online"),
		select: (data): User[] => {
			return data.map((u) => ({
				id: u.id,
				name: u.username,
				img: "",
				status: "online",
			}));
		},
	});

	return (
		<Popover {...props}>
			<PopoverTrigger>
				<button
					type={"button"}
					className={"flex cursor-pointer flex-wrap gap-2"}
				>
					<div className={"rounded-full bg-secondary p-5"}>
						<Plus className={"h-6"} />
					</div>
				</button>
			</PopoverTrigger>
			<PopoverContent>
				<div className={"flex min-w-xs flex-col gap-3"}>
					<div className={"flex items-center gap-2"}>
						<UserPlus />
						<h2 className={`${tomorrowSans.className} uppercase`}>
							Invite list
						</h2>
					</div>
					<Input className={"h-8 p-2"} placeholder={"Search"} />
					<div className={"flex justify-between"}>
						<p className={"text-sm"}>Friends</p>
						<p className={"text-sm"}>8</p>
					</div>
					<div
						className={
							"scrollbar flex max-h-37 flex-col gap-1 overflow-y-scroll"
						}
					>
						{data?.map((value) => (
							<FriendInviteItem key={value.id} user={value} />
						))}
					</div>
				</div>
			</PopoverContent>
		</Popover>
	);
};
