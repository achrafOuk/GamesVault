import { Player } from '../interfaces/player';
import { WORLD_HEIGHT, WORLD_WIDTH } from '../constants/game';

export const clamp = (num: number, min: number, max: number) =>
  Math.min(Math.max(num, min), max);

export function clampPlayerToField(player: Player) {
  player.position.x = clamp(
    player.position.x,
    player.radius,
    WORLD_WIDTH - player.radius,
  );

  player.position.y = clamp(
    player.position.y,
    player.radius,
    WORLD_HEIGHT - player.radius,
  );
}
