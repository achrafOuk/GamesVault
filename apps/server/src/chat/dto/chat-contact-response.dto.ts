import { ApiProperty } from '@nestjs/swagger';

export class ChatContactResponseDto {
  @ApiProperty({ example: 12 })
  id!: number;

  @ApiProperty({ example: 'John' })
  firstName!: string;


  @ApiProperty({ example: 'Doe' })
  lastName!: string;

  @ApiProperty({ example: 'johnny' })
  nickname!: string;

  @ApiProperty({ example: 'https://cdn.example.com/avatar.png' })
  profilePic!: string;

  @ApiProperty({ example: true })
  isOnline!: boolean;
}
