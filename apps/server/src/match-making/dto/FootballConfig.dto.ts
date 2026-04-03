import { ApiProperty } from "@nestjs/swagger";
import { IsIn, IsInt, Max, Min } from "class-validator";

export class FootballConfigDto {
	@ApiProperty({ enum: ["football"] })

	@IsIn(["football"])
	game_type: "football";

	@ApiProperty()
	@IsInt()
	@Min(1)
	@Max(5)
	size: number;

	@ApiProperty()
	@IsInt()
	@Min(1)
	@Max(5)
	time: number;
}
