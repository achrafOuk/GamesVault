import { Injectable } from '@nestjs/common';
import { Room } from './objects/room';
import { PlayerInput } from './interfaces/player';

@Injectable()
export class GameService {
  protected rooms: Map<string, Room> = new Map();

  constructor() {
    this.rooms.set('1', new Room());
    this.rooms.set('2', new Room());
  }

  create(room_id: string): Room {
    const room = new Room();
    this.rooms.set(room_id, room);
    return room;
  }

  joinRoom(player_id: string, room_id: string, type: 'HUMAN' | 'AI') {
    let room = this.rooms.get(room_id);
    if (!room) {
      room = this.create(room_id);
      // throw Error(`Room ${room_id} not found`);
    }
    return room.join('HUMAN', player_id, room_id);
  }

  handlePlayerInput(player_id: string, room_id: string, input: PlayerInput) {
    const room = this.rooms.get(room_id);
    if (!room) {
      throw Error(`Room ${room_id} not found`);
    }
    room.receiveInput(player_id, input);
  }

  getSnapshot(room_id: string) {
    const room = this.rooms.get(room_id);
    if (!room) {
      throw Error(`Room ${room_id} not found`);
    }
    return {
      players: [...room.players].map(([k, p]) => ({
        id: k,
        ...p,
      })),
      ball: room.ball,
      goal: room.goalCelebrity,
      time: room.getTime(),
      result: {
        red: room.teams.B.getGoals(),
        blue: room.teams.A.getGoals(),
      },
    };
  }
}
