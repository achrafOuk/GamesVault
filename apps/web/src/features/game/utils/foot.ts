import type { Socket } from "socket.io-client";
import { ASSETS } from "@/features/game/constants";
import type { InputManager } from "@/features/game/input/input-manager";
import type { PlayerInput } from "@/features/game/interfaces/player";
import type { Snapshot } from "@/features/game/interfaces/snapshot";
import { AssetsManager } from "@/features/game/render/assets-manger";
import { FootballRenderer } from "@/features/game/render/foot-render";
import { Game } from "@/features/game/utils/game";
import { socketManager } from "@/utils/socket-manager";

export class FootBall extends Game {
	protected asset: AssetsManager;
	protected renderer: FootballRenderer;
	protected snapshot: Snapshot | null;
	protected socket: Socket | null;
	protected player_id: number;
	protected room_id: string;
	protected player_radius: number;
	protected results: Snapshot["matchResult"] | null = null;
	protected inputManager: InputManager;
	protected spectator: boolean;
	protected lastEmittedInput: string | null = null;
	protected onError?: () => void;

	constructor(
		roomId: string,
		playerId: number,
		inputManager: InputManager,
		spectator = false,
		onError?: () => void,
	) {
		super();
		this.status = "playing";
		this.socket = socketManager.connect("game");
		socketManager.joinRoom("game", `room_${roomId}`);
		this.asset = new AssetsManager();
		this.renderer = new FootballRenderer(this.drawer, this.asset);
		this.player_id = playerId;
		this.room_id = roomId;
		this.snapshot = null;
		this.player_radius = 0;
		this.inputManager = inputManager;
		this.spectator = spectator;
		this.onError = onError;

		this.socket?.on("error", () => this.onError?.());
		this.socket?.on("exception", () => this.onError?.());
		this.socket?.on("game:error", () => this.onError?.());
		this.socket?.on("match_results", (results: Snapshot["matchResult"]) => {
			this.results = results;
			this.status = "ended";
		});
		this.socket?.on("snapshot", (reply: Snapshot) => {
			if (!reply) return;
			this.snapshot = reply;
			if (!reply.players || reply.players.length === 0) return;
			this.player_radius = reply.players[0].radius;
			this.status = reply.status;
			this.results = reply.matchResult;
		});
	}

	async init() {
		await this.asset.load(ASSETS);
	}

	update() {
		if (!this.spectator) {
			const input: PlayerInput = this.inputManager.getInput();
			const inputString = JSON.stringify(input);
			if (inputString !== this.lastEmittedInput) {
				socketManager.emit("game", "input", {
					room_id: this.room_id,
					input: input,
				});
				this.lastEmittedInput = inputString;
			}
		}
	}

	draw() {
		this.drawer.drawBg("black");
		this.drawer.drawBorder("white");
		if (!this.asset.isReady() || !this.snapshot) {
			return;
		}
		this.renderer.renderField(this.snapshot);
		this.renderer.renderPlayers(this.snapshot, this.player_id);
		this.renderer.renderBall(this.snapshot);
		this.renderer.renderResultBar(this.snapshot);
		this.renderer.renderGoal(this.snapshot);
		this.renderer.renderCenterMessage(this.snapshot);
		this.renderer.renderCooldown(this.snapshot);
		this.renderer.renderPowerup(this.snapshot);
	}

	end() {
		socketManager.leaveRoom("game", `room_${this.room_id}`);
		socketManager.disconnect("game");
	}

	getGameStatus() {
		return this.status;
	}

	getResults() {
		return this.results || null;
	}
}
