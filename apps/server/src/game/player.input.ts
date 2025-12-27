import {Player} from "./player";
import {Ball, FRICTION_DECREMENT, MOVE_SPEED, PLAYER_RADIUS, SPEED, TICK_RATE, TURN_SPEED} from "./room";

export interface PlayerInput {
    up: boolean;
    down: boolean;
    right: boolean;
    left: boolean;
    kick: boolean;
    pass: boolean;
}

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

    player.position.x = Math.min(1 - player.radius, Math.max(player.radius, player.position.x));
    player.position.y = Math.min(1 - player.radius * 2, Math.max(player.radius * 2, player.position.y));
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
        // ratio is 1/2
        ball.velocity.x = Math.cos(owner.angle) * (owner.radius);
        ball.velocity.y = Math.sin(owner.angle) * ((owner.radius) * 2);
    }
    else {
        // ratio is 1/2
        ball.velocity.x = Math.cos(ball.angle) * (ball.friction);
        ball.velocity.y = Math.sin(ball.angle) * (ball.friction * 2);
        if (ball.friction > 0)
            ball.friction -= FRICTION_DECREMENT;
    }
    if ((ball.position.x + ball.velocity.x) > 1 || (ball.position.x + ball.velocity.x) < 0)
        ball.d.x *= -1;
    if ((ball.position.y + ball.velocity.y) > 1 || (ball.position.y + ball.velocity.y) < 0)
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