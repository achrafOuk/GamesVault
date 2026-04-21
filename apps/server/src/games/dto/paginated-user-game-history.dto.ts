import { ApiProperty } from "@nestjs/swagger";
import { PaginationMetaDto } from "./pagination-meta.dto";

export class PaginatedUserGameHistoryDto {
	@ApiProperty({
		description:
			"History rows; shape depends on game (football: blueScore, redScore, isWinner; exploding-kittens: score, players_count, isWinner, game_results)",
		type: "array",
		items: { type: "object", additionalProperties: true },
	})
	data: Array<Record<string, unknown>>;

	@ApiProperty({ type: () => PaginationMetaDto })
	meta: PaginationMetaDto;
}
