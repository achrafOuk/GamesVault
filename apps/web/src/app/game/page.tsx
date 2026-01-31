"use client";
import { Pixelify_Sans } from "next/font/google";
import { ViewTransition } from "react";
import GlobalLayout from "@/components/layouts/global-layout";
import Loader from "@/components/loader";
import { AddFriendDialog } from "@/features/game/components/molecules/add-friend-dialog";
import { FriendRequestsDialog } from "@/features/game/components/molecules/friend-requests-dialog";
import { InvitedDialog } from "@/features/game/components/molecules/invited-dialog";
import { GameDescription } from "@/features/game/components/organisms/game-description";
import { GameHeroSection } from "@/features/game/components/organisms/game-hero";
import { useMatchmaking } from "@/features/game/hooks/use-matchmaking";
import { usePresenceSync } from "@/features/game/hooks/use-presence-sync";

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
	const { isLoading, isError } = useMatchmaking();
	if (isLoading) {
		return <Loader />;
	}
	if (isError)
		return (
			<GlobalLayout>
				<div className="flex h-full w-full items-center justify-center">
					<p className="font-medium text-red-500">
						Failed to load matchmaking data. Please try again later.
					</p>
				</div>
			</GlobalLayout>
		);
	return (
		<GlobalLayout>
			<div className={"flex gap-2"}>
				<AddFriendDialog />
				<FriendRequestsDialog />
			</div>
			<InvitedDialog />
			{/* <ResumeDialog /> */}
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
