import {io, type Socket} from "socket.io-client";

import type {Player, PlayerInput} from "@/features/game/interfaces/player";
import {Game} from "@/features/game/utils/game";
import type {Snapshot} from "@/features/game/interfaces/snapshot";

export const FIELD = {width: 2, height: 1};
export const ASPECT_RATIO = 0.5;
export const GOAL_HEIGHT = 0.5;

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
    async init() {
        await this.drawer.load_assets([{
            name: "blue_1",
            path: "/game_1_imgs/blue/1.png",
        }])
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
        this.drawer.drawBg("black");
        this.drawer.drawBorder("red");
        this.snapshot.players.forEach((player: Player) => {
            this.drawer.drawAsset(player.position.x, player.position.y, player.radius);
            const indicator_pos = {
                x: player.position.x + Math.cos(player.angle) * 0.03,
                y: player.position.y + Math.sin(player.angle) * 0.03,
            }
            this.drawer.drawCircle(indicator_pos.x, indicator_pos.y, 0.04, "green");
        })
        const ball = this.snapshot.ball;
        this.drawer.drawCircle(ball.position.x, ball.position.y, ball.radius, "yellow");
    }
}