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
  PlayerStats,
  MatchResult,
  MatchWinner,
  Snapshot,
  RoomAssignment,
  TextStyle
} from './src/game/football';

export { formatMatchTime } from './src/game/football';