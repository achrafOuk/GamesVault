import {Team} from "./team";
import {Player} from "./player";
import {
    applyPlayerBallInteractions,
    applyPlayerInput,
    moveBall,
    pickUpBall,
    PlayerCollisionSystem,
    PlayerInput
} from "./player.input";

export const TICK_RATE = 60;
export const SPEED = 1 / TICK_RATE;
export const PLAYER_RADIUS = 0.1;
export const BALL_RADIUS = 0.03;
export const TURN_SPEED = SPEED * 4;
export const MOVE_SPEED = SPEED / 4;
export const FRICTION_DECREMENT = SPEED * (2 / 1000);
export const WORLD_WIDTH = 2;
export const WORLD_HEIGHT = 1;

export class Ball {
    constructor() {
        this.position = {x: 0.5, y: 0.5},
        this.velocity = {x: 0, y: 0},
        this.d = {x: 1, y: 1},
        this.friction = 0,
        this.radius = BALL_RADIUS,
        this.status = "started",
        this.angle = 0,
        this.ownerId = null
    };
    position: { x: number; y: number };
    velocity: { x: number; y: number };
    friction: number;
    d: {x: number; y: number };
    status: "owned" | "kicked" | "started";
    radius: number;
    angle: number;
    ownerId: string | null;
}

export class Room {
    teams: {
        A: Team,
        B: Team,
    }
    ball: Ball;
    players: Map<string, Player>;
    private tick: number;
    interval: NodeJS.Timeout;

    constructor() {
        this.tick = 0;
        this.teams = {
            A: new Team("1","team a"),
            B: new Team("2","team b")
        };
        this.players = new Map();
        this.ball = new Ball();
        this.start();
    }

    start() {
        this.interval = setInterval(() => {
            this.update()
        }, 1000 / TICK_RATE);
    }

    join(type: "HUMAN" | "AI", player_id: string, room_id: string) {
        const alreadyJoined = this.players.get(player_id);
        if (alreadyJoined)
            return alreadyJoined;
        const team = this.players.size % 2 === 0 ?  this.teams.A : this.teams.B;
        const player = {
            id: player_id,
            controller: type,
            angle: 0,
            inputBuffer: [],
            teamId: team.id,
            radius: PLAYER_RADIUS,
            roomId: room_id,
            position: {
                x: PLAYER_RADIUS * WORLD_WIDTH,
                y: PLAYER_RADIUS * WORLD_HEIGHT * (this.players.size + 1) * 2
            }
        };

        this.players.set(player.id, player);
        if (this.players.size % 2 === 0) {
            this.teams.A.addPlayer(player_id);
        }
        else {
            this.teams.B.addPlayer(player_id);
        }
        return player;
    }

    receiveInput(player_id: string, input: PlayerInput) {
        const player = this.players.get(player_id);

        if (!player)
            return;

        player.inputBuffer.push(input);

        if (player.inputBuffer.length > 30) {
            player.inputBuffer.shift();
        }
    }

    applyInputs(player_id: string, player: Player, input: PlayerInput | undefined) {
            if (!input) return;
            applyPlayerInput(player, input);
            for (const [id, player2] of this.players) {
                PlayerCollisionSystem(player, player2);
            }
            applyPlayerBallInteractions(player_id, input, this.ball)
    }

    private update() {
        this.tick++;
        for (const [id, player] of this.players) {
            const input = player.inputBuffer.shift();
            this.applyInputs(id, player, input);
            pickUpBall(id, player, this.ball);
            moveBall(this.ball, this.players.get(this.ball.ownerId || "") || null)

        }
    }
}