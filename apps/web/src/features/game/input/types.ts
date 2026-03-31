import type { PlayerInput } from "@/features/game/interfaces/player";

export type InputDirection = "up" | "down" | "left" | "right";
export type InputAction = "kick" | "pass";

export const createDefaultPlayerInput = (): PlayerInput => ({
	up: false,
	down: false,
	left: false,
	right: false,
	turn_left: false,
	turn_right: false,
	kick: false,
	pass: false,
});
