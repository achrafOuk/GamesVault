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

@Injectable()
export class InviteService {
  constructor(
    @Inject(forwardRef(() => TeamService))
    private readonly teamService: TeamService,
    private readonly userService: UsersService,
    @Inject(forwardRef(() => MatchmakingGateway))
    private readonly matchMakingGateway: MatchmakingGateway,
  ) {}

  /* ---------- Private Validators ---------- */

  private async getValidTeamForAction(
    teamId: TeamDto['id'],
  ): Promise<TeamDto> {
    const team = this.teamService.getTeamById(teamId);
    if (!team) {
      throw new NotFoundException('team does not exist');
    }
    if (team.searchingForMatch) {
      throw new UnauthorizedException(
        'the team is already in the matchmaking system',
      );
    }
    return team;
  }

  private async validateUserExists(userId: User['id']): Promise<User> {
    const user = await this.userService.findOne(userId);
    if (!user) {
      throw new NotFoundException('user does not exist');
    }
    return user;
  }

  private async validateCanInvite(
    team: TeamDto,
    inviter: User,
    invited: User,
    inviterTeam: TeamDto | null,
  ): Promise<void> {
    if (invited.id === inviter.id) {
      throw new UnauthorizedException('you cannot invite yourself');
    }
    if (!inviterTeam) {
      throw new UnauthorizedException('you are not in a team');
    }
    if (inviterTeam.id !== team.id) {
      throw new UnauthorizedException('you cannot invite from another team');
    }
    const invitedTeam = await this.teamService.getUserTeam(+invited.id);
    if (invitedTeam) {
      throw new UnauthorizedException('user already in a team');
    }
  }

  private async emitTeamChange(team: TeamDto | null): Promise<void> {
    if (team) {
      await this.matchMakingGateway.handleTeamChange(team);
    }
  }

  /* ---------- Public Methods ---------- */

  public async inviteUser(
    inviterId: User['id'],
    invitedId: User['id'],
    teamId: TeamDto['id'],
  ): Promise<void> {
    const team = await this.getValidTeamForAction(teamId);
    const inviter = await this.validateUserExists(inviterId);
    const invited = await this.validateUserExists(invitedId);
    const inviterTeam = await this.teamService.getUserTeam(+inviter.id);

    await this.validateCanInvite(team, inviter, invited, inviterTeam);
    await this.teamService.addInvitationToTeam(invited.id, team.id);
    await this.matchMakingGateway.handleInviteUser(inviter, invited, team);
  }

  public async acceptInvite(
    playerId: User['id'],
    teamId: TeamDto['id'],
  ): Promise<TeamDto> {
    const team = await this.getValidTeamForAction(teamId);
    if (!this.teamService.isPlayerInvitedToTeam(playerId, teamId)) {
      throw new NotFoundException('player was not invited to this team');
    }
    const updated = this.teamService.acceptInvitation(playerId, teamId);
    await this.emitTeamChange(updated);
    return updated;
  }

  public async declineInvite(
    playerId: User['id'],
    teamId: TeamDto['id'],
  ): Promise<void> {
    const team = await this.getValidTeamForAction(teamId);
    if (!this.teamService.isPlayerInvitedToTeam(playerId, teamId)) {
      throw new NotFoundException('player was not invited to this team');
    }
    const updated = this.teamService.removeInvitationFromTeam(
      playerId,
      teamId,
    );
    await this.emitTeamChange(updated);
  }

  public async leaveTeam(
    userId: User['id'],
    teamId: TeamDto['id'],
  ): Promise<void> {
    const team = this.teamService.getTeamById(teamId);
    if (!team) {
      throw new NotFoundException('team does not exist');
    }

    if (this.teamService.isPlayerInvitedToTeam(userId, teamId)) {
      const updated = this.teamService.removeInvitationFromTeam(userId, teamId);
      await this.emitTeamChange(updated);
      return;
    }

    if (!this.teamService.isPlayerInTeam(userId, teamId)) {
      return;
    }

    const updated = this.teamService.removePlayerFromTeam(userId, teamId);
    await this.emitTeamChange(updated);
  }
}
