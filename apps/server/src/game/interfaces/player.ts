export type Coordinates = {
  x: number;
  y: number;
};

export interface Player {
  teamId: string;
  roomId: string;
  position: Coordinates;
  angle: number;
  radius: number;
  controller: 'HUMAN' | 'AI';
  inputBuffer: PlayerInput[];
}

export interface PlayerInput {
  up: boolean;
  down: boolean;
  right: boolean;
  left: boolean;
  kick: boolean;
  pass: boolean;
}
