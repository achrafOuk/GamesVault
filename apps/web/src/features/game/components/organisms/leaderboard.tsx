import { Trophy } from "lucide-react";
import type { RefObject } from "react";
import { pixelify } from "@/components/organism/header";
import type { GameTypeQuery } from "../../constants";
import { useLeaderboardData } from "../../hooks/use-leaderboard-data";
import { LeaderboardEntryComponent } from "../molecules/leaderboard-entry";

interface LeaderboardProps {
	game: GameTypeQuery;
}

export const Leaderboard: React.FC<LeaderboardProps> = ({ game }) => {
	const { leaderboardEntries, isLoading, observerRef } = useLeaderboardData({
		game: game as GameTypeQuery,
	});

	return (
		<div
			className={
				"flex w-full flex-col gap-6 rounded-md border border-amber-400/20 bg-amber-400/10 p-4"
			}
		>
			<div
				className={`flex items-center gap-2 uppercase ${pixelify.className}`}
			>
				<Trophy className="h-5 w-5 text-yellow-400" />
				<h2 className="font-bold text-xl">Leaderboard</h2>
			</div>
			<div className="scrollbar flex max-h-50 flex-col gap-2 overflow-y-scroll">
				{/* Placeholder for leaderboard entries */}
				{isLoading ? (
					<div className="text-center text-gray-400">Loading...</div>
				) : (
					leaderboardEntries.map((entry) => (
						<LeaderboardEntryComponent key={entry.position} data={entry} />
					))
				)}
				<div ref={observerRef as RefObject<HTMLDivElement>} />
			</div>
		</div>
	);
};
