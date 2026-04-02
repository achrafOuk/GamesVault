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
  isPlayerTeamLeader,
  getPlayerByTeamAndId,
  countAcceptedPlayers,
} from '../match-making.utils';
import { MatchmakingGateway } from '../matchmaking.gateway';

@Injectable()
export class TeamService {
  private readonly matchmaking_queue: Map<number, TeamDto> = new Map();
  private teamId = 0;

  constructor(
    private readonly userService: UsersService,
    private readonly userSessionService: UsersSessionService,
    @Inject(forwardRef(() => MatchmakingGateway))
    private readonly matchmakingGateway: MatchmakingGateway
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
    const user = await this.userService.getUserNameById(userId);
    if (!user) throw new NotFoundException('user does not exist');

    const newTeam: TeamDto = {
      id: this.teamId++,
      players: [
        {
          id: user.id,
          username: user.firstName,
          isLeader: true,
          status: 'unready',
          imgUrl: user.profilePic,
        },
      ],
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
    {
      status = 'unready',
      isLeader = false,
    }: { status?: 'ready' | 'pending' | 'unready'; isLeader?: boolean } = {},
  ): Promise<void> {
    const team = this.matchmaking_queue.get(teamId);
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

    team.players.push({
      id: userId,
      username: user.firstName,
      isLeader: isLeader,
      status: status,
      imgUrl: user.profilePic,
    });

    this.userSessionService.setUserTeam(userId, teamId);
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

      console.log('after remove:');
      for( const [key, value] of this.matchmaking_queue)
      {
        console.log(`${value.id}`, value.players, value.searchingForMatch);
      }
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
    const team = this.getTeamById(teamId);
    if (!team)
      throw new NotFoundException('team does not exist');
    
    const player = getPlayerByTeamAndId(team, userId);
    if (!player)
      throw new NotFoundException('player not found in team');

    player.status = status;
    this.matchmakingGateway.handleTeamChange(team);
    return team;
  }

  /* ---------- Player Management ---------- */

  public isPlayerInTeam(userId: User['id'], teamId: TeamDto['id']): boolean {
    const team = this.matchmaking_queue.get(+teamId);
    if (!team) return false;
    return isPlayerInTeam(userId, team);
  }

  public removePlayerFromTeam(userId: User['id'], teamId: TeamDto['id']): TeamDto | null {
    const team = this.matchmaking_queue.get(teamId);
    if (!team) {
      throw new NotFoundException('team does not exist');
    }

    const index = team.players.findIndex((p) => p.id === userId);
    if (index === -1) return team;

    const wasLeader = team.players[index].isLeader;
    team.players.splice(index, 1);

    // If no accepted players left, delete the team
    if (countAcceptedPlayers(team) === 0) {
      this.removeTeam(teamId);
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
    const team = this.getTeamById(teamId);
    if (!team) return null;
    return getPlayerByTeamAndId(team, playerId) || null;
  }

  public async  setSearchForMatch(userId: PlayerDto['id'], status: boolean)
  {
    const team = await this.getUserTeam(userId);
    if (!team) {
      throw new NotFoundException('team does not exist');
    }
    if (!this.isPlayerInTeam(userId, team.id)) {
      throw new UnauthorizedException('user does not exist in team');
    }
    if (
      !team.players.filter(
        (player: PlayerDto) => player.id === +userId && player.isLeader,
      )
    ) {
      throw new UnauthorizedException(
        'you cannot add the team to the matchmaking system',
      );
    }
    team.searchingForMatch = status;
    return team;
  }

  public isTeamInsideTheTeam(team: TeamDto, targetTeam: TeamDto)
  {
    return team.players.every((player) => targetTeam.players.includes(player));
  }
}
