import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { randomUUID } from 'crypto';
import { Room } from './objects/room';
import { RoomAssignment } from './interfaces/room-assignment';
import { MatchResult, PlayerInput, Snapshot } from '@ft_transcendence/shared';
import { UsersSessionService } from 'src/users/users-session.service';
import { Match } from './entities/match.entity';
import { PlayerMatchStats } from './entities/player-match-stats.entity';

@Injectable()
export class GameService {
  protected rooms: Map<string, Room> = new Map();
  protected userRoomMap: Map<number, string> = new Map();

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
      phase: room.phase,
      centerMessage: room.goldenGoalBanner > 0 ? 'GOLDEN GOAL' : null,
      centerMessageTimer: room.goldenGoalBanner,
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
  }
}
