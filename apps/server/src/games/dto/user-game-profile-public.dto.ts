import { ApiProperty } from "@nestjs/swagger";

export class UserGameProfilePublicDto {
	@ApiProperty()
	nickname: string;

	@ApiProperty({ nullable: true, description: "Profile picture URL" })
	profilePic: string | null;

	@ApiProperty()
	level: number;

	@ApiProperty()
	xp: number;

	@ApiProperty({
		description: "XP needed to reach the next level",
	})
	xpToNextLevel: number;
}

