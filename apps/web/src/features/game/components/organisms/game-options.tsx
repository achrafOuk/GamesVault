// TODO: if players is 4 cannot decrease size less than 4

import { useQuery } from "@tanstack/react-query";
import {
	Check,
	Crown,
	Loader2,
	LogOut,
	Minus,
	SlidersHorizontal,
	Timer,
	Users2,
	X,
} from "lucide-react";
import Image from "next/image";
import type React from "react";
import { Button } from "@/components/atoms/button";
import Loader from "@/components/loader";
import { tomorrowSans } from "@/components/organism/header";
import { GameInvitePopover } from "@/features/game/components/molecules/invite-popover";
import { Stepper } from "@/features/game/components/molecules/number-selector";
import {
	type GameType,
	PROFILE_IMG_PLACEHOLDER,
} from "@/features/game/constants";
import { useGameOptions } from "@/features/game/hooks/use-game-options";
import { useMatchmakeStore } from "@/features/game/stores/use-matchmake";
import { cn } from "@/lib/utils";
import { $api } from "@/utils/api";
import { useMatchmaking } from "../../hooks/use-matchmaking";

interface GameOptionsProps {
	game?: GameType;
}

export const GameOptionsSection: React.FC<GameOptionsProps> = () => {
	const { teamId, game } = useMatchmakeStore();
	const {
		leaveTeam,
		readyForMatch,
		unreadyForMatch,
		startMatchmaking,
		cancelMatchmaking,
	} = useMatchmaking();
	const userQuery = useQuery($api.queryOptions("get", "/auth/me"));
	const { size, time, setTime, setSize, teamQuery } = useGameOptions(
		game,
		teamId,
	);

	if (teamQuery.isLoading || teamQuery.isFetching || userQuery.isLoading) {
		return <Loader />;
	}
	if (teamQuery.isError) {
		return <> error...</>;
	}
	if (!teamQuery.data || !userQuery.data) {
		return <> no data...</>;
	}

	const myUser = userQuery.data;
	const myPlayer = teamQuery.data.players.find(
		(player) => player.id === myUser.id,
	);

	return (
		<div className={"flex flex-col gap-5"}>
			<div className="flex items-center gap-2">
				<SlidersHorizontal />
				<h2 className={`${tomorrowSans.className} uppercase`}>Game Options</h2>
			</div>
			<div className={"flex flex-col gap-3"}>
				<div className={"flex flex-col gap-2 pb-2"}>
					<div className={"flex justify-between"}>
						<p className={"text-sm"}>Team Players</p>
						<p
							className={"text-sm"}
						>{`${teamQuery.data?.players.length}/${teamQuery.data?.config.size}`}</p>
					</div>
					<div className={"flex max-w-sm flex-wrap gap-2"}>
						{teamQuery.data?.players.map((player) => (
							<div className={"flex flex-col gap-1"} key={player.id}>
								<Image
									src={
										!player.imgUrl || player.imgUrl === ""
											? PROFILE_IMG_PLACEHOLDER
											: player.imgUrl
									}
									alt={player.username}
									width={56}
									height={56}
									className="rounded-full border-2 border-amber-400 object-cover"
								/>
								<div className="flex items-center justify-center gap-1">
									{player.isLeader && (
										<Crown
											size={12}
											className="fill-amber-400 text-transparent"
										/>
									)}
									{!player.isLeader && player.status === "ready" && (
										<Check size={12} className="text-green-400" />
									)}
									{!player.isLeader && player.status !== "ready" && (
										<Minus size={12} />
									)}
									<p
										className={"text-green-400 text-xs"}
									>{`${player.username}`}</p>
								</div>
							</div>
						))}

						{Array(
							Math.max(
								0,
								teamQuery.data?.config.size -
									(teamQuery.data?.players.length ?? 0),
							),
						)
							.fill("default")
							.map((_value, index) => (
								// biome-ignore lint/suspicious/noArrayIndexKey: <mock reason>
								<GameInvitePopover key={index} />
							))}
					</div>
				</div>
				{game === "foot" && (
					<div className={"flex justify-between text-sm"}>
						<div className={"flex items-center gap-1 font-sans"}>
							<Timer />
							<p>Time</p>
						</div>
						<Stepper value={time} onChange={setTime} min={1} max={5}>
							<p>{`${teamQuery.data?.config.game_type === "football" ? teamQuery.data?.config.time : ""}min`}</p>
						</Stepper>
					</div>
				)}
				<div className={"flex justify-between text-sm"}>
					<div className={"flex items-center gap-1 font-sans"}>
						<Users2 size={1} />
						<p>Team size</p>
					</div>
					<Stepper value={size} onChange={setSize} min={2} max={5}>
						<p>{`${teamQuery.data?.config.size}`}</p>
					</Stepper>
				</div>
			</div>
			{!myPlayer?.isLeader && (
				<div className="flex flex-col gap-2">
					<Button
						onClick={() => {
							if (myPlayer?.status === "ready") {
								unreadyForMatch();
							} else {
								readyForMatch();
							}
						}}
						className={cn(
							"justify-center rounded-none uppercase",
							(myPlayer?.status === "ready" ||
								teamQuery.data.searchingForMatch) &&
								"opacity-70",
						)}
						disabled={teamQuery.data.searchingForMatch}
					>
						{teamQuery.data.searchingForMatch && (
							<Loader2 className="animate-spin" />
						)}
						{!teamQuery.data.searchingForMatch &&
						myPlayer?.status === "ready" ? (
							<X />
						) : (
							<Check />
						)}
						{teamQuery.data.searchingForMatch ? "Searching..." : ""}
						{!teamQuery.data.searchingForMatch && myPlayer?.status === "ready"
							? "Unready"
							: "Ready"}
					</Button>
					<Button
						variant={"secondary"}
						className={"justify-center rounded-none uppercase"}
						onClick={leaveTeam}
					>
						<LogOut />
						Leave
					</Button>
				</div>
			)}
			{myPlayer?.isLeader && (
				<div className="flex flex-col gap-2">
					<Button
						onClick={() => {
							if (teamQuery.data.searchingForMatch) cancelMatchmaking();
							else startMatchmaking();
						}}
						className={cn(
							"justify-center rounded-none uppercase",
							teamQuery.data.searchingForMatch && "opacity-70",
						)}
					>
						{teamQuery.data.searchingForMatch ? "Cancel" : "Start"}
					</Button>
					<Button
						onClick={leaveTeam}
						variant={"secondary"}
						className={"justify-center rounded-none uppercase"}
					>
						<LogOut />
						Leave
					</Button>
				</div>
			)}
		</div>
	);
};
