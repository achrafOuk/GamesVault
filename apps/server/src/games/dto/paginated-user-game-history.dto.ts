import { ApiProperty } from "@nestjs/swagger";
import { PaginationMetaDto } from "./pagination-meta.dto";
import {
	UserExplodingKittensGameHistoryRowDto,
	UserFootballGameHistoryRowDto,
} from "./user-game-history-rows.dto";

/** Paginated football match history for `GET /games/history/football/:userId`. */
export class PaginatedFootballUserGameHistoryDto {
	@ApiProperty({ type: [UserFootballGameHistoryRowDto] })
	data!: UserFootballGameHistoryRowDto[];

	@ApiProperty({ type: () => PaginationMetaDto })
	meta!: PaginationMetaDto;
}

/** Paginated Exploding Kittens history for `GET /games/history/exploding-kittens/:userId`. */
export class PaginatedExplodingKittensUserGameHistoryDto {
	@ApiProperty({ type: [UserExplodingKittensGameHistoryRowDto] })
	data!: UserExplodingKittensGameHistoryRowDto[];

	@ApiProperty({ type: () => PaginationMetaDto })
	meta!: PaginationMetaDto;
}

/** Union of the two `GET /games/history/:game/:userId` response shapes (not a separate OpenAPI schema). */
export type PaginatedUserGameHistoryResponse =
	| PaginatedFootballUserGameHistoryDto
	| PaginatedExplodingKittensUserGameHistoryDto;
