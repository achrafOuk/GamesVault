import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { Room } from './objects/room';
import { RoomAssignment } from './interfaces/room-assignment';
import { PlayerInput } from '@ft_transcendence/shared';

@Injectable()
export class GameService {
  protected rooms: Map<string, Room> = new Map();
  protected userRoomMap: Map<number, string> = new Map();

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
    redPlayerIds: number[],
    bluePlayerIds: number[],
  ): RoomAssignment {
    const { roomId } = this.createRoom();
    const room = this.rooms.get(roomId);
    if (!room) {
      throw Error(`Room ${roomId} not found`);
    }

    redPlayerIds.forEach((playerId) => {
      room.joinToTeam('HUMAN', playerId, roomId, 'B');
      this.userRoomMap.set(playerId, roomId);
    });
    bluePlayerIds.forEach((playerId) => {
      room.joinToTeam('HUMAN', playerId, roomId, 'A');
      this.userRoomMap.set(playerId, roomId);
    });

    return { roomId };
  }

  joinRoom(player_id: number, room_id: string, type: 'HUMAN' | 'AI') {
    let room = this.rooms.get(room_id);
    if (!room) {
      // room = this.create(room_id);
      throw Error(`Room ${room_id} not found`);
    }
    this.userRoomMap.set(player_id, room_id);
    return room.join(type, player_id, room_id);
  }

  getUserRoomId(userId: number): string | undefined {
    return this.userRoomMap.get(userId);
  }

  removeUserFromRoom(userId: number): void {
    this.userRoomMap.delete(userId);
  }

  endRoom(roomId: string): void {
    const room = this.rooms.get(roomId);
    if (!room) return;

    room.stop();
    for (const [playerId] of room.players) {
      this.userRoomMap.delete(playerId);
    }
    this.rooms.delete(roomId);
  }

  handlePlayerInput(player_id: number, room_id: string, input: PlayerInput) {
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
      players: [...room.players].map(([_k, p]) => ({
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
