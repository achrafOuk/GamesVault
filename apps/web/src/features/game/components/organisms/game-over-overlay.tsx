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
	const mvp_result = results.players_stats.find(
		(stat) => stat.id === results.mvp,
	)!;
	return (
		<div
			className={`absolute ${pressStart2P.className} top-0 right-0 flex h-full w-full flex-col items-center justify-center gap-4 bg-gray-800/90 text-white`}
		>
			<h2 className="font-semibold text-2xl">Team A Won !</h2>
			<div
				className={
					"mt-5 flex items-center gap-5 font-semibold text-3xl max-lg:text-xs"
				}
			>
				<div className="flex flex-col gap-2 text-blue-400">
					<p className="text-xs">Blue Team</p>
					<div className="border-2 border-blue-400 p-6">
						<p>{results.result.blue}</p>
					</div>
				</div>
				<p>:</p>
				<div className="flex flex-col gap-2 text-red-500">
					<p className="text-xs">Red Team</p>
					<div className="border-2 border-red-500 p-6">
						<p>{results.result.red}</p>
					</div>
				</div>
			</div>
			<div className="flex w-[60%] gap-2 border-4 border-amber-400 border-dashed bg-amber-400/10 p-2 text-amber-400">
				<div className="flex h-10 w-10 bg-amber-400">
					<Crown className="m-auto text-black" />
				</div>
				<div className="flex flex-col justify-between gap-2 text-white text-xs">
					<p className="text-[6px] text-amber-400 uppercase">Match MVP</p>
					<p>
						{
							results.players.find((player) => player.id === results.mvp)
								?.nickname
						}
					</p>
				</div>
				<div className="ml-auto flex h-full flex-col justify-between text-[8px]">
					<p className="ml-auto text-gray-200 uppercase">Stats</p>
					<ul className="flex gap-4 text-amber-400">
						<li>{`G ${mvp_result.goals}`}</li>
						<li>{`A ${mvp_result.assists}`}</li>
					</ul>
				</div>
			</div>
			{results.players
				?.filter((player) => player.id !== results.mvp)
				.map((player, index) => (
					<div
						key={player.id}
						className="flex w-[60%] gap-2 border-2 border-gray-400 border-dashed bg-amber-400/10 p-2 text-gray-200"
					>
						<div className="flex w-full items-center gap-2 text-[8px]">
							<div className="flex h-6 w-6 bg-red-500/80">
								<p className="m-auto">{index + 1}</p>
							</div>
							<p>{player.nickname}</p>
							<p className="ml-auto">
								G{" "}
								{results.players_stats.find((stat) => stat.id === player.id)
									?.goals || 0}
							</p>
							<p>
								A{" "}
								{results.players_stats.find((stat) => stat.id === player.id)
									?.assists || 0}
							</p>
						</div>
					</div>
				))}
			<div>
				<Link href={"/game"}>
					<Button
						variant="glow"
						className={
							"group rounded-none border-2 bg-amber-400 text-gray-700 uppercase shadow-amber-300/50 hover:bg-amber-500 focus:ring-4 focus:ring-amber-300"
						}
					>
						<RotateCcw className="group-hover:-rotate-180 transition duration-500" />
						Restart
					</Button>
				</Link>
			</div>
		</div>
	);
};
