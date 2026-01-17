import { Controller, Get, Param, Post } from '@nestjs/common';
import { MatchMakingService } from './match-making.service';

@Controller('match-making')
export class MatchMakingController {
  constructor(private readonly matchMakingService: MatchMakingService) { }

  @Get('/team')
  public getTeam()
  {
    // TODO: create a new team if none exists, and return it otherwise
  }

  @Get('/invite/:teamId')
  public inviteUser(@Param('teamId') teamId: number)
  {
  }

  @Post('/invite/:teamId/accept')
  public acceptInviteUser(@Param('teamId') teamId: number)
  {
  }

  @Post('/invite/:teamId/decline')
  public declineInviteUser(@Param('teamId') teamId: number)
  {
  }

  @Post('/invite/:teamId/decline')
  public leaveTeam(@Param('teamId') teamId: number)
  {
  }
}
