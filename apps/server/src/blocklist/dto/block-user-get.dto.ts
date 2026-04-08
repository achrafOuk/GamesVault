import { ApiProperty } from "@nestjs/swagger";

export class BlockUserGetDto {
    @ApiProperty()
    id: number;

    @ApiProperty()
    firstName: string;

    @ApiProperty()
    lastName: string;

    @ApiProperty()
    email: string;

    @ApiProperty()
    nickname: string;

    @ApiProperty()
    profilePic: string;

    @ApiProperty()
    blocked_at: Date;
}