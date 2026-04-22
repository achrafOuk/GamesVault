import type { MatchResult } from "@ft_transcendence/shared";
import type { components } from "@/types/api";

export type Team = components["schemas"]["TeamDto"];
export type GameOptions = components["schemas"]["TeamDto"]["config"];
export type FootballGameStats =
	components["schemas"]["UserFootballGameStatDto"];
export type KittensGameStats =
	components["schemas"]["UserExplodingKittensGameStatDto"];
export type User = components["schemas"]["UserDto"];
export type Player = components["schemas"]["PlayerDto"];
export type GameType = "football" | "exploding-kittens";
export type MatchResults = MatchResult;
export type LeaderboardEntry = components["schemas"]["LeaderboardEntryDto"];

export type ControlDirectionX = "left" | "right";
export type ControlDirectionY = "up" | "down";

export type ControlDirection = Set<ControlDirectionX | ControlDirectionY>;
