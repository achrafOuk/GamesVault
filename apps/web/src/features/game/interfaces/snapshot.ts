import type { Ball } from "@/features/game/interfaces/ball";
import type { Player } from "@/features/game/interfaces/player";

export interface Snapshot {
	ball: Ball;
	players: Player[];
	time: number;
	goal: number;
	result: {
		red: number;
		blue: number;
	};
}
