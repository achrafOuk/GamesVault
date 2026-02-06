/**
 * Shared game types between backend and frontend
 * Single source of truth for football game data structures
 */

export type Coordinates = {
  x: number;
  y: number;
};

export interface PlayerInput {
  up: boolean;
  down: boolean;
  right: boolean;
  left: boolean;
  turn_right: boolean;
  turn_left: boolean;
  kick: boolean;
  pass: boolean;
}

export interface PlayerData {
  id: string;
  teamId: string;
  roomId: string;
  radius: number;
  position: Coordinates;
  angle: number;
  controller: 'HUMAN' | 'AI';
  inputBuffer: PlayerInput[];
  squad_num?: number;
}

export interface PlayerStats {
  goals: number;
  assists: number;
}

export interface BallData {
  position: Coordinates;
  velocity: Coordinates;
  radius: number;
  angle: number;
  ownerId: string | null;
}

export const formatMatchTime = (seconds: number): string => {
  const clamped = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(clamped / 60);
  const remainingSeconds = clamped % 60;
  return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
};

// export interface GameStats {
//   redScore: number;
//   blueScore: number;
//   players_stats: Record<string, PlayerStats>;
//   mvp: string | null;
  
// }

export type MatchWinner = 'red' | 'blue' | 'draw';

export interface MatchResult {
  players_stats: Record<string, PlayerStats>;
  mvp: string | null;
  winner: MatchWinner;
  time: number;
  result: {
    red: number;
    blue: number;
  };
}

export interface Snapshot {
  players: PlayerData[];
  ball: BallData;
  time: number;
  goal: number;
  status: 'waiting' | 'paused' | 'playing' | 'ended';
  result: {
    red: number;
    blue: number;
  };
  matchResult?: MatchResult;
}

export interface RoomAssignment {
  roomId: string;
}
