import {
    Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Post,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import { MatchMakingService, Player, Team } from './match-making.service';
import express from 'express';
import { UsersService } from 'src/users/users.service';

import {
  ApiTags,
  ApiCookieAuth,
  ApiParam,
  ApiOkResponse,
  ApiUnauthorizedResponse,
  ApiNotFoundResponse,
} from '@nestjs/swagger';


/* ===================== DTOs ===================== */
import { ApiProperty, ApiExtraModels, getSchemaPath } from '@nestjs/swagger';

/* ---- Player DTO (minimal, adjust if needed) ---- */
export class PlayerDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  username: string;

  @ApiProperty()
  isLeader: boolean;

  @ApiProperty({ enum: ['pending', 'accepted'] })
  status: 'pending' | 'accepted';
}

/* ---- Config DTOs (discriminated union) ---- */
export class FootballConfigDto {
  @ApiProperty({ enum: ['football'] })
  game_type: 'football';

  @ApiProperty()
  size: number;

  @ApiProperty()
  time: number;
}

export class ExplosionKittensConfigDto {
  @ApiProperty({ enum: ['explosion_kittens'] })
  game_type: 'explosion_kittens';

  @ApiProperty()
  size: number;
}

/* ---- Team DTO ---- */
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




export class SuccessResponseDto {
  @ApiProperty({ example: true })
  success: boolean;
}

/* ===================== Controller ===================== */

@ApiTags('Match Making')
@ApiCookieAuth('access_token')
@Controller('match-making')
export class MatchMakingController {
  constructor(
    private readonly matchMakingService: MatchMakingService,
    private readonly userService: UsersService,
  ) {}

  @Get(':game')
  @ApiParam({
    name: 'game',
    example: 'pong',
    description: 'Game type used for matchmaking',
  })
  @ApiOkResponse({ type: TeamDto })
  @ApiUnauthorizedResponse({ description: 'User not authenticated' })
  public async getTeam(
    @Req() req: express.Request,
    @Param('game') game: Team['config']['game_type'],
  ) {
    const id: string | undefined = req.cookies.access_token;
    if (!id) {
      throw new UnauthorizedException('you need to login');
    }

    const team = await this.matchMakingService.getTeamOrCreateNewOne(+id, game);
    return team;
  }

  @Post('/invite/:invitedId')
  @ApiParam({
    name: 'invitedId',
    example: 42,
    description: 'User ID to invite',
  })
  @ApiOkResponse({ type: SuccessResponseDto })
  @ApiUnauthorizedResponse()
  @ApiNotFoundResponse()
  public async inviteUser(
    @Req() req: express.Request,
    @Param('invitedId') invitedId: number,
  ) {
    const id: string | undefined = req.cookies.access_token;
    if (!id) {
      throw new UnauthorizedException('you need to login');
    }
    const inviterId = Number(id);
    // check if the inviter user exists
    const inviter = await this.userService.findOneById(inviterId);
    if (!inviter) {
      throw new NotFoundException('user does not exist');
    }
    // check if the invited user exists
    const invited = await this.userService.findOneById(invitedId);
    if (!invited) {
      throw new NotFoundException('invited user does not exist');
    }
    // check if team exists
    const team = await this.matchMakingService.getTeam(inviter.id);
    if (!team) {
      throw new UnauthorizedException('you are not in a team');
    }
    // check if user has a team
    const invitedTeam = await this.matchMakingService.getTeam(invitedId);
    if (invitedTeam) {
      throw new UnauthorizedException('user already in a team');
    }
    team.players.push({ ...invited, isLeader: false, status: 'pending' });
    // TODO: need to send data using ws
    return { success: true };
  }

  @Post('/invite/:teamId/accept')
  @ApiParam({ name: 'teamId', example: 10 })
  @ApiOkResponse({ type: SuccessResponseDto })
  @ApiUnauthorizedResponse()
  public async acceptInviteUser(
    @Req() req: express.Request,
    @Param('teamId') teamId: number,
  ) 
  {
    const id: string | undefined = req.cookies.access_token;
    if (!id) {
      throw new UnauthorizedException('you need to login');
    }
    this.matchMakingService.acceptInvite(+id, teamId);
  }

  @Post('/invite/:teamId/decline')
  @ApiParam({ name: 'teamId', example: 10 })
  @ApiOkResponse({ type: SuccessResponseDto })
  @ApiUnauthorizedResponse()
  public declineInviteUser(
    @Req() req: express.Request,
    @Param('teamId') teamId: number,
  ) {
    const id: string | undefined = req.cookies.access_token;
    if (!id) {
      throw new UnauthorizedException('you need to login');
    }
    this.matchMakingService.declineInvite(+id, teamId);
    // TODO: need to send data using ws
  }

  @Post('/leave/:teamId')
  @ApiParam({ name: 'teamId', example: 10 })
  @ApiOkResponse({ type: SuccessResponseDto })
  @ApiUnauthorizedResponse()
  public leaveTeam(@Param('teamId') teamId: number, @Req() req: express.Request) 
  {
    const id: string | undefined = req.cookies.access_token;
    if (!id) {
      throw new UnauthorizedException('you need to login');
    }
    this.matchMakingService.leaveTeam(+id, teamId);
    // TODO: need to send data using ws
  }

  @Post('/config/:teamId')
  public updateTeamConfig(@Param('teamId') teamId: number, @Body() config: any, @Req() req: express.Request)
  {
    const id: string | undefined = req.cookies.access_token;
    if (!id) {
      throw new UnauthorizedException('you need to login');
    }
    const inviterId = Number(id);
    this.matchMakingService.updateTeamConfig(+id, teamId, config);
  }


}
