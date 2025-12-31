import { SPEED } from '../constants/game';
import { PlayerInput } from '../interfaces/player';
import { Ball } from '../objects/ball';

export function applyPlayerBallInteractions(
  player_id: string,
  input: PlayerInput,
  ball: Ball,
) {
  if (input.kick && ball.ownerId === player_id) {
    ball.ownerId = null;
    ball.lastOwnerId = player_id;
    ball.status = 'kicked';
    ball.friction = SPEED;
  }
}
