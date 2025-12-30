import { Player } from '../interfaces/player';

import {
  FRICTION_DECREMENT,
  SPEED,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../constants/game';
import { Ball } from '../objects/ball';

export function pickUpBallSystem(playerId: string, player: Player, ball: Ball) {
  const dx = player.position.x - ball.position.x;
  const dy = player.position.y - ball.position.y;
  const dist = Math.sqrt(dx * dx + dy * dy);

  if (
    dist < player.radius + ball.radius &&
    ball.friction < (SPEED * 95) / 100
  ) {
    ball.ownerId = playerId;
    ball.angle = player.angle;
  }
  if (ball.friction < 0) {
    ball.friction = 0;
    ball.status = 'started';
  }
}

export function moveBallSystem(ball: Ball, owner: Player | null) {
  if (owner) {
    ball.d.x = 1;
    ball.d.y = 1;
    ball.position.x = owner.position.x;
    ball.position.y = owner.position.y;
    ball.angle = owner.angle;
    ball.velocity.x = Math.cos(owner.angle) * owner.radius;
    ball.velocity.y = Math.sin(owner.angle) * owner.radius;
  } else {
    ball.velocity.x = Math.cos(ball.angle) * ball.friction;
    ball.velocity.y = Math.sin(ball.angle) * ball.friction;
    if (ball.friction > 0) ball.friction -= FRICTION_DECREMENT;
  }
  if (
    ball.position.x + ball.velocity.x + ball.radius > WORLD_WIDTH ||
    ball.position.x + ball.velocity.x - ball.radius < 0
  )
    ball.d.x *= -1;
  if (
    ball.position.y + ball.velocity.y + ball.radius > WORLD_HEIGHT ||
    ball.position.y + ball.velocity.y - ball.radius < 0
  )
    ball.d.y *= -1;

  ball.position.x += ball.velocity.x * ball.d.x;
  ball.position.y += ball.velocity.y * ball.d.y;
}
