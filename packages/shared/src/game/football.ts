/**
 * Shared game types between backend and frontend
 * Single source of truth for football game data structures
 */

export type Coordinates = {
  x: number;
  y: number;
};

export type TextStyle = {
	color: string,
	align: CanvasTextAlign,
	baseline: CanvasTextBaseline,
	font: string,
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
  id: number;
  nickname: string;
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
  id: number;
  goals: number;
  assists: number;
}

export interface BallData {
  position: Coordinates;
  velocity: Coordinates;
  radius: number;
  angle: number;
  ownerId: number | null;
}

export const formatMatchTime = (seconds: number): string => {
  const clamped = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(clamped / 60);
  const remainingSeconds = clamped % 60;
  return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
};

export type MatchWinner = 'red' | 'blue' | 'draw';

export interface MatchResult {
  players_stats: PlayerStats[];
  players: PlayerData[];
  mvp: number;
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
  cooldown: number;
  status: 'waiting' | 'paused' | 'playing' | 'ended';
  result: {
    red: number;
    blue: number;
  };
  matchResult?: MatchResult;
  powerups: Powerup[];
  playerEffects: { playerId: number; effects: PlayerEffect[] }[];
}

export interface RoomAssignment {
  roomId: string;
}

/**
 * Powerup system types
 */
export enum PowerupType {
  SPEED = 'SPEED',
  POWER_SHOT = 'POWER_SHOT',
  SHIELD = 'SHIELD',
}

export interface Powerup {
  id: string;
  type: PowerupType;
  position: Coordinates;
  duration: number; // Duration in ticks when picked up
  expiresAt?: number; // Tick when powerup disappears from field if not picked up
}

export interface PlayerEffect {
  type: PowerupType;
  appliedAt: number; // Tick when effect was applied
  expiresAt: number; // Tick when effect expires
  magnitude: number; // Effect multiplier (1.5 for speed, 2.0 for power shot, etc)
}

export type Power = {
  effects: PlayerEffect[];
}