import { PlayerInput } from '@ft_transcendence/shared';
import { SPEED } from '../constants/game';
import { Ball } from '../objects/ball';

export function applyPlayerBallInteractions(
  player_id: number,
  input: PlayerInput,
  ball: Ball,
) {
  // TODO: ball kick and pass
  // assistant to pass
  // kick is not like pass
  if (input.kick && ball.ownerId === player_id) {
    ball.ownerId = null;
    ball.lastOwnerId = player_id;
    ball.status = 'kicked';
    ball.friction = SPEED * 3;
  }
}
