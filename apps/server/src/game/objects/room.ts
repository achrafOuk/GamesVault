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
  TICK_RATE,
} from '../constants/game';
import { applyPlayerBallInteractions } from '../interactions/player.interactions';
import { Ball } from './ball';
import { PlayerInput } from '@ft_transcendence/shared';
import { Player } from '../interfaces/player';

export class Room {
  teams: {
    A: Team;
    B: Team;
  };
  ball: Ball;
  players: Map<number, Player>;
  private tick: number;
  private matchDurationMinutes: number;
  private matchClockScale: number;
  private matchTotalSeconds: number;
  interval: NodeJS.Timeout;
  goalCelebrity: number;
  status: 'waiting' | 'paused' | 'playing' | 'ended';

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
    this.ball = new Ball();
    this.goalCelebrity = 0;
    this.interval = setInterval(() => {}, 1000);
    this.status = 'waiting';
    this.start();
  }

  getTime(): number {
    this.goalCelebrity -= (this.tick % TICK_RATE ? 0 : 1) * Number(this.goalCelebrity > 0);
    const elapsedSeconds = Math.floor(this.tick / TICK_RATE);
    const scaledSeconds = Math.floor(elapsedSeconds * this.matchClockScale);
    return Math.min(scaledSeconds, this.matchTotalSeconds);
  }

  start() {
    let allOnline = true;
    this.players.forEach((player) => {
      allOnline = allOnline && player.online;
    });
    this.interval = setInterval(() => {
      this.update();
    }, 1000 / TICK_RATE);
  }

  stop() {
    if (this.interval) {
      clearInterval(this.interval);
    }
  }

  resetFieldPositions() {
    this.ball.reset();
    this.players.forEach((player) => {
      player.spawn(player.teamId === '1' ? 'left' : 'right');
    })
  }

  goalOnRight() {
    this.goalCelebrity = 5;
    this.teams.A.IncrementGoal();
    this.resetFieldPositions();
  }

  goalOnLeft() {
    this.goalCelebrity = 5;
    this.teams.B.IncrementGoal();
    this.resetFieldPositions();
  }

  join(type: 'HUMAN' | 'AI', player_id: number, room_id: string): Player {
    const alreadyJoined = this.players.get(player_id);
    if (alreadyJoined) return alreadyJoined;
    const team = this.players.size % 2 === 0 ? this.teams.A : this.teams.B;
    const player = new Player(room_id, team.id, type, team.size());
    this.players.set(player_id, player);
    player.spawn(team.id === '1' ? 'left' : 'right');
    return player;
  }

  joinToTeam(
    type: 'HUMAN' | 'AI',
    player_id: number,
    room_id: string,
    teamKey: 'A' | 'B',
  ): Player {
    const alreadyJoined = this.players.get(player_id);
    if (alreadyJoined) return alreadyJoined;

    const team = teamKey === 'A' ? this.teams.A : this.teams.B;
    const player = new Player(room_id, team.id, type, team.size());
    this.players.set(player_id, player);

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
    applyPlayerInputSystem(player, input);
    applyPlayerBallInteractions(player_id, input, this.ball);
  }

  private update() {
    this.tick++;
    for (const [id, player] of this.players) {
      const input = player.inputBuffer.shift();
      this.applyInputs(id, player, input);
      for (const [, player2] of this.players) {
        PlayerCollisionSystem(player, player2);
      }
      pickUpBallSystem(id, player, this.ball);
      moveBallSystem(
        this.ball,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        this.players.get(this.ball.ownerId || -1) || null,
      );
      goalDecisionSystem.check(this);
    }
  }
}
