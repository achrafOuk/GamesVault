import { ApiProperty } from "@nestjs/swagger";
import { PaginationMetaDto } from "./pagination-meta.dto";

export class LeaderboardEntryDto {
	@ApiProperty({ description: "User id" })
	id: number;

	@ApiProperty()
	nickname: string;

	@ApiProperty({ nullable: true, description: "Profile picture URL" })
	profilePic: string | null;

	@ApiProperty()
	level: number;

	@ApiProperty()
	xp: number;

	@ApiProperty({
		description: "Global rank on this game leaderboard (1 = highest)",
	})
	position: number;
}

export class PaginatedLeaderboardDto {
	@ApiProperty({ type: [LeaderboardEntryDto] })
	data: LeaderboardEntryDto[];

	@ApiProperty({ type: () => PaginationMetaDto })
	meta: PaginationMetaDto;
}
