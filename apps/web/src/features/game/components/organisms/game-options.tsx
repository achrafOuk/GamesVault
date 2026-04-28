import { Brush, LogOut, SlidersHorizontal } from "lucide-react";
import type React from "react";
import { Button } from "@/components/atoms/button";
import Loader from "@/components/loader";
import { ImportantActionButton } from "@/components/molecules/important-action";
import { tomorrowSans } from "@/components/organism/header";
import { GameTimeControl } from "@/features/game/components/molecules/game-time-control";
import { LeaderMatchmakingButton } from "@/features/game/components/molecules/leader-matchmaking-button";
import { PlayerReadyButton } from "@/features/game/components/molecules/player-ready-button";
import { TeamPlayersDisplay } from "@/features/game/components/molecules/team-players-display";
import { TeamSizeControl } from "@/features/game/components/molecules/team-size-control";
import { useCurrentPlayer } from "@/features/game/hooks/use-current-player";
import { useGameOptions } from "@/features/game/hooks/use-game-options";
import { useTeamValidation } from "@/features/game/hooks/use-team-validation";
import { useMatchmakingContext } from "@/features/game/providers/matchmaking-provider";
import { useMatchmakeStore } from "@/features/game/stores/use-matchmake";
import { cn } from "@/lib/utils";
import type { Team } from "../../types";

/**
 * Game options panel displaying team configuration and player actions
 */
export const GameOptionsSection: React.FC = () => {
	const { game, setConfig, config } = useMatchmakeStore();
	const {
		leaveTeam,
		readyForMatch,
		unreadyForMatch,
		startMatchmaking,
		cancelMatchmaking,
	} = useMatchmakingContext();

	const { teamQuery } = useGameOptions(game);

	const setTime = (time: number) => {
		if (!teamQuery.data) return;
		setConfig({ ...config, time } as Team["config"]);
	};

	const setSize = (size: number) => {
		if (!teamQuery.data) return;
		setConfig({ ...config, size } as Team["config"]);
	};

	const setFieldColor = (color: string) => {
		if (!teamQuery.data) return;
		setConfig({ ...config, field_color: color } as Team["config"]);
	};

	const { player: currentPlayer, isLeader } = useCurrentPlayer();
	const teamValidation = useTeamValidation();

	if (teamQuery.isLoading || teamQuery.isFetching) {
		return <Loader />;
	}

	if (teamQuery.isError || teamValidation instanceof Error) {
		return <div className="text-red-500 text-sm">Failed to load team data</div>;
	}

	if (!teamQuery.data || !teamValidation.team) {
		return <div className="text-gray-500 text-sm">No team data available</div>;
	}

	const isSearching = teamValidation.team.searchingForMatch;
	const isReady = currentPlayer?.status === "ready";

	return (
		<div className="flex flex-col gap-5">
			<div className="flex items-center gap-2">
				<SlidersHorizontal />
				<h2 className={`${tomorrowSans.className} uppercase`}>Game Options</h2>
			</div>

			<div className="flex flex-col gap-3">
				<TeamPlayersDisplay
					players={teamValidation.team.players}
					teamSize={teamValidation.team.config.size}
				/>

				{teamQuery.data.config.game_type === "football" && (
					<GameTimeControl
						value={teamQuery.data.config.time}
						onChange={setTime}
					/>
				)}

				<TeamSizeControl
					value={teamQuery.data.config.size}
					onChange={setSize}
				/>
				{teamQuery.data.config.game_type === "football" &&
					config?.game_type === "football" && (
						<div className="flex items-center justify-between text-sm">
							<div className="flex items-center gap-1 font-sans">
								<Brush size={20} />
								<p>Field Color</p>
							</div>

							<div className="flex gap-1">
								<Button
									className={cn(
										"h-4 w-4 bg-green-600 p-0",
										config?.field_color === "green" &&
											"border border-amber-400",
									)}
									type="button"
									onClick={() => setFieldColor("green")}
								>
									<div />
								</Button>
								<Button
									className={cn(
										"h-4 w-4 bg-gray-800 p-0",
										config?.field_color === "black" &&
											"border border-amber-400",
									)}
									type="button"
									onClick={() => setFieldColor("black")}
								>
									<div />
								</Button>
							</div>
						</div>
					)}

				<div className="flex flex-col gap-2">
					{!isLeader && (
						<PlayerReadyButton
							isReady={isReady}
							isSearching={isSearching}
							disabled={isSearching}
							onToggle={() => {
								if (isReady) {
									unreadyForMatch();
								} else {
									readyForMatch();
								}
							}}
						/>
					)}

					{/* TODO: remove requiredCount */}
					{isLeader && (
						<LeaderMatchmakingButton
							isSearching={isSearching}
							onToggle={() => {
								if (isSearching) {
									cancelMatchmaking();
								} else {
									startMatchmaking();
								}
							}}
						/>
					)}
				</div>

				<ImportantActionButton
					onClick={leaveTeam}
					title="Do you want to leave the team ?"
				>
					<Button
						variant="secondary"
						className="justify-center rounded-none uppercase"
					>
						<LogOut />
						Leave
					</Button>
				</ImportantActionButton>
			</div>
		</div>
	);
};
