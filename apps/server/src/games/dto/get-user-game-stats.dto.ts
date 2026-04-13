import { ApiProperty } from "@nestjs/swagger";
import { GameType } from "../entities/game-type.enum";

/** Profile counters from `users_game_profile` for Exploding Kittens (`game` route = `exploding-kittens`). */
export class UserExplodingKittensGameStatDto {
	@ApiProperty({
		description: "Primary key of the `users_game_profile` row",
		example: 1,
	})
	statsId!: number;

	@ApiProperty({
		enum: GameType,
		description: "Always `exploding_game` for this response shape",
		example: GameType.EXPLODING_GAME,
	})
	gameType!: GameType;

	@ApiProperty({ description: "Wins recorded for this game", example: 5 })
	win!: number;

	@ApiProperty({ description: "Losses recorded for this game", example: 2 })
	loss!: number;

	@ApiProperty({
		description: "Matches played (wins + losses + draws, per profile logic)",
		example: 10,
	})
	played!: number;

	@ApiProperty({ description: "Total XP for this game", example: 420 })
	xp!: number;

	@ApiProperty({
		description: "Level derived from XP for this game",
		example: 3,
	})
	level!: number;
}

/** Same profile counters as exploding-kittens, plus football aggregates from `football_stats` (`game` route = `football`). */
export class UserFootballGameStatDto extends UserExplodingKittensGameStatDto {
	@ApiProperty({
		enum: GameType,
		description: "Always `football` for this response shape",
		example: GameType.FOOTBALL,
	})
	declare gameType: GameType;

	@ApiProperty({
		description: "Career goals total (updated when each match is stored)",
		example: 12,
	})
	goals!: number;

	@ApiProperty({
		description: "Career assists total (from `football_stats`)",
		example: 7,
	})
	assists!: number;

	@ApiProperty({
		description: "Number of matches where this user was MVP",
		example: 3,
	})
	mvp!: number;
}

/** Union of the two `GET /games/stats/:game/:userId` response shapes (not a separate OpenAPI schema). */
export type UserGameStatDto =
	| UserExplodingKittensGameStatDto
	| UserFootballGameStatDto;
