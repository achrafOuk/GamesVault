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
	const mvp_result = results.playerStats.find(
		(stat) => stat.userId === results.mvpUserId,
	)!;
	return (
		<div
			className={`absolute ${pressStart2P.className} top-0 right-0 flex h-full w-full flex-col items-center justify-center gap-4 bg-gray-800/90 text-white`}
		>
			<h2 className="font-semibold text-sm sm:text-lg md:text-xl lg:text-2xl">
				Team A Won !
			</h2>
			<div
				className={
					"mt-5 flex items-center gap-2 font-semibold text-sm sm:gap-3 sm:text-xl md:gap-5 md:text-2xl lg:text-3xl"
				}
			>
				<div className="flex flex-col gap-2 text-blue-400">
					<p className="text-[6px] sm:text-[8px] md:text-xs">Blue Team</p>
					<div className="border-2 border-blue-400 p-1 sm:p-3 md:p-4 lg:p-6">
						<p>{results.blueScore}</p>
					</div>
				</div>
				<p>:</p>
				<div className="flex flex-col gap-2 text-red-500">
					<p className="text-[6px] sm:text-[8px] md:text-xs">Red Team</p>
					<div className="border-2 border-red-500 p-1 sm:p-3 md:p-4 lg:p-6">
						<p>{results.redScore}</p>
					</div>
				</div>
			</div>
			<div className="flex w-[95%] gap-1 border-2 border-amber-400 border-dashed bg-amber-400/10 p-1.5 text-amber-400 sm:w-[85%] sm:gap-2 sm:p-2 md:w-[70%] md:border-3 lg:w-[60%] lg:border-4">
				<div className="flex h-6 w-6 bg-amber-400 sm:h-8 sm:w-8 md:h-10 md:w-10">
					<Crown className="m-auto h-3 w-3 text-black sm:h-4 sm:w-4 md:h-5 md:w-5" />
				</div>
				<div className="flex flex-col justify-between gap-1 text-[8px] text-white sm:gap-2 sm:text-[10px] md:text-xs">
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
				<div className="ml-auto flex h-full flex-col justify-between text-[6px] sm:text-[8px] md:text-[10px]">
					<p className="ml-auto text-[5px] text-gray-200 uppercase sm:text-[7px] md:text-[8px]">
						Stats
					</p>
					<ul className="flex gap-4 text-amber-400">
						<li>{`G ${mvp_result.goals}`}</li>
						<li>{`A ${mvp_result.assists}`}</li>
					</ul>
				</div>
			</div>
			{results.playerStats
				?.filter((stat) => stat.userId !== results.mvpUserId)
				.map((stat, index) => (
					<div
						key={stat.userId}
						className="flex w-[95%] gap-1 border-2 border-gray-400 border-dashed bg-amber-400/10 p-1.5 text-gray-200 sm:w-[85%] sm:gap-2 sm:p-2 md:w-[70%] lg:w-[60%]"
					>
						<div className="flex w-full items-center gap-1 text-[6px] sm:gap-2 sm:text-[8px] md:text-[10px]">
							<div className="flex h-4 w-4 bg-red-500/80 sm:h-5 sm:w-5 md:h-6 md:w-6">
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
							"group rounded-none border-2 bg-amber-400 px-2 py-1.5 text-[10px] text-gray-700 uppercase shadow-amber-300/50 hover:bg-amber-500 focus:ring-4 focus:ring-amber-300 sm:px-3 sm:py-2 sm:text-xs md:px-4 md:text-sm lg:text-base"
						}
					>
						<RotateCcw className="group-hover:-rotate-180 h-2.5 w-2.5 transition duration-500 sm:h-3 sm:w-3 md:h-4 md:w-4" />
						Restart
					</Button>
				</Link>
			</div>
		</div>
	);
};
