import { ApiProperty } from '@nestjs/swagger';

export class ChatMessageDto {
    @ApiProperty({ description: 'Message ID', example: 1 })
    id: number;

    @ApiProperty({ description: 'Message text', example: 'Hello!' })
    message: string;

    @ApiProperty({ description: 'Sender user ID', example: 1 })
    senderId: number;

    @ApiProperty({ description: 'Sender username', example: 'john_doe' })
    senderUsername: string;

    @ApiProperty({ description: 'Message creation timestamp', example: '2024-01-01T12:00:00.000Z' })
    createdAt: Date;

    @ApiProperty({ description: 'Whether the message has been read', example: false })
    read: boolean;
}
