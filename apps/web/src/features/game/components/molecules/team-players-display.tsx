import type React from "react";
import { EmptyPlayerSlot } from "@/features/game/components/atoms/empty-player-slot";
import { PlayerCard } from "@/features/game/components/molecules/player-card";
import type { Player } from "@/features/game/types";
import { getEmptySlotCount } from "../../game-options.constants";

interface TeamPlayersDisplayProps {
	players: Player[];
	teamSize: number;
}

/**
 * Displays all players in the team roster with empty slots for available spots
 */
export const TeamPlayersDisplay: React.FC<TeamPlayersDisplayProps> = ({
	players,
	teamSize,
}) => {
	const emptySlotCount = getEmptySlotCount(teamSize, players.length);

	return (
		<div className="flex flex-col gap-2 pb-2">
			<div className="flex justify-between">
				<p className="text-sm">Team Players</p>
				<p className="text-sm">{`${players.length}/${teamSize}`}</p>
			</div>
			<div className="flex max-w-sm flex-wrap gap-2">
				{players.map((player) => (
					<PlayerCard
						key={player.id}
						player={player}
						isLeader={player.isLeader}
					/>
				))}
				{Array(emptySlotCount)
					.fill(0)
					.map((_value, index) => (
						// biome-ignore lint/suspicious/noArrayIndexKey: <need it for empty slots>
						<EmptyPlayerSlot key={index} />
					))}
			</div>
		</div>
	);
};
