import { Crown } from "lucide-react";
import { ResultIcon } from "@/features/dashboard/components/atoms/result-icon";
import { pixelify } from "@/features/dashboard/constants";
import { cn } from "@/lib/utils";
import type { components } from "@/types/api";
import { dateDifference } from "@/utils/date-difference";
import { getOrdinal } from "@/utils/number-helpers";

type UserExplodingKittensGameHistoryRowDto =
	components["schemas"]["UserExplodingKittensGameHistoryRowDto"];

interface EkMatchRowsProps {
	matches: UserExplodingKittensGameHistoryRowDto[] | undefined;
	myId: number;
}

export function EkMatchRows({ matches, myId }: EkMatchRowsProps) {
	if (!matches || matches.length === 0) {
		return (
			<div className="px-5 py-8 text-center text-white/60">No matches yet</div>
		);
	}

	return (
		<>
			{matches.map((match) => {
				const won = match.isWinner;
				const accentColor = won ? "border-l-emerald-400" : "border-l-red-400";

				// Convert game_results to player list with ranks
				const players = match.game_results.map((result, idx) => ({
					userId: result.userId,
					nickname: result.nickname,
					rank: idx + 1,
				}));

				const sorted = [...players].sort((a, b) => a.rank - b.rank);

				// Find user's rank
				const userRank = players.findIndex((p) => p.userId === myId) + 1;

				return (
					<div
						key={match.id}
						className={cn(
							"flex cursor-pointer items-center gap-4 rounded-lg border-l-4 bg-purple-900/30 px-4 py-3 transition-all duration-200 hover:scale-[1.01] hover:bg-purple-900/50 hover:shadow-lg hover:shadow-purple-500/10 hover:brightness-110",
							accentColor,
						)}
					>
						{/* Result icon + label */}
						<div className="flex w-20 items-center gap-2">
							<ResultIcon won={won} isDraw={false} />
							<span
								className={cn(
									`${pixelify.className} font-bold text-sm uppercase`,
									won ? "text-emerald-400" : "text-red-400",
								)}
							>
								{won ? "Win" : "Loss"}
							</span>
						</div>

						{/* Match – all players ranked */}
						<div className="flex min-w-0 flex-1 items-center justify-center">
							<div className="flex flex-col gap-0.5">
								{sorted.map((p) => (
									<div key={p.userId} className="flex items-center gap-1.5">
										{p.rank === 1 ? (
											<Crown
												className="h-4 w-4 shrink-0 text-amber-400"
												style={{
													filter: "drop-shadow(0 0 4px rgba(251,191,36,0.7))",
												}}
											/>
										) : (
											<span
												className={`${pixelify.className} w-4 text-center text-white/40 text-xs`}
											>
												{p.rank}
											</span>
										)}
										<span
											className={cn(
												`${pixelify.className} truncate text-sm`,
												p.userId === myId
													? "font-bold text-white"
													: "text-white/80",
												p.rank === 1 && p.userId !== myId && "text-amber-300",
												p.rank === 1 &&
													p.userId === myId &&
													"font-bold text-amber-400",
											)}
										>
											{p.userId === myId ? "You" : p.nickname}
										</span>
									</div>
								))}
							</div>
						</div>

						{/* Score – user's placement */}
						<div
							className={cn(
								`${pixelify.className} w-20 text-center font-bold text-base`,
								won ? "text-emerald-400" : "text-red-400",
							)}
						>
							<span>{getOrdinal(userRank)}</span>
							<span className="block text-white/60 text-xs">You</span>
						</div>

						{/* Date */}
						<span className="w-16 text-right text-sm text-white/70">
							{dateDifference(match.match_date)}
						</span>
					</div>
				);
			})}
		</>
	);
}
