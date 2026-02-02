import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { UsersService } from 'src/users/users.service';
import { User } from '../users/entities/user.entity';
import { TeamDto } from './dto/team.dto';
import { PlayerDto } from './dto/Player.dto';
import { MatchmakingGateway } from './matchmaking.gateway';
import { UsersSessionService } from '../users/users-session.service';

function areObjectsEqual(a: object, b: object) {
  const normalize = (obj: any): any => {
    if (obj === null || typeof obj !== 'object') return obj;
    if (Array.isArray(obj)) return obj.map(normalize);

    return Object.keys(obj)
      .sort()
      .reduce((acc: any, key) => {
        acc[key] = normalize(obj[key]);
        return acc;
      }, {});
  };

  return JSON.stringify(normalize(a)) === JSON.stringify(normalize(b));
}

@Injectable()
export class MatchMakingService {
  private readonly matchmaking_queue: Map<number, TeamDto> = new Map();
  private teamId = 0;

  constructor(
    // @Inject(forwardRef(() => UsersService))
    private readonly userService: UsersService,

    // @Inject(forwardRef(() => MatchmakingGateway))
    private readonly matchMakingGateway: MatchmakingGateway,
    private readonly userSessionService: UsersSessionService,
  ) {}

  /* ---------- helpers ---------- */

  private get teams(): TeamDto[] {
    return Array.from(this.matchmaking_queue.values());
  }

  public async getUserTeam(userId: User['id']) {
    const user_session = this.userSessionService.getUserSession(userId);
    if (!user_session || user_session.teamId === null) return null;
    const team = this.getTeamById(user_session.teamId);
    if (!team) {
      return null;
    }
    return this.getTeamById(user_session.teamId);
  }

  public getTeamById(teamId: TeamDto['id']) {
    return this.matchmaking_queue.get(+teamId) || null;
  }

  public isPlayerInTeam(userId: User['id'], teamId: TeamDto['id']): boolean {
    const team = this.matchmaking_queue.get(+teamId);
    if (!team) return false;

    return team.players.some((p) => p.id === +userId);
  }

