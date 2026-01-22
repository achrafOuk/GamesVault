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
  ApiOperation,
  ApiBody,
  ApiBadRequestResponse,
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
  @ApiOperation({ summary: 'Get or create a team for a game' })
  @ApiParam({
    name: 'game',
    example: 'football',
    description: 'Game type',
  })
  @ApiOkResponse({
    description: 'Team retrieved or created',
    type: TeamDto,
  })
  @ApiUnauthorizedResponse({ description: 'User not authenticated' })
  @ApiNotFoundResponse({ description: 'User not found' })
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
  @ApiOperation({ summary: 'Invite a user to your team' })
  @ApiParam({
    name: 'invitedId',
    example: 42,
    description: 'User ID to invite',
  })
  @ApiOkResponse({
    description: 'Invite sent successfully',
    type: SuccessResponseDto,
  })
  @ApiUnauthorizedResponse({
    description: 'Not authenticated or invalid invite',
  })
  @ApiUnauthorizedResponse({
    description: 'Not authenticated or invalid invite',
  })
  @ApiNotFoundResponse({
    description: 'Inviter or invited user not found',
  })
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
    const inviter = await this.userService.findOne(inviterId);
    if (!inviter) {
      throw new NotFoundException('user does not exist');
    }
    // check if the invited user exists
    console.log('Invited ID:', typeof invitedId);
    const invited = await this.userService.findOne(+invitedId);
    if (!invited) {
      throw new NotFoundException('invited user does not exist');
    }
    if (invited.id === inviter.id) {
      throw new UnauthorizedException('you cannot invite yourself');
    }
    // check if team exists
    const team = await this.matchMakingService.getTeam(+inviter.id);
    console.log('Team:', team);
    if (!team) {
      throw new UnauthorizedException('you are not in a team');
    }
    // check if user has a team
    const invitedTeam = await this.matchMakingService.getTeam(+invitedId);
    if (invitedTeam) {
      throw new UnauthorizedException('user already in a team');
    }
    team.players.push({ ...invited, isLeader: false, status: 'pending', username: "" });
    // TODO: need to send data using ws
    return { success: true };
  }

  
@Post('/invite/:teamId/accept')
@ApiOperation({ summary: 'Accept a team invitation' })
@ApiParam({ name: 'teamId', example: 10 })
@ApiOkResponse({
  description: 'Invitation accepted',
  type: SuccessResponseDto,
})
@ApiUnauthorizedResponse({ description: 'Not authenticated or invalid team' })
@ApiNotFoundResponse({ description: 'Team or invitation not found' })

  public async acceptInviteUser(
    @Req() req: express.Request,
    @Param('teamId') teamId: number,
  ) 
  {
    const id: string | undefined = req.cookies.access_token;
    if (!id) {
      throw new UnauthorizedException('you need to login');
    }
    await this.matchMakingService.acceptInvite(+id, +teamId);
    return { success: true };
  }

  @Post('/invite/:teamId/decline')
  @ApiOperation({ summary: 'Decline a team invitation' })
  @ApiParam({ name: 'teamId', example: 10 })
  @ApiOkResponse({
    description: 'Invitation declined',
    type: SuccessResponseDto,
  })
  @ApiUnauthorizedResponse({ description: 'Not authenticated or invalid team' })
  @ApiNotFoundResponse({ description: 'Team or invitation not found' })
  public async declineInviteUser(
    @Req() req: express.Request,
    @Param('teamId') teamId: number,
  ) {
    const id: string | undefined = req.cookies.access_token;
    if (!id) {
      throw new UnauthorizedException('you need to login');
    }
    await this.matchMakingService.declineInvite(+id, +teamId);
    // TODO: need to send data using ws
    return { success: true };
  }

  @Post('/leave/:teamId')
  @ApiOperation({ summary: 'Leave a team' })
  @ApiParam({ name: 'teamId', example: 10 })
  @ApiOkResponse({
    description: 'Left the team successfully',
    type: SuccessResponseDto,
  })
  @ApiUnauthorizedResponse({ description: 'Not authenticated or not in team' })
  @ApiNotFoundResponse({ description: 'Team not found' })

  public async leaveTeam(@Param('teamId') teamId: number, @Req() req: express.Request) 
  {
    const id: string | undefined = req.cookies.access_token;
    if (!id) {
      throw new UnauthorizedException('you need to login');
    }
    await this.matchMakingService.leaveTeam(+id, +teamId);
    return { success: true };
    // TODO: need to send data using ws
  }

  @Post('/config/:teamId')
  @ApiOperation({ summary: 'Update team configuration (leader only)' })
  @ApiParam({
    name: 'teamId',
    example: 10,
    description: 'Team ID',
  })
  @ApiBody({ type: TeamConfigBodyDto })
  @ApiOkResponse({
  description: 'Team configuration updated',
  schema: {
    oneOf: [
      { $ref: getSchemaPath(FootballConfigDto) },
      { $ref: getSchemaPath(ExplosionKittensConfigDto) },
    ],
  },
})
@ApiUnauthorizedResponse({
  description: 'Not authenticated or not team leader',
})
@ApiNotFoundResponse({
  description: 'Team not found',
})
@ApiBadRequestResponse({
  description: 'Invalid configuration',
})
  public updateTeamConfig(@Param('teamId') teamId: number, @Body() body: TeamConfigBodyDto, @Req() req: express.Request)
  {
    const id: string | undefined = req.cookies.access_token;
    if (!id) {
      throw new UnauthorizedException('you need to login');
    }
    const inviterId = Number(id);
    this.matchMakingService.updateTeamConfig(+id, teamId, body.config);
  }
}
