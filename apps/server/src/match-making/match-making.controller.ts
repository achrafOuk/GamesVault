import {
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

import { ApiProperty } from '@nestjs/swagger';

/* ===================== DTOs ===================== */

export class PlayerDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'john_doe' })
  username: string;

  @ApiProperty({ example: false })
  isLeader: boolean;

  @ApiProperty({ example: 'pending', enum: ['pending', 'accepted'] })
  status: string;
}

export class TeamDto {
  @ApiProperty({ example: 10 })
  id: number;

  @ApiProperty({ example: 'pong' })
  game_type: string;

  @ApiProperty({ type: [PlayerDto] })
  players: PlayerDto[];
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
    const inviter = await this.userService.findOneById(inviterId);
    if (!inviter) {
      throw new NotFoundException('user does not exist');
    }

    const invited = await this.userService.findOneById(invitedId);
    if (!invited) {
      throw new NotFoundException('invited user does not exist');
    }

    const team = await this.matchMakingService.getTeam(inviter.id);
    if (!team) {
      throw new UnauthorizedException('you are not in a team');
    }

    const invitedTeam = await this.matchMakingService.getTeam(invitedId);
    if (invitedTeam) {
      throw new UnauthorizedException('user already in a team');
    }

    team.players.push({ ...invited, isLeader: false, status: 'pending' });
    return { success: true };
  }

  @Post('/invite/:teamId/accept')
  @ApiParam({ name: 'teamId', example: 10 })
  @ApiOkResponse({ type: SuccessResponseDto })
  @ApiUnauthorizedResponse()
  public async acceptInviteUser(
    @Req() req: express.Request,
    @Param('teamId') teamId: number,
  ) {}

  @Post('/invite/:teamId/decline')
  @ApiParam({ name: 'teamId', example: 10 })
  @ApiOkResponse({ type: SuccessResponseDto })
  @ApiUnauthorizedResponse()
  public declineInviteUser(
    @Req() req: express.Request,
    @Param('teamId') teamId: number,
  ) {}

  @Post('/leave/:teamId')
  @ApiParam({ name: 'teamId', example: 10 })
  @ApiOkResponse({ type: SuccessResponseDto })
  @ApiUnauthorizedResponse()
  public leaveTeam(@Param('teamId') teamId: number) {}
}