  public updateTeamConfig(
    userId: User['id'],
    teamId: TeamDto['id'],
    config: TeamDto['config'],
  ) {
    const team = this.getTeamById(teamId);
    if (!team) {
      throw new NotFoundException('team does not exist');
    }
    if (!this.isPlayerInTeam(userId, teamId)) {
      throw new UnauthorizedException('user does not exist in team');
    }
    if (
      !team.players.filter(
        (player: PlayerDto) => player.id === +userId && player.isLeader,
      )
    ) {
      throw new UnauthorizedException(
        'you cannot change the config of the team',
      );
    }
    team.config = config;
    return team;
  }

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
          status: 'ready',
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
      status,
      isLeader,
    }: { status: 'ready' | 'pending' | 'unready'; isLeader: boolean } = {
      status: 'unready',
      isLeader: false,
    },
  ) {
    const team = this.matchmaking_queue.get(teamId);
    if (!team) {
      throw new NotFoundException('team does not exist');
    }
    const user = await this.userService.findOne(userId);
    if (!user) {
      throw new NotFoundException('user does not exist');
    }
    if (this.isPlayerInTeam(userId, teamId)) {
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

  /* ---------- team actions ---------- */
  public async inviteUser(
    inviterId: User['id'],
    invitedId: User['id'],
    teamId: TeamDto['id'],
  ) {
    const team = this.matchmaking_queue.get(teamId);
    if (!team) {
      throw new NotFoundException('team does not exist');
    }
    // check if the inviter user exists
    const inviter = await this.userService.findOne(inviterId);
    if (!inviter) {
      throw new NotFoundException('user does not exist');
    }
    // check if the invited user exists
    const invited = await this.userService.findOne(+invitedId);
    if (!invited) {
      throw new NotFoundException('invited user does not exist');
    }
    if (invited.id === inviter.id) {
      throw new UnauthorizedException('you cannot invite yourself');
    }
    // check if team exists
    const current_team = await this.getUserTeam(+inviter.id);
    if (!current_team) {
      throw new UnauthorizedException('you are not in a team');
    }
    // check if user has a team
    const invitedTeam = await this.getUserTeam(+invitedId);
    if (invitedTeam) {
      throw new UnauthorizedException('user already in a team');
    }

    await this.addToTeam(invited.id, team.id, {
      isLeader: false,
      status: 'pending',
    });
    // send notification to the invited user
    await this.matchMakingGateway.handleInviteUser(
      inviter,
      invited,
      current_team,
    );
  }

  public async acceptInvite(playerId: User['id'], teamId: TeamDto['id']) {
    const user_team = await this.getUserTeam(playerId);
    if (user_team?.id !== teamId) {
      throw new UnauthorizedException('You are already in another team');
    }
    const team = this.matchmaking_queue.get(teamId);
    if (!team) {
      throw new NotFoundException('team does not exist');
    }
    const teamPlayer = team.players.find((p) => p.id === playerId);
    if (!teamPlayer) {
      throw new NotFoundException('player was not invited to this team');
    }
    teamPlayer.status = 'unready';
    console.log('Player accepted invite:', teamPlayer);
    console.log('Player accepted invite:', team);
    // emit event to all team members that player accepted the invite
    this.matchMakingGateway.handleTeamChange(team);
  }

  public async declineInvite(playerId: User['id'], teamId: TeamDto['id']) {
    const user_team = await this.getUserTeam(playerId);
    if (user_team?.id !== teamId) {
      throw new UnauthorizedException('You are already in another team');
    }
    // TODO: need to check if user is on a team
    const team = this.matchmaking_queue.get(teamId);
    if (!team) {
      throw new NotFoundException('team does not exist');
    }
    const teamPlayer = team.players.find((p) => p.id === playerId);
    if (!teamPlayer) {
      throw new NotFoundException('player was not invited to this team');
    }
    team.players = team.players.filter((p) => p.id !== playerId);
    this.matchMakingGateway.handleTeamChange(team);
  }

  public async leaveTeam(userId: User['id'], teamId: TeamDto['id']) {
    const team = this.matchmaking_queue.get(teamId);
    if (!team) {
      throw new NotFoundException('team does not exist');
    }

    const index = team.players.findIndex((p) => p.id === userId);
    if (index === -1) return;

    const wasLeader = team.players[index].isLeader;
    team.players.splice(index, 1);

    if (
      team.players.filter((player) => player.status === 'unready' || player.status === 'ready').length === 0
    ) {
      this.matchmaking_queue.delete(teamId);
      team.players.map((p) => this.userSessionService.setUserTeam(p.id, null));
      console.log('Team deleted as last player left', this.matchmaking_queue);
      return;
    }
    if (wasLeader) {
      team.players[0].isLeader = true;
    }
    // send ws to all team members that a player left the team
    this.matchMakingGateway.handleTeamChange(team);
  }

  /* ---------- matchmaking ---------- */

  private countAcceptedPlayersByConfig(config: TeamDto['config']): number {
    return this.teams
      .filter((t) => areObjectsEqual(t.config, config))
      .reduce(
        (sum, t) =>
          sum + t.players.filter((p) => p.status === 'unready' || p.status === 'ready').length,
        0,
      );
  }

  private hasEnoughPlayers(config: TeamDto['config']): boolean {
    const accepted = this.countAcceptedPlayersByConfig(config);

    if (config.game_type === 'explosion_kittens') {
      return accepted >= config.size;
    }

    if (config.game_type === 'football') {
      return accepted >= config.size * 2;
    }

    return false;
  }

  // TODO: call this method in gateway
  public matchMaking() {
    const teams = this.teams.filter((team:TeamDto) => team.searchingForMatch);
    if (teams.length === 0) return;

    // pick a random team
    const team = teams[Math.floor(Math.random() * teams.length)];

    // check if enough players are available in the queue witht the same config
    if (!this.hasEnoughPlayers(team.config)) return;

    const sameConfigTeams = this.teams
      .filter((t) => t.id !== team.id && areObjectsEqual(t.config, team.config))
      .sort((a, b) => b.players.length - a.players.length);

    if (sameConfigTeams.length === 0) return;
    this.removeFromWaitingQueue(team.id);
    const fillTeam = (target: TeamDto) => {
      while (target.players.length < target.config.size) {
        const other = sameConfigTeams.shift();
        if (!other) return;
        target.players.push(...other.players);
        this.removeFromWaitingQueue(other.id);
      }
    };
    fillTeam(team);
    if (team.config.game_type === 'football' && sameConfigTeams.length) {
      const team2 = sameConfigTeams.shift()!;
      this.removeFromWaitingQueue(team2.id);
      fillTeam(team2);
    }
    // need to emit event to all team members that they have been matched
  }

  public notifyMatchFound(team: TeamDto) {
    team.players.forEach((player: PlayerDto) => {
      // TODO: notify the players that i match was found and send the room id to user
    });
  }

  public async  setSearchForMatch(userId: PlayerDto['id'])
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
    team.searchingForMatch = !team.searchingForMatch;
  }

  public removeFromWaitingQueue(teamId: TeamDto['id']) {
    this.matchmaking_queue.delete(teamId);
  }
}
