// TODO: if players is 4 cannot decrease size less than 4

import { Timer, Users2 } from "lucide-react";
import type React from "react";
import { Button } from "@/components/atoms/button";
import { tomorrowSans } from "@/components/organism/header";
import { GameInvitePopover } from "@/features/game/components/molecules/invite-popover";
import { Stepper } from "@/features/game/components/molecules/number-selector";
import type { GameType } from "@/features/game/constants";
import { useGameOptions } from "@/features/game/hooks/use-game-options";
import { useMatchmakeStore } from "@/features/game/stores/use-matchmake";

interface GameOptionsProps {
	game?: GameType;
}

export const GameOptionsSection: React.FC<GameOptionsProps> = () => {
	const { teamId, game } = useMatchmakeStore();
	const { size, time, setTime, setSize, teamQuery } = useGameOptions(game, teamId);
	console.log( 'data:',  teamQuery );
	if (teamQuery.isLoading || teamQuery.isFetching) 
	{
		return (
			<>	Loading...</>
		)
	}
	if (!teamQuery.error)
	{
		<>	error...</>
	}
	if ( !teamQuery.data )
	{
		return ( 
		<>	no data...</>
		)
	}

	console.log( 'data:',  teamQuery.data );
	

	return (
		<div className={"flex flex-col gap-5"}>
			<h2 className={`${tomorrowSans.className} pb-2 uppercase`}>
				Game Options
			</h2>
			<div className={"flex flex-col gap-3"}>
				<div className={"flex flex-col gap-2 pb-2"}>
					<div className={"flex justify-between"}>
						<p className={"text-sm"}>Team Players</p>
						<p className={"text-sm"}>{`${teamQuery.data?.players.length}/${teamQuery.data?.config.size}`}</p>
					</div>
					<div className={"flex max-w-sm flex-wrap gap-2"}>
						{teamQuery.data?.players.map((player) => (
							<div className={"flex flex-col gap-1"} key={player.id}>
								<div className={"h-14 w-14 rounded-full bg-blue-950"} />
								<p
									className={"text-green-400 text-xs"}
								>{`${player.username}`}</p>
							</div>
						))}

						{Array(Math.max(0, teamQuery.data?.config.size - (teamQuery.data?.players.length ?? 0)))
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
			<Button className={"justify-center rounded-none uppercase"}>Start</Button>
		</div>
	);
};
