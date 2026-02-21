import { Powerup, PlayerEffect, PowerupType, Coordinates } from '@ft_transcendence/shared';
import { Player } from '../interfaces/player';
import { Ball } from '../objects/ball';
import { WORLD_WIDTH, WORLD_HEIGHT, PLAYER_RADIUS, TICK_RATE } from '../constants/game';

/**
 * Powerup system constants
 */
export const POWERUP_CONSTANTS = {
  SPAWN_INTERVAL: 5 * TICK_RATE, // Spawn check every 5 seconds
  SPAWN_PROBABILITY: 0.3, // 30% chance to spawn each interval
  EFFECT_DURATION: 10 * TICK_RATE, // Effect lasts 10 seconds
  PICKUP_RADIUS: 0.12, // Radius for powerup pickup detection
  MAX_ACTIVE_POWERUPS: 3, // Maximum powerups on field at once
  FIELD_MARGIN: 0.3, // Margin from field edges for spawning
  POWERUP_LIFETIME: 20 * TICK_RATE, // Powerup exists for 20 seconds if not picked up
  // Effect magnitudes
  SPEED_MULTIPLIER: 1.5,
  POWER_SHOT_MULTIPLIER: 2.0,
  SHIELD_MULTIPLIER: 1.0,
};

/**
 * Generate a unique powerup ID
 */
export function generatePowerupId(counter: number): string {
  return `pup_${counter}_${Date.now()}`;
}

/**
 * Get a random position on the field avoiding edges
 */
function getRandomFieldPosition(): Coordinates {
  const margin = POWERUP_CONSTANTS.FIELD_MARGIN;
  return {
    x: margin + Math.random() * (WORLD_WIDTH - margin * 2),
    y: margin + Math.random() * (WORLD_HEIGHT - margin * 2),
  };
}

/**
 * Check if spawn position is safe (not too close to ball or players)
 */
function isPositionSafe(
  position: Coordinates,
  ball: Ball,
  players: Map<number, Player>,
): boolean {
  const MIN_DISTANCE = 0.4;

  // Check distance from ball
  const ballDist = Math.sqrt(
    Math.pow(position.x - ball.position.x, 2) +
    Math.pow(position.y - ball.position.y, 2)
  );
  if (ballDist < MIN_DISTANCE) return false;

  // Check distance from all players
  for (const player of players.values()) {
    const dist = Math.sqrt(
      Math.pow(position.x - player.position.x, 2) +
      Math.pow(position.y - player.position.y, 2)
    );
    if (dist < MIN_DISTANCE) return false;
  }

  return true;
}

/**
 * Select a random powerup type
 */
function selectRandomPowerupType(): PowerupType {
  const types = Object.values(PowerupType);
  return types[Math.floor(Math.random() * types.length)];
}

/**
 * Get effect magnitude for a powerup type
 */
export function getMagnitudeForType(type: PowerupType): number {
  switch (type) {
    case PowerupType.SPEED:
      return POWERUP_CONSTANTS.SPEED_MULTIPLIER;
    case PowerupType.POWER_SHOT:
      return POWERUP_CONSTANTS.POWER_SHOT_MULTIPLIER;
    case PowerupType.SHIELD:
      return POWERUP_CONSTANTS.SHIELD_MULTIPLIER;
    default:
      return 1.0;
  }
}

/**
 * Spawn powerup system - attempts to spawn a new powerup
 */
export function spawnPowerupSystem(
  activePowerups: Map<string, Powerup>,
  ball: Ball,
  players: Map<number, Player>,
  powerupIdCounter: { value: number },
  currentTick: number,
): Powerup | null {
  // Don't spawn if at max capacity
  if (activePowerups.size >= POWERUP_CONSTANTS.MAX_ACTIVE_POWERUPS) {
    return null;
  }

  // Random chance to spawn
  if (Math.random() > POWERUP_CONSTANTS.SPAWN_PROBABILITY) {
    return null;
  }

  // Find a safe spawn position (try up to 10 times)
  let position: Coordinates | null = null;
  for (let i = 0; i < 10; i++) {
    const candidate = getRandomFieldPosition();
    if (isPositionSafe(candidate, ball, players)) {
      position = candidate;
      break;
    }
  }

  if (!position) return null;

  const id = generatePowerupId(powerupIdCounter.value);
  powerupIdCounter.value++;

  const powerup: Powerup = {
    id,
    type: selectRandomPowerupType(),
    position,
    duration: POWERUP_CONSTANTS.EFFECT_DURATION,
    expiresAt: currentTick + POWERUP_CONSTANTS.POWERUP_LIFETIME,
  };

  activePowerups.set(id, powerup);
  return powerup;
}

/**
 * Check powerup collisions with players
 */
export function checkPowerupCollisions(
  activePowerups: Map<string, Powerup>,
  playerEffects: Map<number, PlayerEffect[]>,
  players: Map<number, Player>,
  currentTick: number,
): { powerupId: string; playerId: number }[] {
  const pickups: { powerupId: string; playerId: number }[] = [];

  for (const [powerupId, powerup] of activePowerups) {
    for (const [playerId, player] of players) {
      const dist = Math.sqrt(
        Math.pow(player.position.x - powerup.position.x, 2) +
        Math.pow(player.position.y - powerup.position.y, 2)
      );

      if (dist < PLAYER_RADIUS + POWERUP_CONSTANTS.PICKUP_RADIUS) {
        pickups.push({ powerupId, playerId });

        // Apply effect to player
        const effects = playerEffects.get(playerId) || [];
        effects.push({
          type: powerup.type,
          appliedAt: currentTick,
          expiresAt: currentTick + powerup.duration,
          magnitude: getMagnitudeForType(powerup.type),
        });
        playerEffects.set(playerId, effects);

        break; // Only one player can pick up each powerup
      }
    }
  }

  // Remove picked up powerups
  for (const { powerupId } of pickups) {
    activePowerups.delete(powerupId);
  }

  return pickups;
}

/**
 * Remove expired effects from players
 */
export function updatePlayerEffects(
  playerEffects: Map<number, PlayerEffect[]>,
  currentTick: number,
): void {
  for (const [playerId, effects] of playerEffects) {
    const activeEffects = effects.filter(e => e.expiresAt > currentTick);
    if (activeEffects.length === 0) {
      playerEffects.delete(playerId);
    } else {
      playerEffects.set(playerId, activeEffects);
    }
  }
}

/**
 * Remove expired powerups from the field
 */
export function removeExpiredPowerups(
  activePowerups: Map<string, Powerup>,
  currentTick: number,
): void {
  for (const [id, powerup] of activePowerups) {
    if (powerup.expiresAt && powerup.expiresAt <= currentTick) {
      activePowerups.delete(id);
    }
  }
}

/**
 * Check if a player has a specific effect active
 */
export function playerHasEffect(
  playerEffects: Map<number, PlayerEffect[]>,
  playerId: number,
  effectType: PowerupType,
): boolean {
  const effects = playerEffects.get(playerId);
  return effects?.some(e => e.type === effectType) ?? false;
}

/**
 * Get the magnitude of a specific effect for a player
 */
export function getEffectMagnitude(
  playerEffects: Map<number, PlayerEffect[]>,
  playerId: number,
  effectType: PowerupType,
): number {
  const effects = playerEffects.get(playerId);
  const effect = effects?.find(e => e.type === effectType);
  return effect?.magnitude ?? 1.0;
}
