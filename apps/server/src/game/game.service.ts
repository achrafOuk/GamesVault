import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { Room } from './objects/room';
import { RoomAssignment } from './interfaces/room-assignment';
import { PlayerInput, Snapshot } from '@ft_transcendence/shared';
import { UsersSessionService } from 'src/users/users-session.service';

@Injectable()
export class GameService {
  protected rooms: Map<string, Room> = new Map();
  protected userRoomMap: Map<number, string> = new Map();

  constructor(
    private readonly userSessionService: UsersSessionService,
  ) {}

  create(room_id: string, matchDurationMinutes = 1): Room {
    const room = new Room(matchDurationMinutes);
    this.rooms.set(room_id, room);
    return room;
  }

  createRoom(matchDurationMinutes = 1): RoomAssignment {
    const roomId = randomUUID();
    this.create(roomId, matchDurationMinutes);
    return { roomId };
  }

  createRoomWithTeams(
    redPlayerIds: {id: number, username: string}[],
    bluePlayerIds: {id: number, username: string}[],
    matchDurationMinutes = 1,
  ): RoomAssignment {
    const { roomId } = this.createRoom(matchDurationMinutes);
    const room = this.rooms.get(roomId);
    if (!room) {
      throw Error(`Room ${roomId} not found`);
    }

    redPlayerIds.forEach((player) => {
      room.joinToTeam('HUMAN', player.id, roomId, 'B', player.username);
      this.userRoomMap.set(player.id, roomId);
      this.userSessionService.setUserRoom(player.id, roomId);
    });
    bluePlayerIds.forEach((player) => {
      room.joinToTeam('HUMAN', player.id, roomId, 'A', player.username);
      this.userRoomMap.set(player.id, roomId);
      this.userSessionService.setUserRoom(player.id, roomId);
    });

    return { roomId };
  }

  setUserStatus(player_id: number, online: boolean) {
    const room_id = this.userRoomMap.get(player_id);
    if (!room_id) return;
    const room = this.rooms.get(room_id);
    if (!room) return;
    const player = room.players.get(player_id);
    if (!player) return;
    player.online = online;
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

  getSnapshot(room_id: string): Snapshot {
    const room = this.rooms.get(room_id);
    if (!room) {
      throw Error(`Room ${room_id} not found`);
    }

    // Convert playerEffects Map to array format for snapshot
    const playerEffectsArray = Array.from(room.playerEffects.entries()).map(
      ([playerId, effects]) => ({ playerId, effects })
    );

    return {
      players: [...room.players].filter(([_id, p]) => p.online).map(([id, p]) => ({
        id: id,
        ...p,
      })),
      ball: room.ball,
      goal: room.goalCelebrity,
      cooldown: room.kickOff,
      time: room.getTime(),
      status: room.status,
      result: {
        red: room.teams.B.getGoals(),
        blue: room.teams.A.getGoals(),
      },
      matchResult: room.status === 'ended' ? room.getMatchResult() : undefined,
      powerups: Array.from(room.activePowerups.values()),
      playerEffects: playerEffectsArray,
    };
  }
}
