import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import { TeamService } from './services/team.service';
import { InviteService } from './services/invite.service';
import { ExplodingkittensService } from 'src/explodingkittens/explodingkittens.service';

/* ===================== DTOs ===================== */
import {
  ApiBearerAuth,
  ApiBody,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiProperty,
  ApiTags,
  ApiUnauthorizedResponse,
  getSchemaPath,
} from '@nestjs/swagger';
import { TeamDto } from './dto/team.dto';
import { TeamConfigBodyDto } from './dto/teamConfig.dto';
import { FootballConfigDto } from './dto/FootballConfig.dto';
import { ExplosionKittensConfigDto } from './dto/ExplosionKittensConfig.dto';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';
import type { Request } from 'express';
import { UsersSessionService } from '../users/users-session.service';
import { DEFAULT_EXPLOADING_KITTENS_CONFIG, DEFAULT_FOOTBALL_CONFIG } from './constants';
import { GameTypeDto } from './dto/gameType.dto';






export class SuccessResponseDto {
  @ApiProperty({ example: true })
  success: boolean;
}

@Controller('match-making')
@ApiTags('match-making')
@ApiBearerAuth()
export class MatchMakingController {
  constructor(
    private readonly teamService: TeamService,
    private readonly inviteService: InviteService,
    private readonly userSessionService: UsersSessionService,
    private readonly explodingKittensService: ExplodingkittensService,
  ) {}

  private async checkUserNotInGameOrMatchmaking(userId: number) {
    const team = await this.teamService.getUserTeam(userId);
    if (team) {
      throw new UnauthorizedException('you are already in a team or matchmaking');
    }
    const userSession = this.userSessionService.getUserSession(userId);
    if (userSession?.roomId != null) {
      throw new UnauthorizedException('you are already in a game');
    }
    const explodingRoomId = this.explodingKittensService.getPlayerRoom(userId);
    if (explodingRoomId != null) {
      throw new UnauthorizedException('you are already in a game');
    }
  }

  @Post('/create-team')
  @ApiBody({
    schema: {
      oneOf: [
        { $ref: getSchemaPath(FootballConfigDto) },
        { $ref: getSchemaPath(ExplosionKittensConfigDto) },
      ],
    },
  })
  @ApiOkResponse({
    description: 'Team created',
    type: TeamDto,
  })
  @ApiBody({ type: GameTypeDto })
  public async getTeam(
    @CurrentUser() user: { id: number },
    @Body() body: GameTypeDto,
  ) {
    const userId = user.id;
    await this.checkUserNotInGameOrMatchmaking(userId);
    const config: TeamDto['config'] = body.game_type === 'football' ? DEFAULT_FOOTBALL_CONFIG : DEFAULT_EXPLOADING_KITTENS_CONFIG;
    return await this.teamService.createTeam(userId, config);
  }

  @Get('/team')
  @ApiOperation({ summary: 'Get current user team' })
  @ApiOkResponse({
    description: 'Current user team',
    type: TeamDto,
  })
  public async fetchTeam(@CurrentUser() user: { id: number }) {
    try {
      let team = await this.teamService.getUserTeam(user.id);
      const user_session = this.userSessionService.getUserSession(user.id);
      if (team) {
        return team;
      }
      ////////console.log('team:', user_session?.teamId);
      if (user_session?.teamId != null) {
        let result = await this.teamService.getUserTeam(user.id);
        return result;
      }
    } catch {
      return null;
    }
    return null;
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
    @Req() req: Request,
    @Param('invitedId') invitedId: number,
  ) {
    const inviterId = req.user.id;
    const team = await this.teamService.getUserTeam(inviterId);
    if (!team) {
      throw new UnauthorizedException('you are not in a team');
    }
    await this.inviteService.inviteUser(req.user.id, invitedId, team.id);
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
    await this.checkUserNotInGameOrMatchmaking(userId);
    await this.inviteService.acceptInvite(userId, +teamId);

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
    await this.inviteService.declineInvite(userId, +teamId);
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
    await this.inviteService.leaveTeam(userId, +teamId);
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
  public updateTeamConfig(
    @Param('teamId') teamId: number,
    @Body() body: TeamConfigBodyDto,
    @CurrentUser() user: { id: number },
  ) {
    const userId = user.id;
    // if (!userId) {
    //   throw new UnauthorizedException('you need to login');
    // }
    console.log('update', body);
    this.teamService.updateTeamConfig(userId, teamId, body.config);
  }
}
