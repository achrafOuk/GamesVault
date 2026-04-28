import { ApiProperty } from "@nestjs/swagger";

export class AchievementDto {
	@ApiProperty()
	id: number;

	@ApiProperty()
	name: string;

	@ApiProperty()
	details: string;

	@ApiProperty({ nullable: true })
	obtiened_at: Date;

	@ApiProperty()
	counter: number;

	@ApiProperty()
	condition: number;

	@ApiProperty()
	owned: boolean;
}
