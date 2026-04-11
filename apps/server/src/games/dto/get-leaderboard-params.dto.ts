import { ApiProperty } from "@nestjs/swagger";
import { IsIn } from "class-validator";
import {
	GAME_ROUTE_SLUGS,
	type GameRouteSlug,
} from "./get-game-result-params.dto";

export class GetLeaderboardParamsDto {
	@ApiProperty({ enum: GAME_ROUTE_SLUGS })
	@IsIn(GAME_ROUTE_SLUGS)
	game: GameRouteSlug;
}
