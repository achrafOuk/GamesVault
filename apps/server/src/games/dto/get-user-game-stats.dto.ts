import { ApiProperty } from "@nestjs/swagger";
import { IsIn } from "class-validator";

/** Shared counters from `users_game_profile` (wins, losses, XP, level). */
class UserGameStatProfileCountersDto {
	@ApiProperty({
		description: "Primary key of the `users_game_profile` row",
		example: 1,
	})
	statsId!: number;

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

/** Profile counters from `users_game_profile` for Exploding Kittens (`game` route = `exploding-kittens`). */
export class UserExplodingKittensGameStatDto extends UserGameStatProfileCountersDto {
	@ApiProperty({ enum: ["exploding_kittens"] })
	@IsIn(["exploding_kittens"])
	game_type!: "exploding_kittens";
}

/** Same profile counters as exploding-kittens, plus football aggregates from `football_stats` (`game` route = `football`). */
export class UserFootballGameStatDto extends UserGameStatProfileCountersDto {
	@ApiProperty({ enum: ["football"] })
	@IsIn(["football"])
	game_type!: "football";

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
