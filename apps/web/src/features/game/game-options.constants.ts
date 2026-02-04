import { PROFILE_IMG_PLACEHOLDER } from "@/features/game/constants";
import type { Player } from "@/features/game/types";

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
 * Count how many players are ready in a team
 */
export const countReadyPlayers = (players: Player[]): number =>
	players.filter((p) => p.status === "ready").length;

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
