import { clampPlayerToField } from '../extra/clamps';
import { MOVE_SPEED, TURN_SPEED } from '../constants/game';
import { PlayerEffect, PlayerInput } from '@ft_transcendence/shared';
import { Player } from '../interfaces/player';

export function applyPlayerInputSystem(player: Player, input: PlayerInput, effects: PlayerEffect[] | null) {
  const has_speed_boost = effects?.some((effect) => effect.type === 'SPEED');
  const speed_multiplier = has_speed_boost ? 1.5 : 1.0;
  
  if (input.turn_left) player.angle -= TURN_SPEED;
  if (input.turn_right) player.angle += TURN_SPEED;

  if (input.up)
    player.position.y -= MOVE_SPEED * speed_multiplier;
  if (input.down)
    player.position.y += MOVE_SPEED * speed_multiplier;
  if (input.right)
    player.position.x += MOVE_SPEED * speed_multiplier;
  if (input.left)
    player.position.x -= MOVE_SPEED * speed_multiplier;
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
