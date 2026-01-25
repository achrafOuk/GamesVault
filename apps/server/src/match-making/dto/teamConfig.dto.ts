import { ApiExtraModels, ApiProperty, getSchemaPath } from "@nestjs/swagger";
import { ExplosionKittensConfigDto } from "./ExplosionKittensConfig.dt";
import { FootballConfigDto } from "./FootballConfig.dto";

@ApiExtraModels(FootballConfigDto, ExplosionKittensConfigDto)
export class TeamConfigBodyDto {
  @ApiProperty({
    oneOf: [
      { $ref: getSchemaPath(FootballConfigDto) },
      { $ref: getSchemaPath(ExplosionKittensConfigDto) },
    ],
  })
  config: FootballConfigDto | ExplosionKittensConfigDto;
}