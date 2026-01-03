import { Player, PlayerInput } from '../interfaces/player';
import { clampPlayerToField } from '../extra/clamps';
import { MOVE_SPEED, TURN_SPEED } from '../constants/game';

export function applyPlayerInputSystem(player: Player, input: PlayerInput) {
  // TODO: moves
  // move will be a,w,s,d
  // turn will be ->, <-
  if (input.turn_left) player.angle -= TURN_SPEED;
  if (input.turn_right) player.angle += TURN_SPEED;

  if (input.up) {
    player.position.y -= MOVE_SPEED;
    // player.position.x += Math.cos(player.angle) * MOVE_SPEED;
    // player.position.y += Math.sin(player.angle) * MOVE_SPEED;
  }
  if (input.down) {
    player.position.y += MOVE_SPEED;
    // player.position.x -= Math.cos(player.angle) * MOVE_SPEED;
    // player.position.y -= Math.sin(player.angle) * MOVE_SPEED;
  }
  if (input.right) {
    player.position.x += MOVE_SPEED;
  }
  if (input.left) {
    player.position.x -= MOVE_SPEED;
  }
  // min: player radius | max: 100% - player radius
  clampPlayerToField(player);
}

export function PlayerCollisionSystem(a: Player, b: Player) {
  const dx = a.position.x - b.position.x;
  const dy = a.position.y - b.position.y;

  const dist = Math.sqrt(dx * dx + dy * dy);

  const minDist = a.radius + b.radius;

  if (dist === 0 || dist >= minDist) return;

  // collision normal
  const nx = dx / dist;
  const ny = dy / dist;

  // how much they overlap
  const overlap = minDist - dist;

  // push BOTH players apart
  a.position.x += nx * overlap * 0.5;
  a.position.y += ny * overlap * 0.5;

  b.position.x -= nx * overlap * 0.5;
  b.position.y -= ny * overlap * 0.5;

  // clamp to field AFTER separation
  clampPlayerToField(a);
  clampPlayerToField(b);
}
