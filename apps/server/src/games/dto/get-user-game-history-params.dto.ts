import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsIn, IsInt } from "class-validator";
import {
	GAME_ROUTE_SLUGS,
	type GameRouteSlug,
} from "./get-game-result-params.dto";

export class GetUserGameHistoryParamsDto {
	@ApiProperty({ enum: GAME_ROUTE_SLUGS })
	@IsIn(GAME_ROUTE_SLUGS)
	game: GameRouteSlug;

	@ApiProperty()
	@Type(() => Number)
	@IsInt()
	userId: number;
}
