import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class UserStatsDto {
  @ApiProperty()
  @Type(() => Number)
  totalGoals: number;

  @ApiProperty()
  @Type(() => Number)
  totalAssists: number;

  @ApiProperty()
  @Type(() => Number)
  totalMatches: number;

  @ApiProperty()
  @Type(() => Number)
  wins: number;

  @ApiProperty()
  @Type(() => Number)
  mvpCount: number;
}
