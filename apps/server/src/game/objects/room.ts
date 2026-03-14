import { Team } from './team';
import {
  applyPlayerInputSystem,
  PlayerCollisionSystem,
} from '../systems/player.systems';
import {
  goalDecisionSystem,
  moveBallSystem,
  pickUpBallSystem,
} from '../systems/ball.systems';
import {
  spawnPowerupSystem,
  checkPowerupCollisions,
  updatePlayerEffects,
  removeExpiredPowerups,
  POWERUP_CONSTANTS,
} from '../systems/powerup.systems';
import {
  TICK_RATE,
} from '../constants/game';
import { applyPlayerBallInteractions } from '../interactions/player.interactions';
import { Ball } from './ball';
import { MatchResult, MatchWinner, PlayerInput, PlayerMatchStats, Powerup, PlayerEffect, Snapshot } from '@ft_transcendence/shared';
import { Player } from '../interfaces/player';

export class Room {
  teams: {
    A: Team;
    B: Team;
  };
  ball: Ball;
  players: Map<number, Player>;
  activePowerups: Map<string, Powerup>;
  playerEffects: Map<number, PlayerEffect[]>;
  private tick: number;
  private matchDurationMinutes: number;
  private matchClockScale: number;
  private matchTotalSeconds: number;
  private playerStats: Map<number, PlayerMatchStats>;
  private powerupIdCounter: number;
  private lastPowerupSpawnTick: number;
  interval: NodeJS.Timeout | null;
  goalCelebrity: number;
  kickOff: number;
  goldenGoalBanner: number;
  phase: 'regulation' | 'golden-goal';
  status: Snapshot['status'];
  private pendingGoldenGoalEnd: boolean;

  constructor(matchDurationMinutes = 1) {
    this.tick = 0;
    this.matchDurationMinutes = Math.max(1, matchDurationMinutes);
    this.matchTotalSeconds = 90 * 60;
    this.matchClockScale =
      this.matchTotalSeconds / (this.matchDurationMinutes * 60);
    this.teams = {
      A: new Team('1', 'team a'),
      B: new Team('2', 'team b'),
    };
    this.players = new Map();
    this.playerStats = new Map();
    this.activePowerups = new Map();
    this.playerEffects = new Map();
    this.powerupIdCounter = 0;
    this.lastPowerupSpawnTick = 0;
    this.ball = new Ball();
    this.goalCelebrity = 0;
    this.goldenGoalBanner = 0;
    this.phase = 'regulation';
    this.pendingGoldenGoalEnd = false;
    this.interval = null;
    this.status = 'waiting';
    this.start();
    this.kickOff = 0;
  }

  getTime(): number {
    const elapsedSeconds = Math.floor(this.tick / TICK_RATE);
    const scaledSeconds = Math.floor(elapsedSeconds * this.matchClockScale);
    if (this.phase === 'golden-goal') {
      return scaledSeconds;
    }
    return Math.min(scaledSeconds, this.matchTotalSeconds);
  }

  start() {
    if (this.interval) return;
    this.interval = setInterval(() => {
      this.update();
    }, 1000 / TICK_RATE);
  }

  private allPlayersOnline(): boolean {
    if (this.players.size === 0) return false;
    for (const [, player] of this.players) {
      if (!player.online) return false;
    }
    return true;
  }

  private beginKickoffCountdown() {
    this.status = 'playing';
    this.kickOff = 3;
  }

  private beginGoldenGoal() {
    this.phase = 'golden-goal';
    this.goldenGoalBanner = 2;
  }

  private isFrozen(): boolean {
    return this.goalCelebrity > 0 || this.kickOff > 0 || this.goldenGoalBanner > 0;
  }

  private endGame() {
    this.status = 'ended';
    this.stop();
  }

  stop() {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
  }

  resetFieldPositions() {
    this.ball.reset();
    this.players.forEach((player) => {
      player.spawn(player.teamId === '1' ? 'left' : 'right');
    })
  }

  goalOnRight() {
    this.goalCelebrity = 3;
    this.teams.A.IncrementGoal();
    this.recordGoal('A');
    if (this.phase === 'golden-goal') {
      this.pendingGoldenGoalEnd = true;
    }
  }

  goalOnLeft() {
    this.goalCelebrity = 3;
    this.teams.B.IncrementGoal();
    this.recordGoal('B');
    if (this.phase === 'golden-goal') {
      this.pendingGoldenGoalEnd = true;
    }
  }

