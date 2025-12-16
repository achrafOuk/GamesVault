interface User {
	id: string;
	username: string;
}

type GameStatus = "waiting" | "playing" | "paused" | "ended";

type GameTypes = "ping_pong" | "exploding_kittens";

interface Player extends Pick<User, "id" | "username"> {}

interface Room {
	id: string;
	players: Player[];
	gameType: GameTypes;
}

interface Result {
	winner: Player;
}

export abstract class Game {
	protected canvas: HTMLCanvasElement;
	protected context: CanvasRenderingContext2D;

	protected room: Room;
	protected status: GameStatus;
	protected result: Result | null;
	protected constructor(room: Room) {
		this.canvas = document.getElementById("game") as HTMLCanvasElement;
		this.canvas.width = window.innerWidth;
		this.canvas.height = window.innerHeight;
		this.context = this.canvas.getContext("2d") as CanvasRenderingContext2D;

		this.room = room;
		this.status = "waiting";
		this.result = null;
	}
	init() {}
	update() {}
	draw() {}
	pause() {
		this.status = "paused";
	}
	resume() {
		this.status = "playing";
	}
}

export class PingPongGame extends Game {
	protected paddle_position: number;
	constructor(room: Room) {
		super(room);
		this.paddle_position = 10;
	}
	init() {
		this.context.fillStyle = "black";
		this.context.rect(0, 0, this.canvas.width, this.canvas.height);
		this.context.fill();
	}
	update() {
		if (this.paddle_position > this.context.canvas.height - 150) return;
		this.paddle_position += 5;
	}
	draw() {
		super.draw();
		this.context.fillStyle = "white";
		this.context.fillRect(10, 10 + this.paddle_position, 100, 100);
	}
}

export function main() {
	const game = new PingPongGame({
		id: "123",
		players: [],
		gameType: "ping_pong",
	});
	game.init();
	const play = () => {
		game.update();
		game.draw();
		requestAnimationFrame(play);
	};
	play();
}
