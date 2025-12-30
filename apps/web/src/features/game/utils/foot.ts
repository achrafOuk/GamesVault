import {io, type Socket} from "socket.io-client";

import type {Player, PlayerInput} from "@/features/game/interfaces/player";
import {drawCircle} from "@/features/game/utils/canvas-helpers";
import {Game} from "@/features/game/utils/game";
import type {Snapshot} from "@/features/game/interfaces/snapshot";

const FIELD = {width: 2, height: 1};

export class FootBall extends Game {
    protected keys: Record<string, boolean>;
    protected snapshot: Snapshot;
    protected socket: Socket;
    protected player_id: string;
    protected player_radius: number;
    constructor(playerId: string) {
        super();
        this.keys = {};
        this.socket = io(process.env.NEXT_PUBLIC_SOCKET_SERVER, {
            transports: ["websocket"],
        });
        this.player_id = playerId;
        this.snapshot = {
            ball: {position: {x: 0, y: 0}, radius: 0.1, ownerId: null, velocity: {x: 0, y: 0}},
            players: [],
        };
        this.player_radius = 0;
    }
    setKeys(key: string, state: boolean) {
        this.keys[key] = state;
    }
    init() {
        this.context.fillStyle = "black";
        this.context.rect(0, 0, this.canvas.width, this.canvas.height);
        this.context.fill();
        this.socket.emit("join-room", {
            room_id: "1",
            player_id: this.player_id,
        });
    }
    update() {

        const input: PlayerInput = {
            down: this.keys.ArrowDown,
            up: this.keys.ArrowUp,
            right: this.keys.ArrowRight,
            left: this.keys.ArrowLeft,
            kick: this.keys[' '],
            pass: false,
        };
        this.socket.emit("input", {
            room_id: "1",
            player_id: this.player_id,
            input: input
        })

        this.socket.emit("get-snapshot", {
            room_id: "1",
        }, (reply: Snapshot | null | undefined)=> {
            if (!reply)
                return;
            this.snapshot = reply;
            this.player_radius = reply.players[0].radius;
        })
    }
    draw() {
        this.context.fillStyle = "black";
        this.context.rect(0, 0, this.canvas.width, this.canvas.height);
        this.context.fill();
        const scaleX = this.canvas.width / FIELD.width;
        const scaleY = this.canvas.height / FIELD.height;
        const scale = Math.min(scaleX, scaleY);

        const GOAL_HEIGHT = 0.5;
        this.context.fillStyle = "white";
        this.context.fillRect(0, ((FIELD.height / 2) - (GOAL_HEIGHT / 2)) * scale, 20, GOAL_HEIGHT *  scale);
        this.context.fillRect(FIELD.width * scale - 20, ((FIELD.height / 2) - (GOAL_HEIGHT / 2)) * scale, 20, GOAL_HEIGHT *  scale);
        this.snapshot.players.forEach((player: Player) => {
            const scaled_position = {
                x: scale * player.position.x,
                y: scale * player.position.y,
            }
            const player_size = this.player_radius * scale;
            drawCircle(this.context, scaled_position.x, scaled_position.y, player_size, player.teamId === "1" ? "blue" : "red");
            const indicator_pos = {
                x: scaled_position.x + Math.cos(player.angle) * 20,
                y: scaled_position.y + Math.sin(player.angle) * 20,
            }
            drawCircle(this.context, indicator_pos.x, indicator_pos.y, player_size / 3, "green");
        })
        const scaled_ball_pos = {
            x: scale * this.snapshot.ball.position.x,
            y: scale * this.snapshot.ball.position.y,
        }
        drawCircle(this.context, scaled_ball_pos.x, scaled_ball_pos.y, this.snapshot.ball.radius * scale, "yellow");
        this.context.strokeStyle = "red";
        this.context.strokeRect(0, 0, FIELD.width * scale, FIELD.height * scale);
        this.context.fill()
    }
}