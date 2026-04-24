import { Swords } from "lucide-react";
import { useRouter } from "next/navigation";
import { Section } from "@/features/dashboard/components/atoms/section";
import { SectionHeader } from "@/features/dashboard/components/atoms/section-header";
import { ProfilePicture } from "@/components/atoms/profile-picture";
import { pixelify } from "@/features/dashboard/constants";
import type { MatchDto } from "@/features/dashboard/types";
import { cn } from "@/lib/utils";
import { $api } from "@/utils/api";
import type { components } from "@/types/api";

/* ───── Exploding Kittens types & helpers ───── */

interface EkMatchPlayer {
	userId: number;
	nickname: string;
	rank: number;
}

interface EkMatchData {
	id: number;
	playedAt: string;
	isWinner: boolean;
	myRank: number;
	totalPlayers: number;
	players: EkMatchPlayer[];
}

function ordinal(n: number): string {
	const s = ["th", "st", "nd", "rd"];
	const v = n % 100;
	return `#${n}${s[(v - 20) % 10] || s[v] || s[0]}`;
}

/* ───── Football dummy data ───── */

const DUMMY_MATCHES: MatchDto[] = [
	{
		id: 1,
		winner: "blue",
		blueScore: 3,
		redScore: 1,
		duration: 300,
		mvpUserId: 1,
		playedAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
		playerStats: [
			{ id: 1, userId: 1, nickname: "You", team: "blue", goals: 2, assists: 1 },
			{
				id: 2,
				userId: 2,
				nickname: "AlphaWolf",
				team: "blue",
				goals: 1,
				assists: 0,
			},
			{
				id: 3,
				userId: 3,
				nickname: "NightOwl",
				team: "red",
				goals: 1,
				assists: 0,
			},
			{
				id: 4,
				userId: 4,
				nickname: "ShadowFox",
				team: "red",
				goals: 0,
				assists: 1,
			},
		],
	},
	{
		id: 3,
		winner: "red",
		blueScore: 1,
		redScore: 4,
		duration: 280,
		mvpUserId: 9,
		playedAt: new Date(Date.now() - 1000 * 60 * 60 * 36).toISOString(),
		playerStats: [
			{
				id: 11,
				userId: 1,
				nickname: "You",
				team: "blue",
				goals: 1,
				assists: 0,
			},
			{
				id: 12,
				userId: 9,
				nickname: "StormBlade",
				team: "red",
				goals: 3,
				assists: 1,
			},
			{
				id: 13,
				userId: 10,
				nickname: "CyberNova",
				team: "red",
				goals: 1,
				assists: 0,
			},
		],
	},
	{
		id: 4,
		winner: "draw",
		blueScore: 2,
		redScore: 2,
		duration: 360,
		mvpUserId: null,
		playedAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
		playerStats: [
			{ id: 8, userId: 1, nickname: "You", team: "red", goals: 1, assists: 1 },
			{
				id: 9,
				userId: 7,
				nickname: "PixelKing",
				team: "red",
				goals: 1,
				assists: 0,
			},
			{
				id: 10,
				userId: 8,
				nickname: "VortexZ",
				team: "blue",
				goals: 2,
				assists: 0,
			},
		],
	},
];

/* ───── Exploding Kittens dummy data ───── */

const DUMMY_EK_MATCHES: EkMatchData[] = [
	{
		id: 101,
		playedAt: new Date(Date.now() - 1000 * 60 * 60 * 1).toISOString(),
		isWinner: true,
		myRank: 1,
		totalPlayers: 4,
		players: [
			{ userId: 1, nickname: "You", rank: 1 },
			{ userId: 5, nickname: "BlazeCat", rank: 2 },
			{ userId: 6, nickname: "NeonFang", rank: 3 },
			{ userId: 7, nickname: "PixelKing", rank: 4 },
		],
	},
	{
		id: 102,
		playedAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
		isWinner: false,
		myRank: 3,
		totalPlayers: 4,
		players: [
			{ userId: 8, nickname: "VortexZ", rank: 1 },
			{ userId: 9, nickname: "StormBlade", rank: 2 },
			{ userId: 1, nickname: "You", rank: 3 },
			{ userId: 10, nickname: "CyberNova", rank: 4 },
		],
	},
	{
		id: 103,
		playedAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
		isWinner: false,
		myRank: 2,
		totalPlayers: 3,
		players: [
			{ userId: 6, nickname: "NeonFang", rank: 1 },
			{ userId: 1, nickname: "You", rank: 2 },
			{ userId: 11, nickname: "GhostRider", rank: 3 },
		],
	},
];

