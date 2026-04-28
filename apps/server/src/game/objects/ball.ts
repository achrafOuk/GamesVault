import { BALL_RADIUS, WORLD_HEIGHT, WORLD_WIDTH } from '../constants/game';

export function ballReset(ball: Ball) {
  ((ball.position = { x: 0.5 * WORLD_WIDTH, y: 0.5 * WORLD_HEIGHT }),
    (ball.velocity = { x: 0, y: 0 }),
    (ball.d = { x: 1, y: 1 }),
    (ball.friction = 0),
    (ball.radius = BALL_RADIUS),
    (ball.status = 'started'),
    (ball.angle = 0),
    (ball.lastOwnerId = null),
    (ball.lastAssistId = null),
    (ball.ownerId = null)),
    (ball.lastOwnerId = null)
}

export class Ball {
  position!: { x: number; y: number; };
  velocity!: { x: number; y: number; };
  friction!: number;
  d!: { x: number; y: number; };
  status!: 'owned' | 'kicked' | 'started' | 'power_kicked';
  radius!: number;
  angle!: number;
  ownerId!: number | null;
  lastOwnerId!: number | null;
  lastAssistId!: number | null;
  reset() {
    ballReset(this);
  }
  constructor() {
    this.reset();
  }
}
