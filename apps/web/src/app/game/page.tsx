"use client";
import {Timer, UsersRound, X} from "lucide-react";
import {Pixelify_Sans} from "next/font/google";
import React, {ViewTransition} from "react";
import {Button} from "@/components/atoms/button";
import {Dialog, DialogBody} from "@/components/atoms/dialog";
import GlobalLayout from "@/components/layouts/global-layout";
import Loader from "@/components/loader";
import {AddFriendDialog} from "@/features/game/components/molecules/add-friend-dialog";
import {FriendRequestsDialog} from "@/features/game/components/molecules/friend-requests-dialog";
import {GameDescription} from "@/features/game/components/organisms/game-description";
import {GameHeroSection} from "@/features/game/components/organisms/game-hero";
import {useMatchmaking} from "@/features/game/hooks/use-matchmaking";
import {usePresenceSync} from "@/features/game/hooks/use-presence-sync";

interface InviteDialogProps {
	a?: string;
}

const InviteDialog: React.FC<InviteDialogProps> = () => {
	const {
		inviteData,
		acceptInvite,
		declineInvite,
		isInviteDialogOpen,
		setIsInviteDialogOpen,
	} = useMatchmaking();
	if (!inviteData) return;
	return (
		<Dialog open={isInviteDialogOpen} onOpenChange={setIsInviteDialogOpen}>
			<DialogBody>
				<div className={"flex flex-col gap-4 p-2"}>
					<div className={"flex justify-between"}>
						<h3 className={"font-semibold"}>Invited to game</h3>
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
						<div className={"h-10 w-10 bg-white/20"} />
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

const pixelify = Pixelify_Sans({
	weight: ["400", "500"],
	subsets: ["latin"],
	variable: "--pixelify-sans",
	preload: false,
});
export default function Game() {
	// Sync friend presence status via socket
	usePresenceSync();
	// Manage matchmaking state and team data
	const { isLoading, resumeGame, setResumeGame, leaveTeam, continueWithTeam } =
		useMatchmaking();
	if (isLoading) {
		return <Loader />;
	}
	return (
		<GlobalLayout>
			<div className={"flex gap-2"}>
				<AddFriendDialog />
				<FriendRequestsDialog />
			</div>
			<InviteDialog />
			<Dialog open={resumeGame} onOpenChange={setResumeGame}>
				<DialogBody>
					<div className={"flex flex-col p-4"}>
						<h3>You are already in a team</h3>
						<p>Would you like to resume your previous game?</p>
						<div className={"mt-4 flex gap-2"}>
							<Button
								onClick={() => {
									leaveTeam();
									setResumeGame(false);
								}}
								variant={"secondary"}
							>
								Leave
							</Button>
							<Button onClick={continueWithTeam}>Continue</Button>
						</div>
					</div>
				</DialogBody>
			</Dialog>
			<ViewTransition>
				<div
					className={`flex ${pixelify.className} h-full w-full flex-col gap-2`}
				>
					<div>
						<p className={"font-medium text-xl"}>Available Games</p>
					</div>
					<GameHeroSection />
					<GameDescription />
				</div>
			</ViewTransition>
		</GlobalLayout>
	);
}
