import { ApiProperty } from "@nestjs/swagger";

export class AchievementDto {
	@ApiProperty()
	id: number;

	@ApiProperty()
	name: string;

	@ApiProperty()
	details: string;

	@ApiProperty()
	obtiened_at: Date | null;

	@ApiProperty()
	counter: number;

	@ApiProperty()
	condition: number;

	@ApiProperty()
	owned: boolean;
}
