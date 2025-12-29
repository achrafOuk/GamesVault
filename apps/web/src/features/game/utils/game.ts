interface User {
    id: string;
    username: string;
}

type GameStatus = "waiting" | "playing" | "paused" | "ended";

type GameTypes = "foot" | "exploding_kittens";

interface Player extends Pick<User, "id" | "username"> {}

interface Result {
    winner: Player;
}

export abstract class Game {
    protected canvas: HTMLCanvasElement;
    protected context: CanvasRenderingContext2D;
    readonly aspect_ratio: number;

    protected status: GameStatus;
    protected result: Result | null;
    protected constructor() {
        this.canvas = document.getElementById("game") as HTMLCanvasElement;
        this.context = this.canvas.getContext("2d") as CanvasRenderingContext2D;
        this.aspect_ratio = 0.5;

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
    resize(width: number) {
        this.canvas.width = width;
        this.canvas.height = (width * this.aspect_ratio);
    }
}