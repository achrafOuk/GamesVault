import { ApiProperty } from "@nestjs/swagger";
import { IsIn, IsInt, Max, Min } from "class-validator";

export class ExplosionKittensConfigDto {
	@ApiProperty({ enum: ["explosion_kittens"] })
	@IsIn(["explosion_kittens"])
	game_type: "explosion_kittens";

	@ApiProperty({ minimum: 2, maximum: 5 })
	@IsInt()
	@Min(2)
	@Max(5)
	size: number;
}
