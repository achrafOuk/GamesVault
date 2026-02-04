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

export interface BallData {
  position: Coordinates;
  velocity: Coordinates;
  radius: number;
  angle: number;
  ownerId: string | null;
}

export interface Snapshot {
  players: PlayerData[];
  ball: BallData;
  time: number;
  goal: number;
  result: {
    red: number;
    blue: number;
  };
}

export interface RoomAssignment {
  roomId: string;
}
