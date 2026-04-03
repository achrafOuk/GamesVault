import { ApiExtraModels, ApiProperty, getSchemaPath } from "@nestjs/swagger";
// import { ExplosionKittensConfigDto } from "./ExplosionKittensConfig.dto";
// import { FootballConfigDto } from "./FootballConfig.dto";
// import { IsGameConfig } from "../decorators/IsGameConfig.decorator";

import { ExplosionKittensConfigDto } from "./ExplosionKittensConfig.dto";
import { FootballConfigDto } from "./FootballConfig.dto";
import { IsGameConfig } from "../decorators/IsGameConfig.decorator";

@ApiExtraModels(FootballConfigDto, ExplosionKittensConfigDto)
export class TeamConfigBodyDto {
	@ApiProperty({
		oneOf: [
			{ $ref: getSchemaPath(FootballConfigDto) },
			{ $ref: getSchemaPath(ExplosionKittensConfigDto) },
		],
	})
	@IsGameConfig({
		explosion_kittens: ExplosionKittensConfigDto,
		football: FootballConfigDto,
	})
	config: FootballConfigDto | ExplosionKittensConfigDto;
}
