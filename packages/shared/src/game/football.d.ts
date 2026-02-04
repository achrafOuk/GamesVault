export type Coordinates = {
    x: number;
    y: number;
};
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
    position: Coordinates;
    angle: number;
    controller: 'HUMAN' | 'AI';
    inputBuffer: PlayerInput[];
    squad_num?: number;
}
export interface Ball {
    position: Coordinates;
    velocity: Coordinates;
    radius: number;
    angle: number;
    ownerId: string | null;
}
export interface Snapshot {
    players: Player[];
    ball: Ball;
    time: number;
    goal: number;
    result: {
        red: number;
        blue: number;
    };
}
export interface RoomAssignment {
    roomId: string;
}
export type TextStyle = {
    color: string;
    font: string;
    align: CanvasTextAlign;
    baseline: CanvasTextBaseline;
};
