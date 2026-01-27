"use client";
import {useQuery} from "@tanstack/react-query";
import {Pixelify_Sans} from "next/font/google";
import React, {useEffect, ViewTransition} from "react";
import {Button} from "@/components/atoms/button";
import {Dialog, DialogBody} from "@/components/atoms/dialog";
import GlobalLayout from "@/components/layouts/global-layout";
import Loader from "@/components/loader";
import {AddFriendDialog} from "@/features/game/components/molecules/add-friend-dialog";
import {FriendRequestsDialog} from "@/features/game/components/molecules/friend-requests-dialog";
import {GameDescription} from "@/features/game/components/organisms/game-description";
import {GameHeroSection} from "@/features/game/components/organisms/game-hero";
import {useSocket} from "@/features/game/hooks/use-socket";
import {useMatchmakeStore} from "@/features/game/stores/use-matchmake";
import {$api} from "@/utils/api";

const pixelify = Pixelify_Sans({
	weight: ["400", "500"],
	subsets: ["latin"],
	variable: "--pixelify-sans",
	preload: false,
});

export default function Game() {
	const team = useQuery($api.queryOptions("get", "/match-making/team"));
	const { setTeamId, resumeGame, setResumeGame } = useMatchmakeStore();
	const leaveTeamMutation = $api.useMutation(
		"post",
		"/match-making/leave/{teamId}",
	);

	useSocket(
		"matchmaking",
		"matchmaking:invite",
		({ message }: { message: string }) => {
			alert(message);
		},
	);

	const leaveTeam = () => {
		if (!team.data) return;
		leaveTeamMutation.mutate({
			params: {
				path: {
					teamId: team.data.id,
				},
			},
		});
	};

	useEffect(() => {
		if (team.data) {
			setResumeGame(true);
			setTeamId(team.data.id);
		}
	}, [team.data, setResumeGame, setTeamId]);

	if (team.isLoading) {
		return <Loader />;
	}
	return (
		<GlobalLayout>
			<div className={"flex gap-2"}>
				<AddFriendDialog />
				<FriendRequestsDialog />
			</div>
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
							<Button
								onClick={() => {
									setResumeGame(false);
								}}
							>
								Continue
							</Button>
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
