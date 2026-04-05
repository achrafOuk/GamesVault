import {
    forwardRef,
    Inject,
    Injectable,
    NotFoundException,
    UnauthorizedException,
} from '@nestjs/common';
import { User } from 'src/users/entities/user.entity';
import { TeamDto } from '../dto/team.dto';
import { PlayerDto } from '../dto/Player.dto';
import { isPlayerTeamLeader } from '../match-making.utils';
import { MatchmakingGateway } from '../matchmaking.gateway';
import { TeamService } from './team.service';

@Injectable()
export class TeamStateService {
  constructor(
    @Inject(forwardRef(() => MatchmakingGateway))
    private readonly matchmakingGateway: MatchmakingGateway,
    @Inject(forwardRef(() => TeamService))
    private readonly teamService: TeamService,
  ) {}

  /* ---------- Private Helpers ---------- */

  private getTeamDirectly(teamId: TeamDto['id']): TeamDto | null {
    return this.teamService.getTeamById(teamId);
  }

  private validateLeaderPermission(
    userId: User['id'],
    team: TeamDto,
  ): void {
    if (!isPlayerTeamLeader(userId, team)) {
      throw new UnauthorizedException(
        'you cannot modify the team state',
      );
    }
  }

  /* ---------- Player Status Management ---------- */

  public setPlayerStatus(
    userId: User['id'],
    teamId: TeamDto['id'],
    status: PlayerDto['status'],
  ): TeamDto {
    const team = this.getTeamDirectly(teamId);
    if (!team) {
      throw new NotFoundException('team does not exist');
    }

    const player = team.players.find((p) => p.id === userId);
    if (!player) {
      throw new NotFoundException('player not found in team');
    }

    player.status = status;
    this.matchmakingGateway.handleTeamChange(team);
    return team;
  }

  /* ---------- Team Search State Management ---------- */

  public async setSearchForMatch(
    userId: User['id'],
    status: boolean,
  ): Promise<TeamDto> {
    const team = await this.teamService.getUserTeam(userId);
    if (!team) {
      throw new NotFoundException('team does not exist');
    }

    this.validateLeaderPermission(userId, team);

    team.searchingForMatch = status;
    return team;
  }

  /* ---------- Team Composition Checks ---------- */

  public isTeamInsideTheTeam(team: TeamDto, targetTeam: TeamDto)
  {
    return team.players.every((player) =>
      targetTeam.players.some((p) => p.id === player.id)
    );
  }
}
