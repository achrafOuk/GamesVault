import { Injectable } from '@nestjs/common';
import { IGameTypeStrategy } from '../interfaces/game-type-strategy.interface';
import { TeamDto } from '../dto/team.dto';

@Injectable()
export class ExplosionKittensStrategy implements IGameTypeStrategy {
  getGameType(): 'explosion_kittens' {
    return 'explosion_kittens';
  }

  getMinPlayersPerTeam(): number {
    return 2; // Minimum players for explosion kittens
  }

  validateConfig(config: TeamDto['config']): boolean {
    if (config.game_type !== 'explosion_kittens') return false;
    return config.size >= this.getMinPlayersPerTeam();
  }

  getTotalPlayersNeeded(teamSize: number): number {
    // Explosion kittens needs exactly `size` players
    return teamSize;
  }
}
