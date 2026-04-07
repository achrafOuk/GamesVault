import { ApiProperty } from '@nestjs/swagger';

export class LastMessageDto {
    @ApiProperty({ description: 'Message ID', example: 1 })
    id: number;

    @ApiProperty({ description: 'Message text', example: 'Hello!' })
    message: string;

    @ApiProperty({ description: 'Message creation timestamp', example: '2024-01-01T12:00:00.000Z' })
    createdAt: Date;

    @ApiProperty({ description: 'Sender user ID', example: 1 })
    senderId: number;
}
