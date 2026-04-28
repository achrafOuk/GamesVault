import { Injectable, BadRequestException } from '@nestjs/common';
import { IGameTypeStrategy } from '../interfaces/game-type-strategy.interface';
import { FootballStrategy } from './football.strategy';
import { ExplosionKittensStrategy } from './explosion-kittens.strategy';
import { TeamDto } from '../dto/team.dto';

@Injectable()
export class GameTypeStrategyFactory {
  private strategies: Map<string, IGameTypeStrategy> = new Map();

  constructor(
    private footballStrategy: FootballStrategy,
    private explosionKittensStrategy: ExplosionKittensStrategy,
  ) {
    this.strategies.set('football', footballStrategy);
    this.strategies.set('explosion_kittens', explosionKittensStrategy);
  }

  getStrategy(gameType: string): IGameTypeStrategy {
    const strategy = this.strategies.get(gameType);
    if (!strategy) {
      throw new BadRequestException(`Unknown game type: ${gameType}`);
    }
    return strategy;
  }

  getStrategyFromConfig(config: TeamDto['config']): IGameTypeStrategy {
    return this.getStrategy(config.game_type);
  }
}
