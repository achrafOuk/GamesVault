import { BALL_RADIUS } from '../constants/game';

export class Ball {
  position: { x: number; y: number };
  velocity: { x: number; y: number };
  friction: number;
  d: { x: number; y: number };
  status: 'owned' | 'kicked' | 'started';
  radius: number;
  angle: number;
  ownerId: string | null;
  constructor() {
    ((this.position = { x: 0.5, y: 0.5 }),
      (this.velocity = { x: 0, y: 0 }),
      (this.d = { x: 1, y: 1 }),
      (this.friction = 0),
      (this.radius = BALL_RADIUS),
      (this.status = 'started'),
      (this.angle = 0),
      (this.ownerId = null));
  }
}
