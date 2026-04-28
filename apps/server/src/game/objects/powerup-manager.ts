import { Powerup, PlayerEffect } from '@ft_transcendence/shared';
import { Ball } from './ball';
import { Player } from '../interfaces/player';
import {
  spawnPowerupSystem,
  checkPowerupCollisions,
  updatePlayerEffects,
  removeExpiredPowerups,
  POWERUP_CONSTANTS,
} from '../systems/powerup.systems';

export class PowerupManager {
  private readonly activePowerups = new Map<string, Powerup>();
  private readonly playerEffects = new Map<number, PlayerEffect[]>();
  private idCounter = 0;
  private lastSpawnTick = 0;

  getActivePowerups(): Map<string, Powerup> {
    return this.activePowerups;
  }

  getPlayerEffects(): Map<number, PlayerEffect[]> {
    return this.playerEffects;
  }

  getEffectsFor(playerId: number): PlayerEffect[] | null {
    return this.playerEffects.get(playerId) || null;
  }

  update(tick: number, ball: Ball, players: Map<number, Player>): void {
    updatePlayerEffects(this.playerEffects, tick);
    removeExpiredPowerups(this.activePowerups, tick);

    if (tick - this.lastSpawnTick >= POWERUP_CONSTANTS.SPAWN_INTERVAL) {
      this.lastSpawnTick = tick;
      spawnPowerupSystem(
        this.activePowerups,
        ball,
        players,
        { value: this.idCounter },
        tick,
      );
    }
  }

  checkCollisions(players: Map<number, Player>, tick: number): void {
    checkPowerupCollisions(
      this.activePowerups,
      this.playerEffects,
      players,
      tick,
    );
  }
}
