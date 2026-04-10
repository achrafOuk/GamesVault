import { Trophy } from "lucide-react";
import Loader from "@/components/loader";
import { pixelify } from "../../constants";
import type { LeaderBoardEntry, PaginationMeta } from "../../types";
import { LeaderboardEntry } from "../atoms/leaderboard-entry";

interface LeaderboardProps {
	data: { data: LeaderBoardEntry[]; meta: PaginationMeta } | undefined;
	isLoading: boolean;
	game: "football" | "exploding-kittens";
	onChangeGame: (game: "football" | "exploding-kittens") => void;
}

export const Leaderboard: React.FC<LeaderboardProps> = ({
	data,
	isLoading,
	game,
	onChangeGame,
}) => {
	return (
		<div
			className={
				"flex flex-col gap-6 rounded-sm border border-white/10 bg-white/5 p-4"
			}
		>
			<div
				className={`flex items-center gap-2 uppercase ${pixelify.className}`}
			>
				<Trophy className="h-5 w-5 text-yellow-400" />
				<h2 className="font-bold text-xl">Leaderboard</h2>
				<div className="ml-auto">
					<select
						className="dark cursor-pointer rounded-sm border bg-secondary p-2 text-sm text-white outline-none"
						value={game}
						onChange={(e) =>
							onChangeGame(e.target.value as "football" | "exploding-kittens")
						}
					>
						<option
							className="bg-black checked:bg-black active:bg-black"
							value="football"
						>
							FIFA13
						</option>
						<option
							className="bg-black checked:bg-black active:bg-black"
							value="exploding-kittens"
						>
							Exploading Kittens
						</option>
					</select>
				</div>
			</div>
			<div className="flex flex-col gap-2">
				{/* Placeholder for leaderboard entries */}
				{isLoading && <Loader />}
				{data?.data.map((entry) => (
					<LeaderboardEntry key={entry.position} data={entry} />
				))}
			</div>
		</div>
	);
};
