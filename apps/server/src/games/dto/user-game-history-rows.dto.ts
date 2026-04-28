import { ApiProperty } from "@nestjs/swagger";
import { IsIn } from "class-validator";

/** One player on a team roster in a football history row (`redTeam` / `blueTeam`). */
export class FootballHistoryTeamPlayerDto {
	@ApiProperty({ description: "User id", example: 42 })
	userId!: number;

	@ApiProperty({ description: "Display name", example: "alice" })
	nickname!: string;

	@ApiProperty({
		description: "Avatar URL or path",
		nullable: true,
		example: "https://example.com/a.png",
	})
	profilePic!: string;
}

/** One row in `GET /games/history/football/:userId` `data` (per match the user played). */
export class UserFootballGameHistoryRowDto {
	@ApiProperty({
		description: "Game type discriminator for this history row",
		enum: ["football"],
		example: "football",
	})
	@IsIn(["football"])
	game_type!: "football";

	@ApiProperty({})
	id!: number;


	@ApiProperty({ description: "Goals scored by the blue team", example: 2 })
	blueScore!: number;

	@ApiProperty({ description: "Goals scored by the red team", example: 1 })
	redScore!: number;

	@ApiProperty({
		description: "Match outcome for the requesting user",
		enum: ["winner", "draw", "loss"],
		example: "winner",
	})
	result!: "winner" | "draw" | "loss";

	@ApiProperty({
		type: [FootballHistoryTeamPlayerDto],
		description: "Players assigned to the red team for this room",
	})
	redTeam!: FootballHistoryTeamPlayerDto[];

	@ApiProperty({
		type: [FootballHistoryTeamPlayerDto],
		description: "Players assigned to the blue team for this room",
	})
	blueTeam!: FootballHistoryTeamPlayerDto[];

	@ApiProperty({
		type: "string",
		format: "date-time",
		description: "When the game room was created (`game_rooms.created_at`)",
	})
	match_date!: string;
}

/** One participant line inside `game_results` for Exploding Kittens history. */
export class ExplodingKittensHistoryGameResultEntryDto {
	@ApiProperty({
		description: "Score for this player in the room",
		example: 10,
	})
	score!: number;

	@ApiProperty({ description: "Display name", example: "bob" })
	nickname!: string;

	@ApiProperty({
		description: "Avatar URL or path",
		nullable: true,
		example: null,
	})
	profilePic!: string;

	@ApiProperty({ description: "User id", example: 7 })
	userId!: number;
}

/** One row in `GET /games/history/exploding-kittens/:userId` `data`. */
export class UserExplodingKittensGameHistoryRowDto {
	@ApiProperty({
		description: "Game type discriminator for this history row",
		enum: ["exploding-kittens"],
		example: "exploding-kittens",
	})
	@IsIn(["exploding-kittens"])
	game_type!: "exploding-kittens";

	@ApiProperty({
		description: "`exploding_kittens_results` row id",
		example: 100,
	})
	id!: number;

	@ApiProperty({ description: "This user's score in the room", example: 8 })
	score!: number;

	@ApiProperty({
		description: "Total players in the game room for this match",
		example: 4,
	})
	players_count!: number;

	@ApiProperty({
		description: "Whether this user won the match",
		example: false,
	})
	isWinner!: boolean;

	@ApiProperty({
		type: [ExplodingKittensHistoryGameResultEntryDto],
		description:
			"All players in the room with scores (ordered by score ascending)",
	})
	game_results!: ExplodingKittensHistoryGameResultEntryDto[];

	@ApiProperty({
		type: "string",
		format: "date-time",
		description: "When the game room was created (`game_rooms.created_at`)",
	})
	match_date!: string;
}
