import { Crown, RotateCcw } from "lucide-react";
import { Press_Start_2P } from "next/font/google";
import Link from "next/link";
import { Button } from "@/components/atoms/button";
import type { MatchResults } from "../../types";

export const pressStart2P = Press_Start_2P({
	subsets: ["latin"],
	weight: "400",
});

interface GameOverOverlayProps {
	results: MatchResults;
}

export const GameOverOverlay: React.FC<GameOverOverlayProps> = ({
	results,
}) => {
	const mvpResult = results.playerStats.find(
		(stat) => stat.userId === results.mvpUserId,
	);
	return (
		<div
			className={`absolute ${pressStart2P.className} top-0 right-0 flex h-full w-full flex-col items-center justify-center gap-2 bg-gray-800/90 px-2 py-3 text-white sm:gap-4 sm:px-4 sm:py-4`}
		>
			<h2 className="font-semibold text-[10px] sm:text-lg md:text-xl lg:text-2xl">
				{results.winner === "draw"
					? "Match Drawn !"
					: results.winner === "blue"
						? "Blue Team Won !"
						: "Red Team Won !"}
			</h2>
			<div
				className={
					"mt-2 flex items-center gap-1 font-semibold text-[10px] sm:mt-5 sm:gap-3 sm:text-xl md:gap-5 md:text-2xl lg:text-3xl"
				}
			>
				<div className="flex flex-col gap-1 text-blue-400 sm:gap-2">
					<p className="text-[6px] sm:text-[8px] md:text-xs">Blue Team</p>
					<div className="border border-blue-400 p-1 sm:border-2 sm:p-3 md:p-4 lg:p-6">
						<p>{results.blueScore}</p>
					</div>
				</div>
				<p>:</p>
				<div className="flex flex-col gap-1 text-red-500 sm:gap-2">
					<p className="text-[6px] sm:text-[8px] md:text-xs">Red Team</p>
					<div className="border border-red-500 p-1 sm:border-2 sm:p-3 md:p-4 lg:p-6">
						<p>{results.redScore}</p>
					</div>
				</div>
			</div>
			{results.mvpUserId && (
				<div className="flex w-[98%] gap-1 border border-amber-400 border-dashed bg-amber-400/10 p-1 text-amber-400 sm:w-[85%] sm:gap-2 sm:border-2 sm:p-2 md:w-[70%] md:border-3 lg:w-[60%] lg:border-4">
					<div className="flex h-5 w-5 bg-amber-400 sm:h-8 sm:w-8 md:h-10 md:w-10">
						<Crown className="m-auto h-3 w-3 text-black sm:h-4 sm:w-4 md:h-5 md:w-5" />
					</div>
					<div className="flex flex-col justify-between gap-0.5 text-[7px] text-white sm:gap-2 sm:text-[10px] md:text-xs">
						<p className="text-[5px] text-amber-400 uppercase sm:text-[6px] md:text-[8px]">
							Match MVP
						</p>
						<p>
							{
								results.playerStats.find(
									(stat) => stat.userId === results.mvpUserId,
								)?.nickname
							}
						</p>
					</div>
					<div className="ml-auto flex h-full flex-col justify-between text-[5px] sm:text-[8px] md:text-[10px]">
						<p className="ml-auto text-[5px] text-gray-200 uppercase sm:text-[7px] md:text-[8px]">
							Stats
						</p>
						<ul className="flex gap-2 text-amber-400 sm:gap-4">
							<li>{`G ${mvpResult?.goals ?? 0}`}</li>
							<li>{`A ${mvpResult?.assists ?? 0}`}</li>
						</ul>
					</div>
				</div>
			)}
			{results.playerStats
				?.filter((stat) => stat.userId !== results.mvpUserId)
				.map((stat, index) => (
					<div
						key={stat.userId}
						className="flex w-[98%] gap-1 border border-gray-400 border-dashed bg-amber-400/10 p-1 text-gray-200 sm:w-[85%] sm:gap-2 sm:border-2 sm:p-2 md:w-[70%] lg:w-[60%]"
					>
						<div className="flex w-full items-center gap-1 text-[5px] sm:gap-2 sm:text-[8px] md:text-[10px]">
							<div className="flex h-3.5 w-3.5 bg-red-500/80 sm:h-5 sm:w-5 md:h-6 md:w-6">
								<p className="m-auto">{index + 1}</p>
							</div>
							<p>{stat.nickname}</p>
							<p className="ml-auto">G {stat.goals}</p>
							<p>A {stat.assists}</p>
						</div>
					</div>
				))}
			<div>
				<Link href="/game">
					<Button
						variant="glow"
						className={
							"group rounded-none border bg-amber-400 px-1.5 py-1 text-[8px] text-gray-700 uppercase shadow-amber-300/50 hover:bg-amber-500 focus:ring-4 focus:ring-amber-300 sm:border-2 sm:px-3 sm:py-2 sm:text-xs md:px-4 md:text-sm lg:text-base"
						}
					>
						<RotateCcw className="group-hover:-rotate-180 h-2 w-2 transition duration-500 sm:h-3 sm:w-3 md:h-4 md:w-4" />
						Restart
					</Button>
				</Link>
			</div>
		</div>
	);
};