  joinToTeam(
    type: 'HUMAN' | 'AI',
    player_id: number,
    room_id: string,
    teamKey: 'A' | 'B',
    nickname: string
  ): Player {
    const alreadyJoined = this.players.get(player_id);
    if (alreadyJoined) return alreadyJoined;

    const team = teamKey === 'A' ? this.teams.A : this.teams.B;
    const player = new Player(room_id, team.id, type, team.size(), nickname);
    const teamColor = teamKey === 'A' ? 'blue' : 'red';
    
    this.players.set(player_id, player);
    this.playerStats.set(player_id, {
      userId: player_id,
      nickname,
      team: teamColor,
      goals: 0,
      assists: 0,
    });

    team.addPlayer(player_id);
    player.spawn(team.id === '1' ? 'left' : 'right');
    return player;
  }

  receiveInput(player_id: number, input: PlayerInput) {
    const player = this.players.get(player_id);

    if (!player) return;

    player.inputBuffer.push(input);

    if (player.inputBuffer.length > 30) {
      player.inputBuffer.shift();
    }
  }

  applyInputs(
    player_id: number,
    player: Player,
    input: PlayerInput | undefined,
  ) {
    if (!input) return;
    const effects = this.playerEffects.get(player_id) || null;
    applyPlayerInputSystem(player, input, effects);
    applyPlayerBallInteractions(player_id, input, this.ball, effects);
  }

  private recordGoal(scoringTeamKey: 'A' | 'B') {
    const scorerId = this.ball.lastOwnerId ?? this.ball.ownerId;
    if (!scorerId) return;
    const scorer = this.players.get(scorerId);
    if (!scorer || scorer.teamId !== this.teams[scoringTeamKey].id) return;

    const scorerStats = this.playerStats.get(scorerId);
    if (scorerStats) scorerStats.goals += 1;

    const assistId = this.ball.lastAssistId;
    if (!assistId || assistId === scorerId) return;
    const assistPlayer = this.players.get(assistId);
    if (!assistPlayer || assistPlayer.teamId !== scorer.teamId) return;
    const assistStats = this.playerStats.get(assistId);
    if (assistStats) assistStats.assists += 1;
  }

  getMatchResult(): MatchResult {
    const playerStats: PlayerMatchStats[] = Array.from(this.playerStats.values());

    const redScore = this.teams.B.getGoals();
    const blueScore = this.teams.A.getGoals();
    
    let winner: MatchWinner = 'draw';
    if (redScore > blueScore) winner = 'red';
    if (blueScore > redScore) winner = 'blue';

    let mvpUserId: number | null = null;
    let bestScore = -1;
    for (const [playerId, stats] of this.playerStats) {
      const score = stats.goals * 2 + stats.assists;
      if (score > bestScore) {
        bestScore = score;
        mvpUserId = playerId;
      }
    }
    
    return {
      winner,
      blueScore,
      redScore,
      duration: this.getTime(),
      mvpUserId,
      playerStats,
    };
  }

  private update() {
    if (this.status === 'ended') return;

    if (this.status === 'waiting' && this.allPlayersOnline()) {
      this.beginKickoffCountdown();
    }

    this.tick++;

    if (this.tick % TICK_RATE === 0) {
      if (this.goalCelebrity > 0) {
        this.goalCelebrity -= 1;
        if (this.goalCelebrity === 0) {
          if (this.pendingGoldenGoalEnd) {
            this.pendingGoldenGoalEnd = false;
            this.endGame();
            return;
          }
          this.resetFieldPositions();
        }
      }
      if (this.kickOff > 0) {
        this.kickOff -= 1;
      }
      if (this.goldenGoalBanner > 0) {
        this.goldenGoalBanner -= 1;
      }
    }

    // Powerup systems
    updatePlayerEffects(this.playerEffects, this.tick);
    removeExpiredPowerups(this.activePowerups, this.tick);
    
    // Spawn powerups at intervals
    if (this.tick - this.lastPowerupSpawnTick >= POWERUP_CONSTANTS.SPAWN_INTERVAL) {
      this.lastPowerupSpawnTick = this.tick;
      spawnPowerupSystem(
        this.activePowerups,
        this.ball,
        this.players,
        { value: this.powerupIdCounter },
        this.tick,
      );
    }

    for (const [id, player] of this.players) {
      const input = player.inputBuffer.shift();
      if (this.isFrozen()) continue;
      this.applyInputs(id, player, input);
      for (const [, player2] of this.players) {
        PlayerCollisionSystem(player, player2);
      }
      pickUpBallSystem(id, player, this.ball);
    }

    if (!this.isFrozen()) {
      moveBallSystem(
        this.ball,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        this.players.get(this.ball.ownerId || -1) || null,
      );
      goalDecisionSystem.check(this);
    }

    // Check powerup pickups after player movement
    checkPowerupCollisions(
      this.activePowerups,
      this.playerEffects,
      this.players,
      this.tick,
    );

    if (this.phase !== 'golden-goal' && this.getTime() >= this.matchTotalSeconds) {
      if (this.teams.A.getGoals() === this.teams.B.getGoals()) {
        this.beginGoldenGoal();
      } else {
        this.endGame();
      }
    }
  }
}
