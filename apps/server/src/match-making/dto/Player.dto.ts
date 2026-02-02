import { ApiProperty, } from '@nestjs/swagger';

export class PlayerDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  username: string;

  @ApiProperty()
  isLeader: boolean;

  @ApiProperty({ enum: ['pending', 'unready', 'ready'] })
  status: 'pending' | 'unready' | 'ready';

  @ApiProperty()
  imgUrl: string;
}