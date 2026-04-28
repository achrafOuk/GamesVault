import { Injectable } from '@nestjs/common';
import { IGameTypeStrategy } from '../interfaces/game-type-strategy.interface';
import { TeamDto } from '../dto/team.dto';

@Injectable()
export class FootballStrategy implements IGameTypeStrategy {
  getGameType(): 'football' {
    return 'football';
  }

  getMinPlayersPerTeam(): number {
    return 1; // Minimum size for a single team
  }

  validateConfig(config: TeamDto['config']): boolean {
    if (config.game_type !== 'football') return false;
    return config.size > 0 && typeof config.time === 'number';
  }

  getTotalPlayersNeeded(teamSize: number): number {
    // Football requires 2 teams, so multiply by 2
    return teamSize * 2;
  }
}
