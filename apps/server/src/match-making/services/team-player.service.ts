import {
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { UsersService } from 'src/users/users.service';
import { User } from 'src/users/entities/user.entity';
import { TeamDto } from '../dto/team.dto';
import { PlayerDto } from '../dto/Player.dto';
import { UsersSessionService } from 'src/users/users-session.service';
import {
  isPlayerInTeam,
  countAcceptedPlayers,
} from '../match-making.utils';
import { MatchmakingGateway } from '../matchmaking.gateway';
import { TeamService } from './team.service';

@Injectable()
export class TeamPlayerService {
  constructor(
    private readonly userService: UsersService,
    private readonly userSessionService: UsersSessionService,
    @Inject(forwardRef(() => MatchmakingGateway))
    private readonly matchmakingGateway: MatchmakingGateway,
    @Inject(forwardRef(() => TeamService))
    private readonly teamService: TeamService,
  ) {}

  /* ---------- Player Factory Helpers ---------- */

  private createPendingPlayer(user: User): PlayerDto {
    return {
      id: user.id,
      username: user.nickname || user.firstName,
      isLeader: false,
      status: 'pending',
      imgUrl: user.profilePic,
    };
  }

  private createActivePlayer(
    user: User,
    status: 'ready' | 'unready' = 'unready',
  ): PlayerDto {
    return {
      id: user.id,
      username: user.nickname || user.firstName,
      isLeader: false,
      status,
      imgUrl: user.profilePic,
    };
  }

  /* ---------- Team Access Helpers ---------- */

  private getTeamDirectly(teamId: TeamDto['id']): TeamDto | null {
    return this.teamService.getTeamById(teamId);
  }

  /* ---------- Player Membership Checks ---------- */

  public isPlayerInTeam(userId: User['id'], teamId: TeamDto['id']): boolean {
    const team = this.getTeamDirectly(+teamId);
    if (!team) return false;
    return isPlayerInTeam(userId, team);
  }

  public isPlayerInvitedToTeam(
    userId: User['id'],
    teamId: TeamDto['id'],
  ): boolean {
    const team = this.getTeamDirectly(+teamId);
    if (!team) return false;
    return team.invitedPlayers.some((p) => p.id === userId);
  }

  /* ---------- Invitation Management ---------- */

  public async addInvitationToTeam(
    userId: User['id'],
    teamId: TeamDto['id'],
  ): Promise<void> {
    const team = this.getTeamDirectly(teamId);
    if (!team) {
      throw new NotFoundException('team does not exist');
    }

    const user = await this.userService.findOne(userId);
    if (!user) {
      throw new NotFoundException('user does not exist');
    }

    if (isPlayerInTeam(userId, team)) {
      throw new UnauthorizedException('user already in team');
    }

    if (team.invitedPlayers.some((p) => p.id === userId)) {
      throw new UnauthorizedException('user is already invited to this team');
    }

    team.invitedPlayers.push(this.createPendingPlayer(user));
  }

  public acceptInvitation(
    userId: User['id'],
    teamId: TeamDto['id'],
  ): TeamDto {
    const team = this.getTeamDirectly(teamId);
    if (!team) {
      throw new NotFoundException('team does not exist');
    }

    const invitedIndex = team.invitedPlayers.findIndex((p) => p.id === userId);
    if (invitedIndex === -1) {
      throw new NotFoundException('player was not invited to this team');
    }

    const maxSize = team.config.size;
    if (team.players.length >= maxSize) {
      throw new UnauthorizedException('team is full');
    }

    const invitedPlayer = team.invitedPlayers.splice(invitedIndex, 1)[0];
    team.players.push({ ...invitedPlayer, status: 'unready' });
    this.userSessionService.setUserTeam(userId, teamId);
    return team;
  }

  public removeInvitationFromTeam(
    userId: User['id'],
    teamId: TeamDto['id'],
  ): TeamDto {
    const team = this.getTeamDirectly(teamId);
    if (!team) {
      throw new NotFoundException('team does not exist');
    }

    team.invitedPlayers = team.invitedPlayers.filter((p) => p.id !== userId);
    return team;
  }

  /* ---------- Team Membership Management ---------- */

  public async addToTeam(
    userId: User['id'],
    teamId: TeamDto['id'],
    {
      status = 'unready',
      isLeader = false,
    }: { status?: 'ready' | 'pending' | 'unready'; isLeader?: boolean } = {},
  ): Promise<void> {
    const team = this.getTeamDirectly(teamId);
    if (!team) {
      throw new NotFoundException('team does not exist');
    }
    const user = await this.userService.findOne(userId);
    if (!user) {
      throw new NotFoundException('user does not exist');
    }

    if (isPlayerInTeam(userId, team)) {
      return;
    }

    const maxSize = team.config.size;
    const accepted_players = team.players.filter((p) => p.status !== 'pending');
    if (accepted_players.length >= maxSize) {
      throw new UnauthorizedException('team is full');
    }

    team.players.push({
      id: userId,
      username: user.nickname || user.firstName,
      isLeader: isLeader,
      status: status,
      imgUrl: user.profilePic,
    });

    this.userSessionService.setUserTeam(userId, teamId);
  }

  public removePlayerFromTeam(
    userId: User['id'],
    teamId: TeamDto['id'],
  ): TeamDto | null {
    const team = this.getTeamDirectly(teamId);
    if (!team) {
      throw new NotFoundException('team does not exist');
    }

    const index = team.players.findIndex((p) => p.id === userId);
    if (index === -1) return team;

    const wasLeader = team.players[index].isLeader;
    team.players.splice(index, 1);

    // If no accepted players left, delete the team
    if (countAcceptedPlayers(team) === 0) {
      this.teamService.removeTeam(teamId);
      return null;
    }

    // If leader left, promote next player to leader
    if (wasLeader && team.players.length > 0) {
      team.players[0].isLeader = true;
    }

    this.userSessionService.setUserTeam(userId, null);
    return team;
  }

  public getPlayerFromTeam(
    teamId: TeamDto['id'],
    playerId: User['id'],
  ): PlayerDto | null {
    const team = this.getTeamDirectly(teamId);
    if (!team) return null;

    return (
      team.players.find((p) => p.id === playerId) ||
      team.invitedPlayers.find((p) => p.id === playerId) ||
      null
    );
  }
}
