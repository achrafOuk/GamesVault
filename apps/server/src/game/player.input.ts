import {Player} from "./player";
import {
    Ball,
    BALL_RADIUS,
    FRICTION_DECREMENT,
    MOVE_SPEED,
    PLAYER_RADIUS,
    SPEED,
    TICK_RATE,
    TURN_SPEED,
    WORLD_HEIGHT, WORLD_WIDTH
} from "./room";

export interface PlayerInput {
    up: boolean;
    down: boolean;
    right: boolean;
    left: boolean;
    kick: boolean;
    pass: boolean;
}

const clamp = (num, min, max) => Math.min(Math.max(num, min), max);

export function handleCollision() {

}

export function applyPlayerInput(player: Player, input: PlayerInput) {
    // TODO: moves
    // move will be a,w,s,d
    // turn will be ->, <-
    if (input.left) player.angle -= TURN_SPEED;
    if (input.right) player.angle += TURN_SPEED;

    if (input.up) {
        player.position.x += Math.cos(player.angle) * MOVE_SPEED;
        player.position.y += Math.sin(player.angle) * MOVE_SPEED;
    }
    if (input.down) {
        player.position.x -= Math.cos(player.angle) * MOVE_SPEED;
        player.position.y -= Math.sin(player.angle) * MOVE_SPEED;
    }
    // min: player radius | max: 100% - player radius
    player.position.x = clamp(player.position.x, player.radius, WORLD_WIDTH - player.radius);
    player.position.y = clamp(player.position.y, player.radius, WORLD_HEIGHT - player.radius);
}


export function PlayerCollisionSystem(a: Player, b: Player) {
    const dx = a.position.x - b.position.x;
    const dy = b.position.y - b.position.y;

    const dist = Math.sqrt(dx * dx + dy * dy);

    const minDist = a.radius + b.radius;

    if (dist === 0 || dist >= minDist) return;
    console.log("HELLO LIMIT")

    const cx = Math.cos(a.angle);
    const cy = Math.sin(a.angle);

    const overlap = minDist - dist;

    a.position.x -= cx * overlap;
    a.position.y -= cy * overlap;

    b.position.x += cx * overlap;
    b.position.y += cy * overlap;

    // clamp(a.position.x, a.radius, WORLD_WIDTH - a.radius);
    // clamp(b.position.x, b.radius, WORLD_WIDTH - b.radius);
    //
    // clamp(a.position.y, a.radius, WORLD_HEIGHT - a.radius);
    // clamp(b.position.y, b.radius, WORLD_HEIGHT - b.radius);
}

export function pickUpBall(playerId: string, player: Player, ball: Ball) {
    const dx = player.position.x - ball.position.x;
    const dy = player.position.y - ball.position.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < (player.radius + ball.radius) && (ball.friction < SPEED * 95/100)) {
        ball.ownerId = playerId;
        ball.angle = player.angle;
    }
    if (ball.friction < 0) {
        ball.friction = 0;
        ball.status = "started";
    }
}

export function moveBall(ball: Ball, owner: Player | null) {
    if (owner) {
        ball.d.x = 1;
        ball.d.y = 1;
        ball.position.x = owner.position.x;
        ball.position.y = owner.position.y;
        ball.angle = owner.angle;
        ball.velocity.x = Math.cos(owner.angle) * (owner.radius);
        ball.velocity.y = Math.sin(owner.angle) * (owner.radius);
    }
    else {
        ball.velocity.x = Math.cos(ball.angle) * (ball.friction);
        ball.velocity.y = Math.sin(ball.angle) * (ball.friction);
        if (ball.friction > 0)
            ball.friction -= FRICTION_DECREMENT;
    }
    if ((ball.position.x + ball.velocity.x + ball.radius) > WORLD_WIDTH || (ball.position.x + ball.velocity.x - ball.radius) < 0)
        ball.d.x *= -1;
    if ((ball.position.y + ball.velocity.y + ball.radius) > WORLD_HEIGHT || (ball.position.y + ball.velocity.y - ball.radius ) < 0)
        ball.d.y *= -1;

    ball.position.x += ball.velocity.x * ball.d.x;
    ball.position.y += ball.velocity.y * ball.d.y;
}

export function applyPlayerBallInteractions(player_id: string, input: PlayerInput, ball: Ball) {
    if (input.kick && ball.ownerId === player_id)
    {
        ball.ownerId = null;
        ball.status = "kicked";
        ball.friction = SPEED;
    }
}