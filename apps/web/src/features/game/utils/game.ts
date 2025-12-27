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

    protected status: GameStatus;
    protected result: Result | null;
    protected constructor() {
        this.canvas = document.getElementById("game") as HTMLCanvasElement;
        this.context = this.canvas.getContext("2d") as CanvasRenderingContext2D;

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
    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = (this.canvas.width * 0.5);
    }
}