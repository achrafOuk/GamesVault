import { ApiExtraModels, ApiProperty, getSchemaPath } from "@nestjs/swagger";
import { PlayerDto } from "./Player.dto";
import { FootballConfigDto } from "./FootballConfig.dto";
import { ExplosionKittensConfigDto } from "./ExplosionKittensConfig.dto";
import { Type } from "class-transformer";

@ApiExtraModels(FootballConfigDto, ExplosionKittensConfigDto)
export class TeamDto {
	@ApiProperty()
	@Type(() => Number)
	id: number;

	@ApiProperty({ type: () => PlayerDto, isArray: true })
	players: PlayerDto[];

	@ApiProperty({ type: () => PlayerDto, isArray: true })
	invitedPlayers: PlayerDto[];

	@ApiProperty({
		oneOf: [
			{ $ref: getSchemaPath(FootballConfigDto) },
			{ $ref: getSchemaPath(ExplosionKittensConfigDto) },
		],
	})
	config: FootballConfigDto | ExplosionKittensConfigDto;

	@ApiProperty()
	@Type(() => Boolean)
	searchingForMatch: boolean;
}
