import type { components } from "@/types/api";

export type User = components["schemas"]["UserDto"];

export type Status = "online" | "offline" | "busy";
export type Activity = "idle" | "in-game";

export type Friend = Omit<User, "isTwoFaEnabled">;
export type BlockedUser = components["schemas"]["BlockUserGetDto"];
export type PlayerMatchStats = components["schemas"]["PlayerMatchStatsDto"];
export type MatchDto = components["schemas"]["MatchDto"];
export type LeaderBoardEntry = components["schemas"]["LeaderboardEntryDto"];
export type PaginationMeta = components["schemas"]["PaginationMetaDto"];
