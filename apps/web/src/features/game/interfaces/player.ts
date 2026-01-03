export interface PlayerInput {
	up: boolean;
	down: boolean;
	right: boolean;
	left: boolean;
	turn_right: boolean;
	turn_left: boolean;
	kick: boolean;
	pass: boolean;
}

export interface Player {
	id: string;
	teamId: string;
	roomId: string;
	radius: number;
	position: Record<"x" | "y", number>;
	angle: number;
	controller: "HUMAN" | "AI";
	inputBuffer: PlayerInput[];
}
