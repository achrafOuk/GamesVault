import { ApiProperty } from "@nestjs/swagger";

export class UserGameStatDto {
	@ApiProperty()
	win: number;

	@ApiProperty()
	loss: number;

	@ApiProperty()
	played: number;

	@ApiProperty()
	xp: number;

	@ApiProperty()
	level: number;
} 