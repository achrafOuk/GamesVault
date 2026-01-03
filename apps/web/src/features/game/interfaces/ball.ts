export interface Ball {
    position: { x: number; y: number };
    velocity: { x: number; y: number };
    radius: number;
    angle: number;
    ownerId: string | null;
}