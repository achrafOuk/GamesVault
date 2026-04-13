import type { Activity, Status } from "@/features/dashboard/types";
import { GAMES_METADATA } from "@/features/game/constants";

export { pixelify } from "@/components/organism/header";

export const STATUS_COLOR: Record<Status, string> = {
	online: "bg-green-500",
	offline: "bg-gray-500",
	busy: "bg-red-500",
};

export const ACTIVITY_LABEL: Record<Activity, { text: string; color: string }> = {
	idle: { text: "Idle", color: "text-gray-400" },
	"in-game": { text: "In Game", color: "text-green-400" },
};

export const STATUS_ORDER: Record<Status, number> = { online: 0, busy: 1, offline: 2 };

export const GAME_KEYS = Object.entries(GAMES_METADATA).map(([key, game]) => ({ key, ...game }));

/** Maps frontend game keys to the backend API slugs. */
export const GAME_SLUG_MAP: Record<string, "football" | "exploding-kittens"> = {
	foot: "football",
	kittens: "exploding-kittens",
};
