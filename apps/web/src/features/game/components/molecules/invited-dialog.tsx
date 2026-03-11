import { Timer, UsersRound, X } from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/atoms/button";
import { Dialog, DialogBody } from "@/components/atoms/dialog";
import { tomorrowSans } from "@/components/organism/header";
import { useMatchmakingContext } from "@/features/game/providers/matchmaking-provider";
import { PROFILE_IMG_PLACEHOLDER } from "../../constants";

interface InvitedDialogProps {
	a?: string;
}

export const InvitedDialog: React.FC<InvitedDialogProps> = () => {
	const {
		inviteData,
		acceptInvite,
		declineInvite,
		isInviteDialogOpen,
		setIsInviteDialogOpen,
	} = useMatchmakingContext();
	if (!inviteData) return null;
	return (
		<Dialog open={isInviteDialogOpen} onOpenChange={setIsInviteDialogOpen}>
			<DialogBody>
				<div className={"flex flex-col gap-4 p-2"}>
					<div className={"flex justify-between"}>
						<h3 className={`font-semibold ${tomorrowSans.className} uppercase`}>
							Invited to game
						</h3>
						<Button
							className={"rounded-none bg-red-500 p-1 text-white"}
							variant={"ghost"}
							onClick={declineInvite}
						>
							<X />
						</Button>
					</div>
					{/*<p>{`${"You are invited "}`}</p>*/}
					<div className={"flex gap-2 border bg-amber-300/30 p-2"}>
						<Image
							src={
								!inviteData.inviter.profilePic ||
								inviteData.inviter.profilePic === ""
									? PROFILE_IMG_PLACEHOLDER
									: inviteData.inviter.profilePic
							}
							alt={inviteData.inviter.firstName}
							width={48}
							height={48}
						/>
						<div className={"flex flex-col"}>
							<p
								className={"text-sm"}
							>{`${inviteData.inviter.firstName} ${inviteData.inviter.lastName}`}</p>
							<p className={"text-amber-400 text-xs"}>lvl 54</p>
						</div>
					</div>
					<div className={"flex justify-between border-t border-b p-2"}>
						<p>Foot Ball</p>
						<div className={"flex flex-col gap-2"}>
							<div className={"flex gap-1"}>
								<UsersRound />
								<p className={"text-sm"}>{`Size: ${inviteData.config.size}`}</p>
							</div>
							{inviteData.config.game_type === "football" && (
								<div className={"flex gap-1"}>
									<Timer />
									<p
										className={"text-sm"}
									>{`Time: ${inviteData.config.time} minutes`}</p>
								</div>
							)}
						</div>
					</div>
					<Button
						onClick={acceptInvite}
						className={"justify-center rounded-none font-semibold uppercase"}
					>
						Accept
					</Button>
				</div>
			</DialogBody>
		</Dialog>
	);
};
