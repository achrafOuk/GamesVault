import { PROFILE_IMG_PLACEHOLDER } from "@/features/game/constants";
import type { Player } from "@/features/game/types";
import type { GameConfig } from "./hooks/use-matchmaking";

/**
 * Game options constants and helpers
 */

export const PLAYER_STATUS = {
	READY: "ready",
	NOT_READY: "not-ready",
} as const;

export const TEAM_SIZE_LIMITS = {
	MIN: 1,
	MAX: 5,
} as const;

export const GAME_TIME_LIMITS = {
	MIN: 1,
	MAX: 5,
} as const;

export const PLAYER_AVATAR = {
	WIDTH: 56,
	HEIGHT: 56,
} as const;

export const COLORS = {
	LEADER: "amber-400",
	READY: "green-400",
	TEAM_BORDER: "border-amber-400",
} as const;

/**
 * Check if all players in a team are ready
 */
export const isAllPlayersReady = (players: Player[]): boolean =>
	players.every((p) => p.status === "ready");

export const isMinimumMet = (game_config: GameConfig) => {
	if (game_config.game_type === "football") {
		return game_config.size >= 1;
	}
	return game_config.size >= 2;
};
/**
 * Get safe image URL with fallback to placeholder
 */
export const getPlayerImageUrl = (player: Player): string => {
	return player.imgUrl && player.imgUrl !== ""
		? player.imgUrl
		: PROFILE_IMG_PLACEHOLDER;
};

/**
 * Calculate the number of empty slots in a team
 */
export const getEmptySlotCount = (
	totalSize: number,
	currentCount: number,
): number => Math.max(0, totalSize - currentCount);
