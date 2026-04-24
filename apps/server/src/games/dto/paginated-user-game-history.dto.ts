import { ApiExtraModels, ApiProperty, getSchemaPath } from "@nestjs/swagger";
import { PaginationMetaDto } from "./pagination-meta.dto";
import {
	UserExplodingKittensGameHistoryRowDto,
	UserFootballGameHistoryRowDto,
} from "./user-game-history-rows.dto";

@ApiExtraModels(
	UserFootballGameHistoryRowDto,
	UserExplodingKittensGameHistoryRowDto,
)
export class PaginatedUserGameHistoryDto {
	@ApiProperty({
		description:
			"History rows; shape depends on game (football rows or exploding-kittens rows).",
		type: "array",
		items: {
			oneOf: [
				{ $ref: getSchemaPath(UserFootballGameHistoryRowDto) },
				{ $ref: getSchemaPath(UserExplodingKittensGameHistoryRowDto) },
			],
		},
	})
	data:
		| UserFootballGameHistoryRowDto[]
		| UserExplodingKittensGameHistoryRowDto[];

	@ApiProperty({ type: () => PaginationMetaDto })
	meta: PaginationMetaDto;
}