/* ───── Shared helpers ───── */

function formatMatchDate(dateStr: string) {
	const date = new Date(dateStr);
	const now = new Date();
	const diffMs = now.getTime() - date.getTime();
	const diffH = Math.floor(diffMs / (1000 * 60 * 60));
	if (diffH < 1) return "Just now";
	if (diffH < 24) return `${diffH}h ago`;
	const diffD = Math.floor(diffH / 24);
	if (diffD < 7) return `${diffD}d ago`;
	return date.toLocaleDateString();
}

function ResultIcon({ won, isDraw }: { won: boolean; isDraw: boolean }) {
	if (isDraw) return <Handshake className="h-5 w-5 text-purple-300" />;
	if (won) return <Trophy className="h-5 w-5 text-emerald-400" />;
	return <Skull className="h-5 w-5 text-red-400" />;
}

/* ───── Component ───── */

interface LastMatchesSectionProps {
	matches:
		| (UserFootballGameHistoryRowDto | UserExplodingKittensGameHistoryRowDto)[]
		| undefined;
	myId: number;
	gameSlug: string;
}

export function LastMatchesSection({
	matches,
	myId,
	gameSlug,
}: LastMatchesSectionProps) {
	const router = useRouter();
	const isEk = gameSlug === "exploding-kittens";
	const {
		data: historyData,
		isLoading,
		error,
		hasNextPage,
		fetchNextPage,
		isFetchingNextPage,
	} = $api.useInfiniteQuery(
		"get",
		"/games/history/{game}/{userId}",
		{
			params: {
				path: { game: isEk ? "exploding-kittens" : "football", userId: myId },
			},
		},
		{
			initialPageParam: 1,
			getNextPageParam: (lastPage) => {
				const { page, totalPages } = lastPage.meta;
				return page < totalPages ? page + 1 : undefined;
			},
		},
	);
	if (isLoading) return <div>Loading...</div>;
	console.log(historyData);

	return (
		<Section>
			<SectionHeader
				icon={Swords}
				title="Last Matches"
				extra={
					<button
						type="button"
						onClick={() => router.push("/game")}
						className="ml-auto text-sm text-white/70 transition-colors hover:text-amber-400"
					>
						View All
					</button>
				}
			/>

			{/* Column headers */}
			<div className="mb-2 flex items-center gap-4 px-5 text-[11px] text-purple-300/60 uppercase tracking-wider">
				<span className="w-20">Result</span>
				<span className="flex-1 text-center">Match</span>
				<span className="w-20 text-center">Score</span>
				<span className="w-16 text-right">Date</span>
			</div>

			<div className="flex flex-col gap-2">
				{historyData?.pages.map((page) => (
					<>
						{page.data.map(
							(
								match:
									| components["schemas"]["UserFootballGameHistoryRowDto"]
									| components["schemas"]["UserExplodingKittensGameHistoryRowDto"],
							) => (
								<>
									<div key={match.id}>
										{match.game_type === "football"
											? "Football"
											: "Exploding Kittens"}
									</div>
									{match.game_type === "football"
										? match.redScore
										: match.score}
								</>
							),
						)}
					</>
				))}
			</div>
		</Section>
	);
}

/* ───── Football rows (existing) ───── */

