import { Swords, TrendingUp, Trophy, XCircle } from "lucide-react";
import Image from "next/image";
import { SectionHeader } from "@/features/dashboard/components/atoms/section-header";
import { StatCard } from "@/features/dashboard/components/atoms/stat-card";
import { GAME_KEYS, pixelify } from "@/features/dashboard/constants";

interface GameStatsPanelProps {
	gameKey: string;
	stats: { win: number; loss: number; played: number };
	winRate: number;
}

/** Displays per-game statistics with stat cards for matches, wins, losses, and win rate */
export function GameStatsPanel({
	gameKey,
	stats,
	winRate,
}: GameStatsPanelProps) {
	const game = GAME_KEYS.find((g) => g.key === gameKey) || GAME_KEYS[0];

	return (
		<div className="flex flex-1 flex-col rounded-xl border border-purple-400/15 bg-purple-950/40 p-5">
			<SectionHeader icon={Trophy} title="Game Statistics" />
			<div className="mb-4 flex items-center gap-3">
				<div className="relative h-10 w-16 overflow-hidden rounded-sm">
					<Image
						src={game.img}
						alt={game.title}
						fill
						className="object-cover"
					/>
				</div>
				<p className={`${pixelify.className} font-semibold text-sm`}>
					{game.title}
				</p>
			</div>
			<div className="flex grow flex-col gap-3">
				<div className="flex grow cursor-pointer flex-col items-center justify-center gap-2 rounded-lg bg-purple-900/30 p-5 transition-all duration-200 hover:scale-[1.02] hover:brightness-125">
					<Swords className="h-6 w-6 text-amber-400" />
					<p className={"font-bold text-3xl text-white"}>{stats.played}</p>
					<p className="text-gray-400 text-xs">Matches Played</p>
				</div>
				<div className="grid grow grid-cols-3 gap-3">
					<StatCard
						icon={Trophy}
						value={stats.win}
						label="Wins"
						iconColor="text-green-400"
					/>
					<StatCard
						icon={XCircle}
						value={stats.loss}
						label="Losses"
						className="bg-red-500/80"
						iconColor="text-white"
						labelColor="text-white/60"
					/>
					<StatCard
						icon={TrendingUp}
						value={`${winRate}%`}
						label="Win Rate"
						iconColor="text-purple-400"
					/>
				</div>
			</div>
		</div>
	);
}
