import { ApiProperty } from '@nestjs/swagger';
import { OtherUserDto } from './other-user.dto';

export class ChatResponseDto {
    @ApiProperty({ description: 'Chat ID', example: 1 })
    id: number;

    @ApiProperty({ description: 'Other user in the chat', type: OtherUserDto })
    otherUser: OtherUserDto;
}
