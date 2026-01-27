import {Plus, UserPlus} from "lucide-react";
import type React from "react";
import {Input} from "@/components/atoms/input";
import {Popover, PopoverContent, PopoverTrigger,} from "@/components/atoms/popover";
import {tomorrowSans} from "@/components/organism/header";
import {FriendInviteGameItem} from "@/features/game/components/atoms/friend-invite-game";
import {useInviteFriends} from "@/features/game/hooks/use-invite";

interface GameInvitePopoverProps {
	a?: number;
}

export const GameInvitePopover: React.FC<GameInvitePopoverProps> = ({
	...props
}) => {
	const { friends } = useInviteFriends();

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
						{friends?.map((value) => (
							<FriendInviteGameItem key={value.id} user={value} />
						))}
					</div>
				</div>
			</PopoverContent>
		</Popover>
	);
};
