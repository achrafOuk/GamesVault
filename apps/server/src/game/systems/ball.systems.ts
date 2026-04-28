import {
  FRICTION_DECREMENT, SPEED
} from '../constants/game';
import { Ball } from '../objects/ball';
import { checkGoalBoundaries, checkWorldBoundaries } from '../extra/boundaries';
import { Player } from '../interfaces/player';

export function pickUpBallSystem(playerId: number, player: Player, ball: Ball) {
  const dx = player.position.x - ball.position.x;
  const dy = player.position.y - ball.position.y;
  const dist = Math.sqrt(dx * dx + dy * dy);

  if (
    dist < (ball.ownerId ? player.radius * 2.5 : player.radius + ball.radius) &&
    ball.friction < (SPEED * 3 * 95) / 100
  ) {
    if (ball.status === 'power_kicked' && ball.lastOwnerId !== playerId) {
      // if the ball was power kicked, it should be harder to pick up
      return;
    }

    // Prevent immediate ping-ponging when aggressively stealing from opponent
    if (ball.ownerId && ball.ownerId !== playerId) {
      const now = Date.now();
      const tackleCooldown = (ball as any).lastTackleTime || 0;
      if (now - tackleCooldown < 500) return;
      (ball as any).lastTackleTime = now;
    }

    if (ball.ownerId !== playerId) {
      ball.lastAssistId = ball.lastOwnerId;
      ball.lastOwnerId = playerId;
    }
    ball.ownerId = playerId;
    if (ball.status === 'kicked')
      player.angle = Math.PI + ball.angle + (ball.d.x < 0 ? Math.PI : 0) + (ball.d.y < 0 ? 3 * Math.PI / 2 : 0);
    else if (ball.status === 'started')
      ball.angle = player.angle;
    ball.status = 'owned';
  }
  if (ball.friction < 0) {
    ball.friction = 0;
    ball.status = 'started';
  }
}

export function moveBallSystem(ball: Ball, owner: Player | null) {
  if (owner) {
    // if the ball is owned
    ball.d.x = 1;
    ball.d.y = 1;
    ball.position.x = owner.position.x;
    ball.position.y = owner.position.y;
    ball.angle = owner.angle;
    ball.velocity.x = Math.cos(owner.angle) * (owner.radius + 0.04);
    ball.velocity.y = Math.sin(owner.angle) * (owner.radius + 0.04);
  } else {
    // ball kicked
    ball.velocity.x = Math.cos(ball.angle) * ball.friction;
    ball.velocity.y = Math.sin(ball.angle) * ball.friction;
    if (ball.friction > 0) ball.friction -= FRICTION_DECREMENT;
  }
  // ball wall collision
  const {exceed_height, exceed_width} = checkWorldBoundaries(ball);
  const {in_goal_y} = checkGoalBoundaries(ball);
  if (exceed_width && !in_goal_y)
    ball.d.x *= -1;
  if (exceed_height)
    ball.d.y *= -1;


  // ball position change
  ball.position.x += ball.velocity.x * ball.d.x;
  ball.position.y += ball.velocity.y * ball.d.y;
}

export function checkGoalScored(ball: Ball): 'A' | 'B' | null {
  const { right, left } = checkGoalBoundaries(ball);
  if (right) return 'A';
  if (left) return 'B';
  return null;
}
