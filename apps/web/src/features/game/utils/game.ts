import {Draw} from "@/features/game/utils/canvas-helpers";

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
    readonly drawer: Draw;
    readonly aspect_ratio: number;

    protected status: GameStatus;
    protected result: Result | null;
    protected constructor() {
        const canvas = document.getElementById("game") as HTMLCanvasElement;
        this.drawer = new Draw(canvas);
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
        this.drawer.resize(width);
    }
}