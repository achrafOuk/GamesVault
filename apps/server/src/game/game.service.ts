import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { Room } from './objects/room';
import { PlayerInput } from './interfaces/player';
import { RoomAssignment } from './interfaces/room-assignment';

@Injectable()
export class GameService {
  protected rooms: Map<string, Room> = new Map();

  constructor() {}

  create(room_id: string): Room {
    const room = new Room();
    this.rooms.set(room_id, room);
    return room;
  }

  createRoom(): RoomAssignment {
    const roomId = randomUUID();
    this.create(roomId);
    return { roomId };
  }

  createRoomWithTeams(
    redPlayerIds: string[],
    bluePlayerIds: string[],
  ): RoomAssignment {
    const { roomId } = this.createRoom();
    const room = this.rooms.get(roomId);
    if (!room) {
      throw Error(`Room ${roomId} not found`);
    }

    redPlayerIds.forEach((playerId) => {
      room.joinToTeam('HUMAN', playerId, roomId, 'B');
    });
    bluePlayerIds.forEach((playerId) => {
      room.joinToTeam('HUMAN', playerId, roomId, 'A');
    });

    return { roomId };
  }

  joinRoom(player_id: string, room_id: string, type: 'HUMAN' | 'AI') {
    let room = this.rooms.get(room_id);
    if (!room) {
      // room = this.create(room_id);
      throw Error(`Room ${room_id} not found`);
    }
    return room.join(type, player_id, room_id);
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
