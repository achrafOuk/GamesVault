import { CirclePercent, Gamepad2, Goal, Timer, Trophy } from "lucide-react";
import Image from "next/image";
import type React from "react";
import { startTransition } from "react";
import { Button } from "@/components/atoms/button";
import { Dialog, DialogBody } from "@/components/atoms/dialog";
import Loader from "@/components/loader";
import { tomorrowSans } from "@/components/organism/header";
import { ChevronPx } from "@/features/game/components/atoms/chevron-px";
import { GameOptionsSection } from "@/features/game/components/organisms/game-options"; // TODO: if players is 4 cannot decrease size less than 4
import { GAMES_METADATA } from "@/features/game/constants";
import { useMatchmakeStore } from "@/features/game/stores/use-matchmake";
import { useGameOptions } from "../../hooks/use-game-options";
import type { FootballGameStats, KittensGameStats } from "../../types";

interface GameHeroSectionProps {
	gameStats: FootballGameStats | KittensGameStats | null;
}

export const GameHeroSection: React.FC<GameHeroSectionProps> = ({
	gameStats,
}) => {
	const { game, setGame, isTeamDialogOpen, setIsTeamDialogOpen } =
		useMatchmakeStore();
	const { createTeam } = useGameOptions(game);

	const toggleGame = () =>
		startTransition(() => {
			setGame(game === "football" ? "exploding-kittens" : "football");
		});

	if (!gameStats) {
		return <Loader />;
	}

	return (
		<div
			className={
				"relative flex min-h-100 grow cursor-pointer items-center justify-between"
			}
		>
			<Image
				className={"absolute top-0 h-full w-full filter"}
				alt={""}
				quality={100}
				sizes="(max-width: 768px) 100vw, 50vw"
				fill={true}
				src={GAMES_METADATA[game].img}
				style={{ objectFit: "cover" }}
			/>
			{game === "exploding-kittens" && (
				<ChevronPx
					onClick={toggleGame}
					side={"left"}
					className={"absolute left-0 z-10 p-2 pr-0 backdrop-blur-sm"}
				/>
			)}
			{game === "football" && (
				<ChevronPx
					onClick={toggleGame}
					side={"right"}
					className={"absolute right-0 z-10 p-2 pr-0 backdrop-blur-sm"}
				/>
			)}
			<div
				className={`absolute gap-8 text-nowrap backdrop-blur-lg backdrop-brightness-150 ${tomorrowSans.className} bottom-0 flex w-full flex-wrap items-end bg-black/60 p-4`}
			>
				<div
					className={
						"flex w-full items-start gap-2 text-base uppercase md:text-2xl"
					}
				>
					<Timer />
					<div>
						<p>Play Time</p>
						<p className={"font-light text-gray-400 text-xs md:text-sm"}>
							{gameStats.played} MATCHES PLAYED
						</p>
					</div>
				</div>
				<div
					className={
						"flex items-center gap-2 text-xs text-yellow-400 md:text-sm"
					}
				>
					<Trophy size={18} />
					<p>{gameStats.win} MATCHES WON</p>
				</div>
				<div
					className={"flex items-center gap-2 text-red-400 text-xs md:text-sm"}
				>
					<CirclePercent size={18} />
					<p>
						{gameStats.played > 0
							? Math.round((gameStats.win / gameStats.played) * 100)
							: 0}
						% W/R
					</p>
				</div>
				{gameStats.game_type === "football" && (
					<div
						className={
							"flex items-center gap-2 text-green-500 text-xs md:text-sm"
						}
					>
						<Goal size={18} />
						<p>{`${gameStats.goals} Goals`}</p>
					</div>
				)}
				{gameStats.game_type === "football" && (
					<div
						className={
							"flex items-center gap-2 text-blue-400 text-xs md:text-sm"
						}
					>
						<Goal size={18} />
						<p>{`${gameStats.assists} Assists`}</p>
					</div>
				)}
				<Button
					onClick={createTeam}
					variant={"primary"}
					className={"ml-auto flex items-center justify-center max-sm:w-full"}
				>
					<Gamepad2 /> Play Now
				</Button>
				<Dialog
					open={isTeamDialogOpen}
					onOpenChange={setIsTeamDialogOpen}
					canDismiss={false}
				>
					<DialogBody>
						<GameOptionsSection />
					</DialogBody>
				</Dialog>
			</div>
		</div>
	);
};
