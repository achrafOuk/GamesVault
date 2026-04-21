import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsIn, IsInt } from "class-validator";

export const GAME_ROUTE_SLUGS = ["exploding-kittens", "football"] as const;
export type GameRouteSlug = (typeof GAME_ROUTE_SLUGS)[number];

export class GetGameResultParamsDto {
	@ApiProperty({ enum: GAME_ROUTE_SLUGS })
	@IsIn(GAME_ROUTE_SLUGS)
	game: GameRouteSlug;

	@ApiProperty()
	@Type(() => Number)
	@IsInt()
	roomId: number;
}
