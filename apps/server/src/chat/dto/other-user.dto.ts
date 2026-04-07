import { ApiProperty } from '@nestjs/swagger';

export class OtherUserDto {
    @ApiProperty({ description: 'User ID', example: 1 })
    id: number;

    @ApiProperty({ description: 'Username', example: 'john_doe' })
    username: string;

    @ApiProperty({ description: 'Profile image URL', example: 'https://example.com/avatar.jpg', nullable: true })
    image: string | null;

    @ApiProperty({ description: 'Online status', example: true })
    isOnline: boolean;
}
