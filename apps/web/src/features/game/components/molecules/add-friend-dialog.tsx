import {useQuery} from "@tanstack/react-query";
import {Plus, UserPlus} from "lucide-react";
import type React from "react";
import {Input} from "@/components/atoms/input";
import {Popover, PopoverContent, PopoverTrigger,} from "@/components/atoms/popover";
import {tomorrowSans} from "@/components/organism/header";
import {FriendInviteItem, type User} from "@/features/game/components/atoms/friend-invite";
import {$api} from "@/utils/api";
import {Dialog, DialogBody, DialogTrigger} from "@/components/atoms/dialog";
import {Button} from "@/components/atoms/button";

interface AddFriendDialogProps {
	a?: number;
}

export const AddFriendDialog: React.FC<AddFriendDialogProps> = ({
	...props
}) => {
	const { data, isLoading } = useQuery(
		$api.queryOptions("get", "/users"),
	);

	return (
		<Dialog {...props}>
			<DialogTrigger>
				<Button><UserPlus/> add friend</Button>
			</DialogTrigger>
			<DialogBody>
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
			</DialogBody>
		</Dialog>
	);
};
