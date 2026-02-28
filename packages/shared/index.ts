export type a = {
    a: string;
    b: number;
}

// Game types
export type {
  Coordinates,
  PlayerInput,
  PlayerData,
  BallData,
  PlayerMatchStats,
  MatchResult,
  MatchWinner,
  Snapshot,
  RoomAssignment,
  TextStyle,
  Powerup,
  PlayerEffect,
  Power,
} from './src/game/football';

export { formatMatchTime, PowerupType } from './src/game/football';