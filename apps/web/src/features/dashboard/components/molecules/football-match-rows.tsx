import { useId } from "react";
import { ProfilePicture } from "@/components/atoms/profile-picture";
import { ResultIcon } from "@/features/dashboard/components/atoms/result-icon";
import { pixelify } from "@/features/dashboard/constants";
import { cn } from "@/lib/utils";
import type { components } from "@/types/api";
import { dateDifference } from "@/utils/date-difference";

type UserFootballGameHistoryRowDto =
	components["schemas"]["UserFootballGameHistoryRowDto"];

interface FootballMatchRowsProps {
	matches: UserFootballGameHistoryRowDto[] | undefined;
	myId: number;
}

export function FootballMatchRows({ matches, myId }: FootballMatchRowsProps) {
	const id = useId();
	if (!matches || matches.length === 0) {
		return (
			<div className="px-5 py-8 text-center text-white/60" key={id}>
				No matches yet
			</div>
		);
	}

	return (
		<>
			{matches.map((match) => {
				const isDraw = match.blueScore === match.redScore;
				const won = match.result === "winner";

				const blueTeam = match.blueTeam;
				const redTeam = match.redTeam;

				const accentColor = isDraw
					? "border-l-purple-400"
					: won
						? "border-l-emerald-400"
						: "border-l-red-400";

				const backgroundColor = isDraw
					? "bg-purple-900/30"
					: won
						? "bg-emerald-400/10"
						: "bg-red-400/10";

				return (
					<div
						key={match.id}
						className={cn(
							"flex cursor-pointer items-center gap-4 rounded-lg border-l-4 bg-primary/5 px-4 py-3 transition-all duration-200 hover:scale-[1.01] hover:bg-purple-900/50 hover:shadow-lg hover:shadow-purple-500/10 hover:brightness-110",
							accentColor,
							backgroundColor,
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
										key={p.userId}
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
							<div className="-space-x-2 flex">
								{blueTeam.map((p) => (
									<ProfilePicture
										key={p.userId}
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
							className={`${pixelify.className} font-bold text-2xl text-amber-400 tracking-widest`}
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
							<div className="-space-x-2 flex">
								{redTeam.map((p) => (
									<ProfilePicture
										key={p.userId}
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
										key={p.userId}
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
								`${pixelify.className} w-16 text-center font-bold text-xl`,
								isDraw && "text-purple-300",
								!isDraw && won && "text-emerald-400",
								!isDraw && !won && "text-red-400",
							)}
						>
							{match.blueScore}:{match.redScore}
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
