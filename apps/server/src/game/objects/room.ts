import { Team } from './team';
import { CountdownTimer } from './countdown-timer';
import { MatchClock } from './match-clock';
import { ScoreTracker } from './score-tracker';
import { PowerupManager } from './powerup-manager';
import {
  applyPlayerInputSystem,
  PlayerCollisionSystem,
} from '../systems/player.systems';
import {
  checkGoalScored,
  moveBallSystem,
  pickUpBallSystem,
} from '../systems/ball.systems';
import {
  TICK_RATE,
  GOAL_CELEBRATION_SECONDS,
  KICKOFF_COUNTDOWN_SECONDS,
  GOLDEN_GOAL_BANNER_SECONDS,
  MATCH_DISPLAY_TOTAL_SECONDS,
  MATCH_EXTRA_TIME_TOTAL_SECONDS,
  FORFEIT_SCORE,
} from '../constants/game';
import { applyPlayerBallInteractions } from '../interactions/player.interactions';
import { Ball } from './ball';
import { MatchResult, PlayerInput, Snapshot } from '@ft_transcendence/shared';
import { Player } from '../interfaces/player';
import { RoomConfig } from '../interfaces/room-config';

export class Room {
  private readonly teams: { A: Team; B: Team };
  private readonly ball: Ball;
  private readonly players: Map<number, Player>;
  private readonly goalCelebration = new CountdownTimer();
  private readonly kickOff = new CountdownTimer();
  private readonly goldenGoalBanner = new CountdownTimer();
  private readonly clock: MatchClock;
  private readonly scoreTracker = new ScoreTracker();
  private readonly powerups = new PowerupManager();
  private phase: 'regulation' | 'golden-goal';
  private _status: Snapshot['status'];
  private interval: NodeJS.Timeout | null;
  private pendingGoldenGoalEnd: boolean;
  private readonly onGameEnd: (room: Room) => void;
  private readonly onTick: (room: Room) => void;
  public readonly teamAId?: number;
  public readonly teamBId?: number;
  public readonly fieldColor: 'green' | 'black';

  constructor(onGameEnd: (room: Room) => void, onTick: (room: Room) => void, config?: RoomConfig) {
    const matchDurationMinutes = config?.matchDurationMinutes ?? 1;
    this.onGameEnd = onGameEnd;
    this.onTick = onTick;
    this.teamAId = config?.teamAId;
    this.teamBId = config?.teamBId;
    this.fieldColor = config?.fieldColor ?? 'green';
    this.clock = new MatchClock(matchDurationMinutes);
    this.teams = {
      A: new Team('1', 'team a'),
      B: new Team('2', 'team b'),
    };
    this.players = new Map();
    this.ball = new Ball();
    this.phase = 'regulation';
    this.pendingGoldenGoalEnd = false;
    this.interval = null;
    this._status = 'waiting';
    this.start();
  }

  // --- Public API ---

  get status(): Snapshot['status'] {
    return this._status;
  }

  getTime(): number {
    return this.clock.getDisplayTime(this.phase);
  }

  stop(): void {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
  }

  joinToTeam(
    type: 'HUMAN' | 'AI',
    player_id: number,
    room_id: string,
    teamKey: 'A' | 'B',
    nickname: string,
  ): Player {
    const existing = this.players.get(player_id);
    if (existing) return existing;

    const team = this.teams[teamKey];
    const player = new Player(room_id, team.id, type, team.size(), nickname);
    const teamColor = teamKey === 'A' ? 'blue' : 'red';

    this.players.set(player_id, player);
    this.scoreTracker.register(player_id, nickname, teamColor);
    team.addPlayer(player_id);
    player.spawn(team.id === '1' ? 'left' : 'right');
    return player;
  }

  receiveInput(player_id: number, input: PlayerInput): void {
    const player = this.players.get(player_id);
    if (!player) return;
    player.currentInput = input;
  }

  setPlayerOnline(player_id: number, online: boolean): void {
    const player = this.players.get(player_id);
    if (!player) return;
    if (online && player.quit) return;
    player.online = online;
  }

  isPlayerOnline(player_id: number): boolean {
    return this.players.get(player_id)?.online ?? false;
  }

  isPlayerQuit(player_id: number): boolean {
    return this.players.get(player_id)?.quit ?? false;
  }

  markPlayerQuit(player_id: number): boolean {
    const player = this.players.get(player_id);
    if (!player || player.quit) return false;
    player.quit = true;
    player.online = false;
    return true;
  }

  getPlayerIds(): number[] {
    return Array.from(this.players.keys());
  }

  getForfeitLosingTeam(): 'A' | 'B' | null {
    const activeA = this.activePlayersInTeam(this.teams.A.id);
    const activeB = this.activePlayersInTeam(this.teams.B.id);
    if (activeA === 0) return 'A';
    if (activeB === 0) return 'B';
    return null;
  }

  endByForfeit(losingTeam: 'A' | 'B'): void {
    if (this._status === 'ended') return;

    const winningTeam: 'A' | 'B' = losingTeam === 'A' ? 'B' : 'A';
    this.teams[losingTeam].setGoals(0);
    this.teams[winningTeam].setGoals(FORFEIT_SCORE);

    this.goalCelebration.reset();
    this.kickOff.reset();
    this.goldenGoalBanner.reset();
    this.pendingGoldenGoalEnd = false;
    this.endGame();
  }

