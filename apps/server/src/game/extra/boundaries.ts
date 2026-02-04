import { Coordinates } from '@ft_transcendence/shared';
import { GOAL_HEIGHT, WORLD_HEIGHT, WORLD_WIDTH } from '../constants/game';
import { Ball } from '../objects/ball';

export const checkGoalBoundaries = (ball: Ball) => {
  const goal_start = WORLD_HEIGHT / 2 - GOAL_HEIGHT / 2;
  const goal_end = WORLD_HEIGHT / 2 + GOAL_HEIGHT / 2;

  const in_goal_y =
    ball.position.y + ball.radius > goal_start &&
    ball.position.y - ball.radius < goal_end;

  return {
    in_goal_y,
    right: in_goal_y && (ball.position.x - ball.radius > WORLD_WIDTH),
    left: in_goal_y && (ball.position.x + ball.radius < 0),
  };
};

export const checkWorldBoundaries = ({
  position,
  radius,
  velocity = { x: 0, y: 0 },
}: {
  position: Coordinates;
  radius: number;
  velocity?: Coordinates;
}) => {
  const exceed_width =
    position.x + velocity.x + radius > WORLD_WIDTH ||
    
    position.x + velocity.x - radius < 0;
  const exceed_height =
    position.y + velocity.y + radius > WORLD_HEIGHT ||
    position.y + velocity.y - radius < 0;

  return {
    exceed_width,
    exceed_height,
  };
};