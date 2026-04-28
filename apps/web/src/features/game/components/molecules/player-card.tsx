import type React from "react";
import { ProfilePicture } from "@/components/atoms/profile-picture";
import { PlayerStatusBadge } from "@/features/game/components/atoms/player-status-badge";
import type { Player } from "@/features/game/types";
import {
	COLORS,
	getPlayerImageUrl,
	PLAYER_AVATAR,
} from "../../game-options.constants";

interface PlayerCardProps {
	player: Player;
	isLeader: boolean;
}

/**
 * Card displaying a player's avatar, status badge, and username
 */
export const PlayerCard: React.FC<PlayerCardProps> = ({ player, isLeader }) => {
	const imageUrl = getPlayerImageUrl(player);
	const status = player.status === "ready" ? "ready" : "not-ready";

	return (
		<div className="flex flex-col gap-1">
			<ProfilePicture
				src={imageUrl}
				alt={player.username}
				width={PLAYER_AVATAR.WIDTH}
				height={PLAYER_AVATAR.HEIGHT}
				className={`rounded-full border-2 border-${COLORS.TEAM_BORDER} object-cover`}
			/>
			<div className="flex items-center justify-center gap-1 text-xs">
				<PlayerStatusBadge isLeader={isLeader} status={status} />
				<p className="text-green-400 text-xs">{player.username}</p>
			</div>
		</div>
	);
};
