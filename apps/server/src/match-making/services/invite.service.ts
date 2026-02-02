import {
    Injectable,
    NotFoundException,
    UnauthorizedException,
    Inject,
    forwardRef,
} from '@nestjs/common';
import { UsersService } from 'src/users/users.service';
import { User } from 'src/users/entities/user.entity';
import { TeamDto } from '../dto/team.dto';
import { TeamService } from './team.service';
import { MatchmakingGateway } from '../matchmaking.gateway';
import { isPlayerInTeam, getPlayerByTeamAndId } from '../match-making.utils';

@Injectable()
export class InviteService {
  constructor(
    private readonly teamService: TeamService,
    private readonly userService: UsersService,
    @Inject(forwardRef(() => MatchmakingGateway))
    private readonly matchMakingGateway: MatchmakingGateway,
  ) {}

  public async inviteUser(
    inviterId: User['id'],
    invitedId: User['id'],
    teamId: TeamDto['id'],
  ): Promise<void> {
    const team = this.teamService.getTeamById(teamId);
    if (!team) {
      throw new NotFoundException('team does not exist');
    }
    if (team.searchingForMatch)
    {
      throw new UnauthorizedException('the team is already in the matchmaking system');
    }

    // Validate inviter exists
    const inviter = await this.userService.findOne(inviterId);
    if (!inviter) {
      throw new NotFoundException('user does not exist');
    }

    // Validate invited user exists
    const invited = await this.userService.findOne(+invitedId);
    if (!invited) {
      throw new NotFoundException('invited user does not exist');
    }

    // Check if inviter is inviting themselves
    if (invited.id === inviter.id) {
      throw new UnauthorizedException('you cannot invite yourself');
    }

    // Check if inviter is in a team
    const inviterTeam = await this.teamService.getUserTeam(+inviter.id);
    if (!inviterTeam) {
      throw new UnauthorizedException('you are not in a team');
    }

    // Check if invited user is already in a team
    const invitedTeam = await this.teamService.getUserTeam(+invitedId);
    if (invitedTeam) {
      throw new UnauthorizedException('user already in a team');
    }

    // Add user to team with pending status
    await this.teamService.addToTeam(invited.id, team.id, {
      isLeader: false,
      status: 'pending',
    });

    // Send notification via WebSocket
    await this.matchMakingGateway.handleInviteUser(
      inviter,
      invited,
      inviterTeam,
    );
  }

  public async acceptInvite(
    playerId: User['id'],
    teamId: TeamDto['id'],
  ): Promise<TeamDto> {
    const userTeam = await this.teamService.getUserTeam(playerId);
    if (!userTeam || userTeam.id !== teamId) {
      throw new UnauthorizedException('You are not invited to this team');
    }

    const team = this.teamService.getTeamById(teamId);
    if (!team) {
      throw new NotFoundException('team does not exist');
    }
    if (team.searchingForMatch)
    {
      throw new UnauthorizedException('the team is already in the matchmaking system');
    }

    const teamPlayer = getPlayerByTeamAndId(team, playerId);
    if (!teamPlayer) {
      throw new NotFoundException('player was not invited to this team');
    }

    teamPlayer.status = 'accepted';

    // Emit event to all team members that player accepted
    this.matchMakingGateway.handleTeamChange(team);

    return team;
  }

  public async declineInvite(
    playerId: User['id'],
    teamId: TeamDto['id'],
  ): Promise<void> {
    const userTeam = await this.teamService.getUserTeam(playerId);
    if (!userTeam || userTeam.id !== teamId) {
      throw new UnauthorizedException('You are not invited to this team');
    }

    const team = this.teamService.getTeamById(teamId);
    if (!team) {
      throw new NotFoundException('team does not exist');
    }

    if (!isPlayerInTeam(playerId, team)) {
      throw new NotFoundException('player was not invited to this team');
    }

    // Remove player from team
    const updatedTeam = this.teamService.removePlayerFromTeam(playerId, teamId);

    // Emit event to remaining team members
    if (updatedTeam) {
      this.matchMakingGateway.handleTeamChange(updatedTeam);
    }
  }

  public async leaveTeam(
    userId: User['id'],
    teamId: TeamDto['id'],
  ): Promise<void> {
    const team = this.teamService.getTeamById(teamId);
    if (!team) {
      throw new NotFoundException('team does not exist');
    }

    if (!isPlayerInTeam(userId, team)) {
      return;
    }

    // Remove player and get updated team (or null if deleted)
    const updatedTeam = this.teamService.removePlayerFromTeam(userId, teamId);

    // Emit event to remaining team members if team still exists
    if (updatedTeam) {
      this.matchMakingGateway.handleTeamChange(updatedTeam);
    }
  }
}
