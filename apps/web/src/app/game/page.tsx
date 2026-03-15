"use client";
import { Pixelify_Sans } from "next/font/google";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import GlobalLayout from "@/components/layouts/global-layout";
import Loader from "@/components/loader";
import { InvitedDialog } from "@/features/game/components/molecules/invited-dialog";
import { ResumeDialog } from "@/features/game/components/molecules/resume-dialog";
import { GameDescription } from "@/features/game/components/organisms/game-description";
import { GameHeroSection } from "@/features/game/components/organisms/game-hero";
import { GamePageSidebar } from "@/features/game/components/organisms/game-page-sidebar";
import { useGamePageData } from "@/features/game/hooks/use-game-page-data";
import { MatchmakingProvider } from "@/features/game/providers/matchmaking-provider";

export const pixelify = Pixelify_Sans({
	weight: ["400", "500"],
	subsets: ["latin"],
	variable: "--pixelify-sans",
	preload: false,
});

const GameContent = () => {
	const router = useRouter();
	const { me, gameStats, isLoading, isError } = useGamePageData();

	useEffect(() => {
		if (!isLoading && (isError || !me)) {
			router.replace("/");
		}
	}, [isLoading, isError, me, router]);

	if (isLoading || isError || !me) {
		return <Loader />;
	}
	return (
		<GlobalLayout>
			<InvitedDialog />
			<ResumeDialog />
			<div
				className={`flex ${pixelify.className} h-full w-full flex-col gap-2`}
			>
				<div>
					<p className={"font-medium text-xl"}>Available Games</p>
				</div>
				<div className="flex h-full w-full gap-2">
					<div className="flex grow flex-col gap-2">
						<GameHeroSection gameStats={gameStats} />
						<GameDescription />
					</div>
					<GamePageSidebar me={me} gameStats={gameStats} />
				</div>
			</div>
		</GlobalLayout>
	);
};

export default function Game() {
	return (
		<MatchmakingProvider>
			<GameContent />
		</MatchmakingProvider>
	);
}
