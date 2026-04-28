import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { PlayerMatchStatsDto } from './player-match-stats.dto';

export class MatchDto {
  @ApiProperty()
  @Type(() => Number)
  id: number;

  @ApiProperty({ enum: ['red', 'blue', 'draw'] })
  winner: 'red' | 'blue' | 'draw';

  @ApiProperty()
  @Type(() => Number)
  blueScore: number;

  @ApiProperty()
  @Type(() => Number)
  redScore: number;

  @ApiProperty()
  @Type(() => Number)
  duration: number;

  @ApiProperty({ required: false, nullable: true })
  @Type(() => Number)
  mvpUserId?: number;

  @ApiProperty()
  playedAt: Date;

  @ApiProperty({ type: [PlayerMatchStatsDto] })
  playerStats: PlayerMatchStatsDto[];
}
