import { ApiProperty } from '@nestjs/swagger';
import { OtherUserDto } from './other-user.dto';
import { LastMessageDto } from './last-message.dto';

export class UserChatDto {
    @ApiProperty({ description: 'Chat ID', example: 1 })
    id: number;

    @ApiProperty({ description: 'Other user in the chat', type: OtherUserDto })
    otherUser: OtherUserDto;

    @ApiProperty({ description: 'Last message in the chat', type: LastMessageDto, nullable: true })
    lastMessage: LastMessageDto | null;

    @ApiProperty({ description: 'Number of unread messages', example: 5 })
    unreadCount: number;
}

export class UserChatsResponseDto {
    @ApiProperty({ description: 'List of user chats', type: [UserChatDto] })
    chats: UserChatDto[];
}
