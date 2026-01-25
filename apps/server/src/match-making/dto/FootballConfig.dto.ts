import { ApiProperty, } from '@nestjs/swagger';

export class FootballConfigDto {
  @ApiProperty({ enum: ['football'] })
  game_type: 'football';

  @ApiProperty()
  size: number;

  @ApiProperty()
  time: number;
}