import { ApiProperty, } from '@nestjs/swagger';

export class PlayerDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  username: string;

  @ApiProperty()
  isLeader: boolean;

  @ApiProperty({ enum: ['pending', 'accepted'] })
  status: 'pending' | 'accepted';
}