  getMatchResult(): MatchResult {
    return this.scoreTracker.getMatchResult(this.teams, this.getTime());
  }

  getSnapshot(): Snapshot {
    const playerEffectsArray = Array.from(this.powerups.getPlayerEffects().entries()).map(
      ([playerId, effects]) => ({ playerId, effects }),
    );

    return {
      players: [...this.players]
        .filter(([, p]) => p.online)
        .map(([id, p]) => ({ id, ...p })),
      ball: this.ball,
      goal: this.goalCelebration.remaining,
      cooldown: this.kickOff.remaining,
      phase: this.phase,
      centerMessage: this.goldenGoalBanner.active ? 'GOLDEN GOAL' : null,
      centerMessageTimer: this.goldenGoalBanner.remaining,
      time: this.getTime(),
      status: this._status,
      result: {
        red: this.teams.B.getGoals(),
        blue: this.teams.A.getGoals(),
      },
      matchResult: this._status === 'ended' ? this.getMatchResult() : undefined,
      powerups: Array.from(this.powerups.getActivePowerups().values()),
      playerEffects: playerEffectsArray,
      fieldColor: this.fieldColor,
    };
  }

  // --- Private helpers ---

  private start(): void {
    if (this.interval) return;
    this.interval = setInterval(() => this.update(), 1000 / TICK_RATE);
  }

  private allPlayersOnline(): boolean {
    if (this.players.size === 0) return false;
    for (const [, player] of this.players) {
      if (player.quit) continue;
      if (!player.online) return false;
    }
    return true;
  }

  private activePlayersInTeam(teamId: string): number {
    let active = 0;
    for (const [, player] of this.players) {
      if (player.teamId === teamId && !player.quit) active += 1;
    }
    return active;
  }

  private isFrozen(): boolean {
    return this.goalCelebration.active || this.kickOff.active || this.goldenGoalBanner.active;
  }

  private endGame(): void {
    this._status = 'ended';
    this.stop();
    // Fire-and-forget: notify that game has ended
    this.onGameEnd(this);
  }

  private goalScored(teamKey: 'A' | 'B'): void {
    this.goalCelebration.start(GOAL_CELEBRATION_SECONDS);
    this.teams[teamKey].IncrementGoal();
    this.scoreTracker.recordGoal(teamKey, this.ball, this.players, this.teams);
    if (this.phase === 'golden-goal') {
      this.pendingGoldenGoalEnd = true;
    }
  }

  private resetFieldPositions(): void {
    this.ball.reset();
    this.players.forEach((player) => {
      player.spawn(player.teamId === '1' ? 'left' : 'right');
    });
  }

  // --- Game loop ---

  private update(): void {
    if (this._status === 'ended') return;

    if (this._status === 'waiting' && this.allPlayersOnline()) {
      this._status = 'playing';
      this.kickOff.start(KICKOFF_COUNTDOWN_SECONDS);
    }

    this.clock.advance();

    if (this.tickCountdowns()) return;
    this.powerups.update(this.clock.currentTick, this.ball, this.players);
    this.tickPlayers();
    this.tickBall();
    this.powerups.checkCollisions(this.players, this.clock.currentTick);
    this.checkRegulationEnd();
    this.onTick(this);
  }

  private tickCountdowns(): boolean {
    if (!this.clock.isSecondBoundary()) return false;

    if (this.goalCelebration.tick()) {
      if (this.pendingGoldenGoalEnd) {
        this.pendingGoldenGoalEnd = false;
        this.endGame();
        return true;
      }
      this.resetFieldPositions();
    }
    this.kickOff.tick();
    this.goldenGoalBanner.tick();
    return false;
  }

  private tickPlayers(): void {
    for (const [id, player] of this.players) {
      if (player.quit) continue;
      const input = player.currentInput;
      if (this.isFrozen()) continue;
      this.applyInputs(id, player, input);
      for (const [, other] of this.players) {
        PlayerCollisionSystem(player, other);
      }
      pickUpBallSystem(id, player, this.ball);
    }
  }

  private tickBall(): void {
    if (this.isFrozen()) return;
    moveBallSystem(
      this.ball,
      this.players.get(this.ball.ownerId ?? -1) ?? null,
    );
    const scoringTeam = checkGoalScored(this.ball);
    if (scoringTeam) this.goalScored(scoringTeam);
  }

  private checkRegulationEnd(): void {
    if (this.phase === 'golden-goal') {
      if (this.getTime() >= MATCH_EXTRA_TIME_TOTAL_SECONDS) {
        this.endGame();
      }
      return;
    }
    if (this.getTime() < MATCH_DISPLAY_TOTAL_SECONDS) return;

    if (this.teams.A.getGoals() === this.teams.B.getGoals()) {
      this.phase = 'golden-goal';
      this.goldenGoalBanner.start(GOLDEN_GOAL_BANNER_SECONDS);
    } else {
      this.endGame();
    }
  }

  private applyInputs(player_id: number, player: Player, input: PlayerInput | undefined): void {
    if (!input) return;
    const effects = this.powerups.getEffectsFor(player_id);
    applyPlayerInputSystem(player, input, effects);
    applyPlayerBallInteractions(player_id, input, this.ball, effects);
  }
}
