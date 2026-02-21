import type { Socket } from "socket.io-client";
import { ASSETS } from "@/features/game/constants";
import type { PlayerInput } from "@/features/game/interfaces/player";
import type { Snapshot } from "@/features/game/interfaces/snapshot";
import { AssetsManager } from "@/features/game/render/assets-manger";
import { FootballRenderer } from "@/features/game/render/foot-render";
import { Game } from "@/features/game/utils/game";
import { socketManager } from "@/utils/socket-manager";

export class FootBall extends Game {
	protected keys: Record<string, boolean>;
	protected asset: AssetsManager;
	protected renderer: FootballRenderer;
	protected snapshot: Snapshot | null;
	protected socket: Socket;
	protected player_id: number;
	protected room_id: string;
	protected player_radius: number;
	protected results: Snapshot["matchResult"] | null = null;

	constructor(roomId: string, playerId: number) {
		super();
		this.keys = {};
		this.status = "playing";
		this.socket = socketManager.connect("game");
		this.asset = new AssetsManager();
		this.renderer = new FootballRenderer(this.drawer, this.asset);
		this.player_id = playerId;
		this.room_id = roomId;
		this.snapshot = null;
		this.player_radius = 0;
	}

	setKeys(key: string, state: boolean) {
		this.keys[key] = state;
	}

	async init() {
		await this.asset.load(ASSETS);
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
		socketManager.emit("game", "input", {
			room_id: this.room_id,
			input: input,
		});

		socketManager.emit(
			"game",
			"get-snapshot",
			{
				room_id: this.room_id,
			},
			(reply: Snapshot | null | undefined) => {
				if (!reply) return;
				this.snapshot = reply;
				if (!reply.players || reply.players.length === 0) return;
				this.player_radius = reply.players[0].radius;
				this.status = reply.status;
				this.results = reply.matchResult;
			},
		);
	}

	draw() {
		this.drawer.drawBg("black");
		this.drawer.drawBorder("white");
		if (!this.asset.isReady() || !this.snapshot) {
			return;
		}
		this.renderer.renderField();
		this.renderer.renderPlayers(this.snapshot, this.player_id);
		this.renderer.renderBall(this.snapshot);
		this.renderer.renderResultBar(this.snapshot);
		this.renderer.renderGoal(this.snapshot);
		this.renderer.renderPowerup(this.snapshot);
	}

	getGameStatus() {
		return this.status;
	}

	getResults() {
		return this.results || null;
	}
}
