
import { 
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { MatchMakingService } from './match-making.service';
import { UsersService } from 'src/users/users.service';

import {
  ApiTags,
  ApiBearerAuth,
  ApiParam,
  ApiOkResponse,
  ApiUnauthorizedResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiBody,
  ApiBadRequestResponse,
} from '@nestjs/swagger';

/* ===================== DTOs ===================== */
import { ApiProperty, getSchemaPath } from '@nestjs/swagger';
import { TeamDto } from './dto/team.dto';
import { TeamConfigBodyDto } from './dto/teamConfig.dto';
import { FootballConfigDto } from './dto/FootballConfig.dto';
import { ExplosionKittensConfigDto } from './dto/ExplosionKittensConfig.dt';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';

export class SuccessResponseDto {
  @ApiProperty({ example: true })
  success: boolean;
}

/* ===================== Controller ===================== */
@Controller('match-making')
@ApiTags('match-making')
@ApiBearerAuth()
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
    @CurrentUser() user: { id: number },
    @Param('game') game: TeamDto['config']['game_type'],
  ) {
    const userId = user.id;
    if (!userId) {
      throw new UnauthorizedException('you need to login');
    }
    const team = await this.matchMakingService.getTeamOrCreateNewOne(userId, game);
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
  @ApiNotFoundResponse({
    description: 'Inviter or invited user not found',
  })
  public async inviteUser(
    @CurrentUser() user: { id: number },
    @Param('invitedId') invitedId: number,
  ) {
    const inviterId = user.id;
    if (!inviterId) {
      throw new UnauthorizedException('you need to login');
    }

    const inviter = await this.userService.findOne(inviterId);
    if (!inviter) {
      throw new NotFoundException('user does not exist');
    }

    const invited = await this.userService.findOne(+invitedId);
    if (!invited) {
      throw new NotFoundException('invited user does not exist');
    }

    if (invited.id === inviter.id) {
      throw new UnauthorizedException('you cannot invite yourself');
    }

    const team = await this.matchMakingService.getTeam(inviter.id);
    if (!team) {
      throw new UnauthorizedException('you are not in a team');
    }

    const invitedTeam = await this.matchMakingService.getTeam(+invitedId);
    if (invitedTeam) {
      throw new UnauthorizedException('user already in a team');
    }

    team.players.push({ ...invited, isLeader: false, status: 'pending', username: invited.firstName });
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
    @CurrentUser() user: { id: number },
    @Param('teamId') teamId: number,
  ) {
    const userId = user.id;
    if (!userId) {
      throw new UnauthorizedException('you need to login');
    }
    await this.matchMakingService.acceptInvite(userId, +teamId);
    // TODO: emit new team data using ws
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
    @CurrentUser() user: { id: number },
    @Param('teamId') teamId: number,
  ) {
    const userId = user.id;
    if (!userId) {
      throw new UnauthorizedException('you need to login');
    }
    await this.matchMakingService.declineInvite(userId, +teamId);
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
  public async leaveTeam(
    @Param('teamId') teamId: number,
    @CurrentUser() user: { id: number },
  ) {
    const userId = user.id;
    if (!userId) {
      throw new UnauthorizedException('you need to login');
    }
    await this.matchMakingService.leaveTeam(userId, +teamId);
    return { success: true };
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
  public updateTeamConfig(
    @Param('teamId') teamId: number,
    @Body() body: TeamConfigBodyDto,
    @CurrentUser() user: { id: number },
  ) {
    const userId = user.id;
    if (!userId) {
      throw new UnauthorizedException('you need to login');
    }
    this.matchMakingService.updateTeamConfig(userId, teamId, body.config);
  }
}
