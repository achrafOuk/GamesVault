import {  Controller, ForbiddenException, Get, NotFoundException, Param, Post, Req, Res, UnauthorizedException } from '@nestjs/common';
import { MatchMakingService, Player, Team} from './match-making.service';
import express from 'express';
import {  UsersService } from 'src/users/users.service';

@Controller('match-making')
export class MatchMakingController {
  constructor(
    private readonly matchMakingService: MatchMakingService,
    private readonly userService: UsersService,
  ) { }
  
  @Get(':game') // match-making/:game
  public async getTeam(@Req() req: express.Request, @Param('game') game: Team['config']['game_type']) {
    const id: string | undefined = req.cookies.access_token;
    if (!id) {
      throw new UnauthorizedException('you need to login');
    }
    let team = await this.matchMakingService.getTeamOrCreateNewOne(+id, game)
    return team;
  }

  @Get('/invite/:teamId')
  public async inviteUser(@Req() req: express.Request, @Param('teamId') teamId: number)
  {
    const id: string | undefined = req.cookies.access_token;
    if (!id) {
      throw new UnauthorizedException('you need to login');
    }
    const user = await this.userService.findOneById(+id);
    if (!user) {
      throw new NotFoundException('user does not exist');
    }
    let team = await this.matchMakingService.getTeam(+id)
    if (team)
    {
      throw new ForbiddenException('you already in a team');
    }
    this.matchMakingService.inviteUser(user, teamId);
    return {success: true};
  }

  @Post('/invite/:teamId/accept')
  public async acceptInviteUser(@Req() req: express.Request, @Param('teamId') teamId: number)
  {
  }

  @Post('/invite/:teamId/decline')
  public declineInviteUser(@Req() req: express.Request, @Param('teamId') teamId: number)
  {
  }

  @Post('/invite/:teamId/decline')
  public leaveTeam(@Param('teamId') teamId: number)
  {
  }
}
