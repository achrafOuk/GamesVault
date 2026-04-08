import { ApiProperty } from '@nestjs/swagger';
import { ChatMessageDto } from './chat-message.dto';

export class ChatMessagesResponseDto {
    @ApiProperty({ description: 'List of messages', type: [ChatMessageDto] })
    messages: ChatMessageDto[];

    @ApiProperty({ description: 'Total number of messages', example: 100 })
    total: number;

    @ApiProperty({ description: 'Current page number', example: 1 })
    page: number;

    @ApiProperty({ description: 'Number of messages per page', example: 50 })
    limit: number;

    @ApiProperty({ description: 'Total number of pages', example: 2 })
    totalPages: number;
}
