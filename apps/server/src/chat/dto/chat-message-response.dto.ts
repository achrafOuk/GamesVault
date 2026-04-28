import { ApiProperty } from '@nestjs/swagger';

export class ChatMessageResponseDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Hello' })
  content!: string;

  @ApiProperty({ example: '2026-04-23T10:00:00.000Z' })
  sendAt!: Date;

  @ApiProperty({ example: false })
  isMine!: boolean;
}
