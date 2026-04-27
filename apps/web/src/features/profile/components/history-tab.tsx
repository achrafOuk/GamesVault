import type { LucideIcon } from "lucide-react";
import { Star, Swords, TrendingUp, Trophy, XCircle } from "lucide-react";
import { IntersectionLoader } from "@/components/atoms/intersection-loader";
import type { GameTypeQuery } from "@/features/game/constants";
import { useHistory } from "../hooks/use-history";
import { HistoryTabSkeleton } from "./history-tab-skeleton";
import type { components } from "@/types/api";
import type { ProfileGameStats } from "@/features/game/types";

export const StatCard = ({
	icon: Icon,
	label,
	value,
	iconColor,
}: {
	icon: LucideIcon;
	label: string;
	value: string | number;
	iconColor?: string;
}) => (
	<div className="flex flex-col items-center justify-center gap-2 rounded-sm border bg-background/50 p-4 transition-all hover:bg-background">
		<Icon className={`h-5 w-5 ${iconColor || "text-muted-foreground"}`} />
		<p className="font-bold text-white text-xl">{value}</p>
		<p className="text-muted-foreground text-xs uppercase">{label}</p>
	</div>
);

interface HistoryTabProps {
	game: GameTypeQuery;
	userId: number;
}

type UserFootballGameHistoryRowDto =
	components["schemas"]["UserFootballGameHistoryRowDto"];
type UserExplodingKittensGameHistoryRowDto =
	components["schemas"]["UserExplodingKittensGameHistoryRowDto"];

const FootballMatchHistory = (match: UserFootballGameHistoryRowDto) => {
	return (
		<div className="grid grid-cols-4 items-center border-white/5 border-b p-3 text-sm transition-colors hover:bg-white/5">
			<div className="text-muted-foreground">
				{new Date(match.match_date).toLocaleDateString()}
			</div>
			<div>
				<span
					className={`inline-flex rounded-sm px-2 py-0.5 font-bold text-[10px] ${
						match.result === "winner"
							? "bg-green-500/20 text-green-400"
							: match.result === "draw"
								? "bg-purple-500/20 text-purple-400"
								: "bg-red-500/20 text-red-400"
					}`}
				>
					{match.result}
				</span>
			</div>
			<div className="font-mono">
				{`${match.blueScore} - ${match.redScore}`}
			</div>
			<div className="text-right text-muted-foreground text-xs uppercase">
				{match.game_type}
			</div>
		</div>
	);
};

const ExplodingKittensMatchHistory = (
	match: UserExplodingKittensGameHistoryRowDto,
) => {
	return (
		<div className="grid grid-cols-4 items-center border-white/5 border-b p-3 text-sm transition-colors hover:bg-white/5">
			<div className="text-muted-foreground">
				{new Date(match.match_date).toLocaleDateString()}
			</div>
			<div>
				<span
					className={`inline-flex rounded-sm px-2 py-0.5 font-bold text-[10px] ${
						match.isWinner
							? "bg-green-500/20 text-green-400"
							: "bg-red-500/20 text-red-400"
					}`}
				>
					{match.isWinner ? "VICTORY" : "DEFEAT"}
				</span>
			</div>
			<div className="font-mono">
				{` ${match.score + 1} / ${match.players_count}`}
			</div>

			<div className="text-right text-muted-foreground text-xs uppercase">
				{match.game_type}
			</div>
		</div>
	);
};

const MatchesHistory = ({
	matches,
}: {
	matches: (
		| UserFootballGameHistoryRowDto
		| UserExplodingKittensGameHistoryRowDto
	)[];
}) => {
	return matches.map(
		(
			match:
				| UserFootballGameHistoryRowDto
				| UserExplodingKittensGameHistoryRowDto,
		) => {
			if (match.game_type === "football") {
				return <FootballMatchHistory key={match.id} {...match} />;
			} else if (match.game_type === "exploding-kittens") {
				return <ExplodingKittensMatchHistory key={match.id} {...match} />;
			}
			return null;
		},
	);
};

const GameStats = ({ stats }: { stats: ProfileGameStats }) => {
	const played = stats.played || 0;
	const wins = stats.win || 0;
	const losses = stats.loss || 0;
	const winRate = played > 0 ? Math.round((wins / played) * 100) : 0;

	if (stats.game_type === "football") {
		const mvps = stats.mvp;
		return (
			<div className="grid grid-cols-2 gap-4 md:grid-cols-4">
				<StatCard
					icon={TrendingUp}
					label="Win Rate"
					value={`${winRate}%`}
					iconColor="text-blue-400"
				/>
				<StatCard
					icon={Trophy}
					label="Wins"
					value={wins}
					iconColor="text-green-500"
				/>
				<StatCard
					icon={XCircle}
					label="Losses"
					value={losses}
					iconColor="text-red-500"
				/>
				<StatCard
					icon={Star}
					label="MVPs"
					value={mvps}
					iconColor="text-amber-400"
				/>
			</div>
		);
	}
	return (
		<div className="grid grid-cols-2 gap-3 md:grid-cols-3">
			<StatCard
				icon={TrendingUp}
				label="Win Rate"
				value={`${winRate}%`}
				iconColor="text-blue-400"
			/>
			<StatCard
				icon={Trophy}
				label="Wins"
				value={wins}
				iconColor="text-green-500"
			/>
			<StatCard
				icon={XCircle}
				label="Losses"
				value={losses}
				iconColor="text-red-500"
			/>
		</div>
	);
};

export const HistoryTab: React.FC<HistoryTabProps> = ({ game, userId }) => {
	const {
		history,
		historyLoading,
		gameStats,
		gameStatsLoading,
		fetchNextPage,
		hasNextPage,
	} = useHistory({
		game,
		userId: userId,
	});

	if (historyLoading || gameStatsLoading) {
		return <HistoryTabSkeleton />;
	}

	const stats = gameStats;
	const matches = history?.pages.flatMap((page) => page.data) || [];

	return (
		<div className="flex flex-col gap-6 pt-4">
			<h3 className="flex items-center gap-2 font-bold uppercase">
				<Swords className="h-5 w-5" /> Game Statistics
			</h3>

			{stats && <GameStats stats={stats} />}
			<h3 className="mt-2 flex items-center gap-2 font-bold uppercase">
				Match History
			</h3>

			{/* Match History Table */}
			<div className="flex flex-col overflow-hidden rounded-sm border bg-background/30">
				<div className="grid grid-cols-4 border-b bg-background/50 p-3 font-semibold text-muted-foreground text-xs uppercase">
					<div>Date</div>
					<div>Result</div>
					<div>Score</div>
					<div className="text-right">Game</div>
				</div>
				<div className="scrollbar flex max-h-50 flex-col overflow-y-auto">
					{matches.length === 0 ? (
						<div className="p-4 text-center text-muted-foreground text-sm">
							No matches played yet.
						</div>
					) : (
						<MatchesHistory matches={matches} />
					)}
					{matches.length > 0 && (
						<IntersectionLoader
							onIntersect={() => fetchNextPage()}
							hasNextPage={hasNextPage}
						/>
					)}
				</div>
			</div>
		</div>
	);
};
