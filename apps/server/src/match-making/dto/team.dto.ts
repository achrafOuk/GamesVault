import {
  ApiTags,
  ApiCookieAuth,
  ApiParam,
  ApiOkResponse,
  ApiUnauthorizedResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiBody,
  ApiBadRequestResponse,
  ApiExtraModels,
  ApiProperty,
  getSchemaPath,
} from '@nestjs/swagger';
import { PlayerDto } from './Player.dto';
import { FootballConfigDto } from './FootballConfig.dto';
import { ExplosionKittensConfigDto } from './ExplosionKittensConfig.dt';

@ApiExtraModels(FootballConfigDto, ExplosionKittensConfigDto)
export class TeamDto {
  @ApiProperty()
  id: number;

  @ApiProperty({ type: () => PlayerDto, isArray: true })
  players: PlayerDto[];

  @ApiProperty({
    oneOf: [
      { $ref: getSchemaPath(FootballConfigDto) },
      { $ref: getSchemaPath(ExplosionKittensConfigDto) },
    ],
  })
  config: FootballConfigDto | ExplosionKittensConfigDto;
}