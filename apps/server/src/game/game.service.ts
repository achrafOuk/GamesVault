import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { randomUUID } from 'crypto';
import { Room } from './objects/room';
import { RoomAssignment } from './interfaces/room-assignment';
import { MatchResult, PlayerInput } from '@ft_transcendence/shared';
import { UsersSessionService } from 'src/users/users-session.service';
import { Match } from './entities/match.entity';
import { PlayerMatchStats } from './entities/player-match-stats.entity';

@Injectable()
export class GameService {
  private static readonly DISCONNECT_GRACE_MS = 30_000;
  protected rooms: Map<string, Room> = new Map();
  protected userRoomMap: Map<number, string> = new Map();
  protected disconnectTimeouts: Map<number, NodeJS.Timeout> = new Map();
  protected disconnectedRoomByUser: Map<number, string> = new Map();
  protected savedMatchRooms: Set<string> = new Set();

  constructor(
    private readonly userSessionService: UsersSessionService,
    @InjectRepository(Match)
    private readonly matchRepository: Repository<Match>,
    @InjectRepository(PlayerMatchStats)
    private readonly playerStatsRepository: Repository<PlayerMatchStats>,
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
    room.setPlayerOnline(player_id, online);
  }

  onPlayerConnected(player_id: number) {
    this.clearDisconnectTimer(player_id);
    this.disconnectedRoomByUser.delete(player_id);
    this.setUserStatus(player_id, true);
  }

  onPlayerDisconnected(player_id: number) {
    const room_id = this.userRoomMap.get(player_id);
    if (!room_id) return;
    const room = this.rooms.get(room_id);
    if (!room || room.status === 'ended') return;

    this.setUserStatus(player_id, false);
    this.clearDisconnectTimer(player_id);
    this.disconnectedRoomByUser.set(player_id, room_id);

    const timeout = setTimeout(() => {
      this.handleDisconnectTimeout(player_id, room_id, timeout);
    }, GameService.DISCONNECT_GRACE_MS);

    this.disconnectTimeouts.set(player_id, timeout);
  }

  private clearDisconnectTimer(player_id: number) {
    const timeout = this.disconnectTimeouts.get(player_id);
    if (!timeout) return;
    clearTimeout(timeout);
    this.disconnectTimeouts.delete(player_id);
  }

  private handleDisconnectTimeout(
    player_id: number,
    room_id: string,
    timeout: NodeJS.Timeout,
  ) {
    const activeTimeout = this.disconnectTimeouts.get(player_id);
    if (!activeTimeout || activeTimeout !== timeout) {
      return;
    }
    this.disconnectTimeouts.delete(player_id);

    const trackedRoom = this.disconnectedRoomByUser.get(player_id);
    if (trackedRoom !== room_id) return;
    this.disconnectedRoomByUser.delete(player_id);

    const room = this.rooms.get(room_id);
    if (!room || room.status === 'ended') return;

    if (room.isPlayerOnline(player_id) || room.isPlayerQuit(player_id)) return;

    room.markPlayerQuit(player_id);

    const losingTeam = room.getForfeitLosingTeam();
    if (!losingTeam) return;

    room.endByForfeit(losingTeam);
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

    for (const playerId of room.getPlayerIds()) {
      this.clearDisconnectTimer(playerId);
      this.disconnectedRoomByUser.delete(playerId);
    }

    room.stop();
    for (const playerId of room.getPlayerIds()) {
      this.userRoomMap.delete(playerId);
    }
    this.savedMatchRooms.delete(roomId);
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
    return room.getSnapshot();
  }

  getActiveRooms(): { roomId: string; status: string; playerCount: number }[] {
    const result: { roomId: string; status: string; playerCount: number }[] = [];
    for (const [roomId, room] of this.rooms) {
      if (room.status === 'ended') continue;
      result.push({
        roomId,
        status: room.status,
        playerCount: room.getPlayerIds().length,
      });
    }
    return result;
  }

  shouldSaveMatchResult(roomId: string): boolean {
    if (this.savedMatchRooms.has(roomId)) return false;
    this.savedMatchRooms.add(roomId);
    return true;
  }

  /**
   * Save match results to database
   * @param matchResult - The match result from room.getMatchResult()
   * @returns The saved match entity with ID
   */
  async saveMatchResult(matchResult: MatchResult, roomId: string): Promise<Match> {
    // Create match entity
    const match = this.matchRepository.create({
      roomId: roomId,
      winner: matchResult.winner,
      blueScore: matchResult.blueScore,
      redScore: matchResult.redScore,
      duration: matchResult.duration,
      mvpUserId: matchResult.mvpUserId,
    });

    // Create player stats entities
    const playerStats = matchResult.playerStats.map((stat) => {
      return this.playerStatsRepository.create({
        userId: stat.userId,
        nickname: stat.nickname,
        team: stat.team,
        goals: stat.goals,
        assists: stat.assists,
        matchId: match.id, // This will be set correctly after match is saved due to cascade
      });
    });

    match.playerStats = playerStats;

    // Save with cascade (will save playerStats too)
    return await this.matchRepository.save(match);
  }

  /**
   * Get match history for a specific user
   * @param userId - The user ID
   * @param limit - Maximum number of matches to return (default: 10)
   * @returns Array of matches where user participated
   */
  async getUserMatchHistory(userId: number, limit = 10): Promise<Match[]> {
    return await this.matchRepository
      .createQueryBuilder('match')
      .leftJoinAndSelect('match.playerStats', 'stats')
      .where('stats.userId = :userId', { userId })
      .orderBy('match.playedAt', 'DESC')
      .limit(limit)
      .getMany();
  }

  /**
   * Get detailed statistics for a user
   * @param userId - The user ID
   * @returns Aggregated statistics
   */
  async getUserStats(userId: number) {
    const stats = await this.playerStatsRepository
      .createQueryBuilder('stats')
      .select('SUM(stats.goals)', 'totalGoals')
      .addSelect('SUM(stats.assists)', 'totalAssists')
      .addSelect('COUNT(stats.id)', 'totalMatches')
      .where('stats.userId = :userId', { userId })
      .getRawOne();

    const wins = await this.matchRepository
      .createQueryBuilder('match')
      .leftJoin('match.playerStats', 'stats')
      .where('stats.userId = :userId', { userId })
      .andWhere(
        '((stats.team = :blue AND match.winner = :blue) OR (stats.team = :red AND match.winner = :red))',
        { userId, blue: 'blue', red: 'red' }
      )
      .getCount();

    const mvpCount = await this.matchRepository
      .count({ where: { mvpUserId: userId } });

    return {
      totalGoals: parseInt(stats?.totalGoals || '0'),
      totalAssists: parseInt(stats?.totalAssists || '0'),
      totalMatches: parseInt(stats?.totalMatches || '0'),
      wins,
      mvpCount,
    };
  }

  /**
   * Get match details by ID
   * @param matchId - The match ID
   * @returns Match with all player stats or null if not found
   */
  async getMatchById(matchId: number): Promise<Match | null> {
    return await this.matchRepository.findOne({
      where: { id: matchId },
      relations: ['playerStats'],
    });
  }

  async reset() {
    await this.matchRepository.deleteAll();
    await this.playerStatsRepository.deleteAll();
    this.savedMatchRooms.clear();
  }
}
