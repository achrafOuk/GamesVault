import type { components } from "@/types/api";

export type User = components["schemas"]["UserDto"];

export type Status = "online" | "offline" | "busy";
export type Activity = "idle" | "in-game";

export interface Friend {
	id: number;
	nickname: string;
	profilePic?: string;
	isOnline: boolean;
	status: Status;
	activity: Activity;
	quote: string;
}

export type PlayerMatchStats = components["schemas"]["PlayerMatchStatsDto"];
export type MatchDto = components["schemas"]["MatchDto"];
