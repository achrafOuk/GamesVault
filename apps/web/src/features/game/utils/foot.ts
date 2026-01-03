import { io, type Socket } from "socket.io-client";
import { ASSETS } from "@/features/game/constants";
import type { PlayerInput } from "@/features/game/interfaces/player";
import type { Snapshot } from "@/features/game/interfaces/snapshot";
import { AssetsManager } from "@/features/game/render/assets-manger";
import { FootballRenderer } from "@/features/game/render/foot-render";
import { Game } from "@/features/game/utils/game";

export class FootBall extends Game {
	protected keys: Record<string, boolean>;
	protected asset: AssetsManager;
	protected renderer: FootballRenderer;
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
		this.asset = new AssetsManager();
		this.renderer = new FootballRenderer(this.drawer, this.asset);
		this.player_id = playerId;
		this.snapshot = {
			ball: {
				position: { x: 0, y: 0 },
				radius: 0.1,
				ownerId: null,
				velocity: { x: 0, y: 0 },
				angle: 0,
			},
			players: [],
		};
		this.player_radius = 0;
	}

	setKeys(key: string, state: boolean) {
		this.keys[key] = state;
	}

	async init() {
		await this.asset.load(ASSETS);
		this.socket.emit("join-room", {
			room_id: "1",
			player_id: this.player_id,
		});
	}

	update() {
		const input: PlayerInput = {
			up: this.keys.w,
			down: this.keys.s,
			right: this.keys.d,
			left: this.keys.a,
			turn_right: this.keys.ArrowRight,
			turn_left: this.keys.ArrowLeft,
			kick: this.keys[" "],
			pass: false,
		};
		this.socket.emit("input", {
			room_id: "1",
			player_id: this.player_id,
			input: input,
		});

		this.socket.emit(
			"get-snapshot",
			{
				room_id: "1",
			},
			(reply: Snapshot | null | undefined) => {
				if (!reply) return;
				this.snapshot = reply;
				this.player_radius = reply.players[0].radius;
			},
		);
	}

	draw() {
		this.drawer.drawBg("black");
		this.drawer.drawBorder("white");
		console.log(this.asset.isReady());
		if (!this.asset.isReady()) {
			return;
		}
		this.renderer.renderField();
		this.renderer.renderPlayers(this.snapshot);
		this.renderer.renderBall(this.snapshot);
		this.drawer.drawRect(200, 10, 200, 20, "white");
	}
}
