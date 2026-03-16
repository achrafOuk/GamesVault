import { Swords } from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { Section } from "@/features/dashboard/components/atoms/section";
import { SectionHeader } from "@/features/dashboard/components/atoms/section-header";
import { pixelify } from "@/features/dashboard/constants";
import type { MatchDto } from "@/features/dashboard/types";

interface LastMatchesSectionProps {
	matches: MatchDto[] | undefined;
	myId: number;
}

export function LastMatchesSection({ matches, myId }: LastMatchesSectionProps) {
	const router = useRouter();

	return (
		<Section>
			<SectionHeader
				icon={Swords}
				title="Last Matches"
				extra={
					<button
						type="button"
						onClick={() => router.push("/game")}
						className="ml-auto text-xs text-gray-400 transition-colors hover:text-white"
					>
						View All
					</button>
				}
			/>
			{matches && matches.length > 0 ? (
				<div className="flex flex-col gap-2">
					{matches.map((match) => {
						const myStats = match.playerStats.find((p) => p.userId === myId);
						const won = match.winner === myStats?.team;
						const isDraw = match.winner === "draw";

						return (
							<div
								key={match.id}
								className={cn(
									"flex items-center justify-between rounded-sm border p-3",
									isDraw && "border-gray-500/30 bg-gray-500/5",
									!isDraw && won && "border-green-500/30 bg-green-500/5",
									!isDraw && !won && "border-red-500/30 bg-red-500/5",
								)}
							>
								<div className="flex items-center gap-3">
									<span
										className={cn(
											`${pixelify.className} text-xs font-bold uppercase`,
											isDraw && "text-gray-400",
											!isDraw && won && "text-green-400",
											!isDraw && !won && "text-red-400",
										)}
									>
										{isDraw ? "DRAW" : won ? "WIN" : "LOSS"}
									</span>
									<span className="text-sm text-gray-300">
										{match.blueScore} - {match.redScore}
									</span>
								</div>
								<div className="flex items-center gap-3 text-xs text-gray-500">
									{myStats && (
										<span>
											{myStats.goals}G / {myStats.assists}A
										</span>
									)}
									<span>
										{new Date(match.playedAt).toLocaleDateString()}
									</span>
								</div>
							</div>
						);
					})}
				</div>
			) : (
				<p className="text-sm text-gray-500">No matches played yet</p>
			)}
		</Section>
	);
}
