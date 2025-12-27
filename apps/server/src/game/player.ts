import {PlayerInput} from "./player.input";

const PLAYER_RADIUS = 0.03;

type Coordinates = Record<"x" | "y", number>;



export class Player {
    teamId: string;
    roomId: string;
    position: Coordinates;
    angle: number;
    radius: number;
    controller: "HUMAN" | "AI";
    inputBuffer: PlayerInput[];
}