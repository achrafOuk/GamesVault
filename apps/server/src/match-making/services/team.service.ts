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
  isPlayerTeamLeader
} from '../match-making.utils';
import { MatchmakingGateway } from '../matchmaking.gateway';
import { TeamPlayerService } from './team-player.service';
import { TeamStateService } from './team-state.service';

@Injectable()
export class TeamService {
  private readonly matchmaking_queue: Map<number, TeamDto> = new Map();
  private teamId = 0;

  constructor(
    private readonly userService: UsersService,
    private readonly userSessionService: UsersSessionService,
    @Inject(forwardRef(() => MatchmakingGateway))
    private readonly matchmakingGateway: MatchmakingGateway,
    @Inject(forwardRef(() => TeamPlayerService))
    private readonly teamPlayerService: TeamPlayerService,
    @Inject(forwardRef(() => TeamStateService))
    private readonly teamStateService: TeamStateService,
  ) {}

  /* ---------- Getters ---------- */

  private get teams(): TeamDto[] {
    return Array.from(this.matchmaking_queue.values());
  }

  public async getUserTeam(userId: User['id']): Promise<TeamDto | null> {
    const user_session = this.userSessionService.getUserSession(userId);
    ////////console.log('user id:', userId)
    if (!user_session || user_session.teamId === null) return null;
    return this.getTeamById(user_session.teamId);
  }

  public getTeamById(teamId: TeamDto['id']): TeamDto | null {
    return this.matchmaking_queue.get(+teamId) || null;
  }

  public getAllTeamsSearchForMatch(): TeamDto[] {
    return this.teams.filter((team: TeamDto) => team.searchingForMatch);
  }

  /* ---------- Team Lifecycle ---------- */

  public async createTeam(
    userId: User['id'],
    config: TeamDto['config'],
  ): Promise<TeamDto> {
    const user = await this.userService.findOne(userId);
    if (!user) throw new NotFoundException('user does not exist');

    const newTeam: TeamDto = {
      id: this.teamId++,
      players: [
        {
          id: user.id,
          username: user.nickname || user.firstName,
          isLeader: true,
          status: 'ready',
          imgUrl: user.profilePic,
        },
      ],
      invitedPlayers: [],
      config,
      searchingForMatch: false,
    };

    this.matchmaking_queue.set(newTeam.id, newTeam);
    this.userSessionService.setUserTeam(userId, newTeam.id);
    return newTeam;
  }

  public async addToTeam(
    userId: User['id'],
    teamId: TeamDto['id'],
    options?: { status?: 'ready' | 'pending' | 'unready'; isLeader?: boolean },
  ): Promise<void> {
    return this.teamPlayerService.addToTeam(userId, teamId, options);
  }

  public removeTeam(teamId: TeamDto['id']): void {
    const team = this.getTeamById(teamId);
    if (team) {
      team.players.map((p) => this.userSessionService.setUserTeam(p.id, null));
      console.log('before remove:');
    for( const [key, value] of this.matchmaking_queue)
      {
        console.log(`elm:${value.id}`, value.players, value.searchingForMatch);
      }
      this.matchmaking_queue.delete(teamId);
      //////console.log(`team removed: ${teamId} size:`, this.matchmaking_queue.size);
    }
  }

  /* ---------- Team Configuration ---------- */

  public updateTeamConfig(
    userId: User['id'],
    teamId: TeamDto['id'],
    config: TeamDto['config'],
  ): TeamDto {
    const team = this.getTeamById(teamId);
    if (!team) {
      throw new NotFoundException('team does not exist');
    }

    if (!isPlayerInTeam(userId, team)) {
      throw new UnauthorizedException('user does not exist in team');
    }

    if (!isPlayerTeamLeader(userId, team)) {
      throw new UnauthorizedException(
        'you cannot change the config of the team',
      );
    }

    if (config.size < team.players.length) {
      throw new UnauthorizedException(
        `cannot decrease team size below current player count (${team.players.length})`,
      );
    }

    team.players.forEach((player) => {
      if (player.status !== 'pending' && !player.isLeader) {
        player.status = 'unready';
      }
    });

    team.config = config;
    this.matchmakingGateway.handleTeamChange(team);
    return team;
  }

  /* ---------- Update Team ---------- */
  public setPlayerStatus(
    userId: User['id'],
    teamId: TeamDto['id'],
    status: PlayerDto['status'],
  ): TeamDto {
    return this.teamStateService.setPlayerStatus(userId, teamId, status);
  }

  /* ---------- Player Management (Delegated to TeamPlayerService) ---------- */

  public isPlayerInTeam(userId: User['id'], teamId: TeamDto['id']): boolean {
    return this.teamPlayerService.isPlayerInTeam(userId, teamId);
  }

  public async addInvitationToTeam(
    userId: User['id'],
    teamId: TeamDto['id'],
  ): Promise<void> {
    return this.teamPlayerService.addInvitationToTeam(userId, teamId);
  }

  public acceptInvitation(
    userId: User['id'],
    teamId: TeamDto['id'],
  ): TeamDto {
    return this.teamPlayerService.acceptInvitation(userId, teamId);
  }

  public removeInvitationFromTeam(
    userId: User['id'],
    teamId: TeamDto['id'],
  ): TeamDto {
    return this.teamPlayerService.removeInvitationFromTeam(userId, teamId);
  }

  public isPlayerInvitedToTeam(
    userId: User['id'],
    teamId: TeamDto['id'],
  ): boolean {
    return this.teamPlayerService.isPlayerInvitedToTeam(userId, teamId);
  }

  public removePlayerFromTeam(
    userId: User['id'],
    teamId: TeamDto['id'],
  ): TeamDto | null {
    return this.teamPlayerService.removePlayerFromTeam(userId, teamId);
  }

  public getPlayerFromTeam(
    teamId: TeamDto['id'],
    playerId: User['id'],
  ): PlayerDto | null {
    return this.teamPlayerService.getPlayerFromTeam(teamId, playerId);
  }

  public async setSearchForMatch(userId: PlayerDto['id'], status: boolean): Promise<TeamDto> {
    return this.teamStateService.setSearchForMatch(userId, status);
  }

  public isTeamInsideTheTeam(team: TeamDto, targetTeam: TeamDto): boolean {
    return this.teamStateService.isTeamInsideTheTeam(team, targetTeam);
  }
}
