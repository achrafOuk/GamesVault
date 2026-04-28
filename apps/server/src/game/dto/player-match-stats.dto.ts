import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class PlayerMatchStatsDto {
  @ApiProperty()
  @Type(() => Number)
  id: number;

  @ApiProperty()
  @Type(() => Number)
  userId: number;

  @ApiProperty()
  nickname: string;

  @ApiProperty({ enum: ['red', 'blue'] })
  team: 'red' | 'blue';

  @ApiProperty()
  @Type(() => Number)
  goals: number;

  @ApiProperty()
  @Type(() => Number)
  assists: number;
}
