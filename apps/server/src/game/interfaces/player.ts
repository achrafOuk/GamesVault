import { Coordinates, PlayerInput } from '@ft_transcendence/shared';
import {
  PLAYER_RADIUS,
  PLAYER_SIZE,
  SPACE_BETWEEN,
  WORLD_WIDTH,
} from '../constants/game';

export class Player {
  nickname: string;
  teamId: string;
  roomId: string;
  position: Coordinates;
  angle: number;
  radius: number;
  controller: 'HUMAN' | 'AI';
  currentInput: PlayerInput;
  squad_num: number;
  online: boolean;
  quit: boolean;
  constructor(room_id: string, team_id: string, controller: 'HUMAN' | 'AI', squad_num: number, nickname: string) {
    this.roomId = room_id;
    this.teamId = team_id;
    this.controller = controller;
    this.currentInput = { up: false, down: false, left: false, right: false, turn_left: false, turn_right: false, kick: false, pass: false };
    this.squad_num = squad_num;
    this.nickname = nickname;
    this.angle = 0;
    this.radius = PLAYER_RADIUS;
    this.position = {
      x: 0,
      y: 0
    }
    this.online = false;
    this.quit = false;
  }
  spawn(team: 'right' | 'left') {
    this.position.y = SPACE_BETWEEN + (this.squad_num) * PLAYER_SIZE;
    this.position.x = SPACE_BETWEEN + (this.squad_num % 4) * PLAYER_SIZE;
    if (team === 'right') {
      this.position.x = WORLD_WIDTH - this.position.x;
    }
    this.currentInput = { up: false, down: false, left: false, right: false, turn_left: false, turn_right: false, kick: false, pass: false };
    this.angle = team === 'right' ? Math.PI : 0;
  }
}
