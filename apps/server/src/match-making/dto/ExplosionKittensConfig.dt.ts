import { ApiProperty, } from '@nestjs/swagger';

export class ExplosionKittensConfigDto {
  @ApiProperty({ enum: ['explosion_kittens'] })
  game_type: 'explosion_kittens';

  @ApiProperty()
  size: number;
}