function FootballMatchRows({
	matches,
	myId,
}: {
	matches: MatchDto[] | undefined;
	myId: number;
}) {
	const displayMatches =
		matches && matches.length > 0 ? matches : DUMMY_MATCHES;

	return (
		<>
			{displayMatches.map((match) => {
				const myStats = match.playerStats.find((p) => p.userId === myId);
				const myTeam = myStats?.team ?? "blue";
				const won = match.winner === myTeam;
				const isDraw = match.winner === "draw";

				const blueTeam = match.playerStats.filter((p) => p.team === "blue");
				const redTeam = match.playerStats.filter((p) => p.team === "red");

				const accentColor = isDraw
					? "border-l-purple-400"
					: won
						? "border-l-emerald-400"
						: "border-l-red-400";

				return (
					<div
						key={match.id}
						className={cn(
							"flex items-center gap-4 rounded-lg border-l-4 bg-purple-900/30 px-4 py-3 transition-all duration-200 cursor-pointer hover:bg-purple-900/50 hover:scale-[1.01] hover:brightness-110 hover:shadow-lg hover:shadow-purple-500/10",
							accentColor,
						)}
					>
						{/* Result icon + label */}
						<div className="flex w-20 items-center gap-2">
							<ResultIcon won={won} isDraw={isDraw} />
							<span
								className={cn(
									`${pixelify.className} font-bold text-sm uppercase`,
									isDraw && "text-purple-300",
									!isDraw && won && "text-emerald-400",
									!isDraw && !won && "text-red-400",
								)}
							>
								{isDraw ? "Draw" : won ? "Win" : "Loss"}
							</span>
						</div>

						{/* Blue team */}
						<div className="flex min-w-0 flex-1 items-center justify-end gap-2">
							<div className="flex flex-col items-end gap-0.5">
								{blueTeam.map((p) => (
									<span
										key={p.id}
										className={cn(
											`${pixelify.className} truncate text-sm`,
											p.userId === myId
												? "font-bold text-white"
												: "text-white/80",
										)}
									>
										{p.userId === myId ? "You" : p.nickname}
									</span>
								))}
							</div>
							<div className="flex -space-x-2">
								{blueTeam.map((p) => (
									<ProfilePicture
										key={p.id}
										src={null}
										alt={p.nickname}
										width={30}
										height={30}
										className="rounded-full border-2 border-purple-900/50 object-cover"
									/>
								))}
							</div>
						</div>

						{/* VS divider */}
						<span
							className={`${pixelify.className} text-2xl font-bold tracking-widest text-amber-400`}
							style={{
								textShadow:
									"0 0 10px rgba(251,191,36,0.8), 0 0 30px rgba(251,191,36,0.6), 0 0 60px rgba(251,191,36,0.3)",
								fontStyle: "oblique 20deg",
							}}
						>
							VS
						</span>

						{/* Red team */}
						<div className="flex min-w-0 flex-1 items-center gap-2">
							<div className="flex -space-x-2">
								{redTeam.map((p) => (
									<ProfilePicture
										key={p.id}
										src={null}
										alt={p.nickname}
										width={30}
										height={30}
										className="rounded-full border-2 border-purple-900/50 object-cover"
									/>
								))}
							</div>
							<div className="flex flex-col gap-0.5">
								{redTeam.map((p) => (
									<span
										key={p.id}
										className={cn(
											`${pixelify.className} truncate text-sm`,
											p.userId === myId
												? "font-bold text-white"
												: "text-white/80",
										)}
									>
										{p.userId === myId ? "You" : p.nickname}
									</span>
								))}
							</div>
						</div>

						{/* Score */}
						<div
							className={cn(
								`${pixelify.className} w-16 text-center text-xl font-bold`,
								isDraw && "text-purple-300",
								!isDraw && won && "text-emerald-400",
								!isDraw && !won && "text-red-400",
							)}
						>
							{match.blueScore}:{match.redScore}
						</div>

						{/* Date */}
						<span className="w-16 text-right text-sm text-white/70">
							{formatMatchDate(match.playedAt)}
						</span>
					</div>
				);
			})}
		</>
	);
}

/* ───── Exploding Kittens rows ───── */

function EkMatchRows({
	matches,
	myId,
}: {
	matches: EkMatchData[] | undefined;
	myId: number;
}) {
	const displayMatches =
		matches && matches.length > 0 ? matches : DUMMY_EK_MATCHES;

	return (
		<>
			{displayMatches.map((match) => {
				const won = match.isWinner;
				const accentColor = won ? "border-l-emerald-400" : "border-l-red-400";
				const sorted = [...match.players].sort((a, b) => a.rank - b.rank);

				return (
					<div
						key={match.id}
						className={cn(
							"flex items-center gap-4 rounded-lg border-l-4 bg-purple-900/30 px-4 py-3 transition-all duration-200 cursor-pointer hover:bg-purple-900/50 hover:scale-[1.01] hover:brightness-110 hover:shadow-lg hover:shadow-purple-500/10",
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
												className="h-4 w-4 flex-shrink-0 text-amber-400"
												style={{
													filter: "drop-shadow(0 0 4px rgba(251,191,36,0.7))",
												}}
											/>
										) : (
											<span
												className={`${pixelify.className} w-4 text-center text-xs text-white/40`}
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
													"text-amber-400 font-bold",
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
								`${pixelify.className} w-20 text-center text-base font-bold`,
								won ? "text-emerald-400" : "text-red-400",
							)}
						>
							<span>{ordinal(match.myRank)}</span>
							<span className="block text-xs text-white/60">You</span>
						</div>

						{/* Date */}
						<span className="w-16 text-right text-sm text-white/70">
							{formatMatchDate(match.playedAt)}
						</span>
					</div>
				);
			})}
		</>
	);
}
