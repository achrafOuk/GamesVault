import { ApiProperty } from "@nestjs/swagger";
import { GameType } from "src/games/entities/game-type.enum";

export class GameTypeDto {
  @ApiProperty({
    example: 'football',
    enum: GameType,
  })
  game_type: GameType;
}