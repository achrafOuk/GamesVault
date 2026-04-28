import { PlayerEffect, PlayerInput, PowerupType } from '@ft_transcendence/shared';
import { SPEED } from '../constants/game';
import { Ball } from '../objects/ball';

export function applyPlayerBallInteractions(
  player_id: number,
  input: PlayerInput,
  ball: Ball,
  effects: PlayerEffect[] | null,
) {
  const has_powershot = effects?.some((effect) => effect.type === PowerupType.POWER_SHOT);
  // TODO: ball kick and pass
  // assistant to pass
  // kick is not like pass
  if (input.kick && ball.ownerId === player_id) {
    ball.ownerId = null;
    ball.lastOwnerId = player_id;
    ball.status = has_powershot ? 'power_kicked' : 'kicked';
    ball.friction = SPEED * 3;
  }
}
