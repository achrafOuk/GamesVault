import { Swords, TrendingUp, Trophy, XCircle } from "lucide-react";
import Image from "next/image";
import { SectionHeader } from "@/features/dashboard/components/atoms/section-header";
import { StatCard } from "@/features/dashboard/components/atoms/stat-card";
import { GAME_KEYS, pixelify } from "@/features/dashboard/constants";
import type { GameStats } from "@/features/game/types";

interface GameStatsPanelProps {
	game: "football" | "exploding-kittens";
	stats: GameStats | undefined;
}

/** Displays per-game statistics with stat cards for matches, wins, losses, and win rate */
export function GameStatsPanel({
	game,
	stats,
}: GameStatsPanelProps) {
	const game_meta = GAME_KEYS.find((g) => g.key === game)!;
	// const isActive = gameKey === "football";
	const matches = stats?.win || 0 + (stats?.loss || 0);
	const wins = stats?.win || 0;
	const losses = matches - wins;
	const wr = matches !== 0 ? `${(wins / matches) * 100}%` : "0%";

	return (
		<div className="flex flex-1 flex-col rounded-sm border border-white/10 bg-white/5 p-5">
			<SectionHeader icon={Trophy} title="Game Statistics" />
			<div className="mb-4 flex items-center gap-3">
				<div className="relative h-10 w-16 overflow-hidden rounded-sm">
					<Image
						src={game_meta.img}
						alt={game_meta.title}
						fill
						className="object-cover"
					/>
				</div>
				<p className={`${pixelify.className} font-semibold text-sm`}>
					{game_meta.title}
				</p>
			</div>
			<div className="flex grow flex-col gap-3">
				<div className="flex grow flex-col items-center justify-center gap-2 rounded-sm bg-white/10 p-5">
					<Swords className="h-6 w-6 text-amber-400" />
					<p className={`${pixelify.className} font-bold text-3xl text-white`}>
						{matches}
					</p>
					<p className="text-gray-400 text-xs">Matches Played</p>
				</div>
				<div className="grid grow grid-cols-3 gap-3">
					<StatCard
						icon={Trophy}
						value={wins}
						label="Wins"
						iconColor="text-green-400"
					/>
					<StatCard
						icon={XCircle}
						value={losses}
						label="Losses"
						className="bg-primary"
						iconColor="text-white"
						labelColor="text-white/60"
					/>
					<StatCard
						icon={TrendingUp}
						value={wr}
						label="Win Rate"
						iconColor="text-purple-400"
					/>
				</div>
			</div>
		</div>
	);
}
