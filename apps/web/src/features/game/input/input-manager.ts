import {
	createDefaultPlayerInput,
	type InputAction,
	type InputDirection,
} from "@/features/game/input/types";
import type { PlayerInput } from "@/features/game/interfaces/player";

export class InputManager {
	private keyboardState: PlayerInput = createDefaultPlayerInput();
	private touchState: PlayerInput = createDefaultPlayerInput();
	private gamepadState: PlayerInput = createDefaultPlayerInput();
	private keyboardAttached = false;
	private gamepadAttached = false;
	private gamepadFrameId: number | null = null;
	private connectedGamepadIndex: number | null = null;

	private readonly handleKeyDown = (event: KeyboardEvent) => {
		this.setFromKeyboard(event, true);
	};

	private readonly handleKeyUp = (event: KeyboardEvent) => {
		this.setFromKeyboard(event, false);
	};

	attachKeyboard(target: Document = document) {
		if (this.keyboardAttached) return;
		target.addEventListener("keydown", this.handleKeyDown);
		target.addEventListener("keyup", this.handleKeyUp);
		this.keyboardAttached = true;
	}

	detachKeyboard(target: Document = document) {
		if (!this.keyboardAttached) return;
		target.removeEventListener("keydown", this.handleKeyDown);
		target.removeEventListener("keyup", this.handleKeyUp);
		this.keyboardAttached = false;
		this.keyboardState = createDefaultPlayerInput();
	}

	attachGamepad(target: Window = window) {
		if (this.gamepadAttached) return;
		target.addEventListener("gamepadconnected", this.handleGamepadConnected);
		target.addEventListener(
			"gamepaddisconnected",
			this.handleGamepadDisconnected,
		);
		this.gamepadAttached = true;
		this.startGamepadLoop();
	}

	detachGamepad(target: Window = window) {
		if (!this.gamepadAttached) return;
		target.removeEventListener("gamepadconnected", this.handleGamepadConnected);
		target.removeEventListener(
			"gamepaddisconnected",
			this.handleGamepadDisconnected,
		);
		if (this.gamepadFrameId !== null) {
			cancelAnimationFrame(this.gamepadFrameId);
			this.gamepadFrameId = null;
		}
		this.gamepadAttached = false;
		this.connectedGamepadIndex = null;
		this.gamepadState = createDefaultPlayerInput();
	}

	setTouchDirections(directions: Iterable<InputDirection> | null) {
		this.touchState.up = false;
		this.touchState.down = false;
		this.touchState.left = false;
		this.touchState.right = false;

		if (!directions) return;

		for (const direction of directions) {
			this.touchState[direction] = true;
		}
	}

	setTouchAction(action: InputAction, isPressed: boolean) {
		this.touchState[action] = isPressed;
	}

	getInput(): PlayerInput {
		return {
			up: this.keyboardState.up || this.touchState.up || this.gamepadState.up,
			down:
				this.keyboardState.down ||
				this.touchState.down ||
				this.gamepadState.down,
			left:
				this.keyboardState.left ||
				this.touchState.left ||
				this.gamepadState.left,
			right:
				this.keyboardState.right ||
				this.touchState.right ||
				this.gamepadState.right,
			turn_left:
				this.keyboardState.turn_left ||
				this.touchState.turn_left ||
				this.gamepadState.turn_left,
			turn_right:
				this.keyboardState.turn_right ||
				this.touchState.turn_right ||
				this.gamepadState.turn_right,
			kick:
				this.keyboardState.kick ||
				this.touchState.kick ||
				this.gamepadState.kick,
			pass:
				this.keyboardState.pass ||
				this.touchState.pass ||
				this.gamepadState.pass,
		};
	}

	reset() {
		this.keyboardState = createDefaultPlayerInput();
		this.touchState = createDefaultPlayerInput();
		this.gamepadState = createDefaultPlayerInput();
	}

	private setFromKeyboard(event: KeyboardEvent, isPressed: boolean) {
		if (
			["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(
				event.key,
			)
		) {
			event.preventDefault();
		}

		switch (event.code) {
			case "KeyW":
				this.keyboardState.up = isPressed;
				return;
			case "KeyS":
				this.keyboardState.down = isPressed;
				return;
			case "KeyA":
				this.keyboardState.left = isPressed;
				return;
			case "KeyD":
				this.keyboardState.right = isPressed;
				return;
			case "ArrowLeft":
				this.keyboardState.turn_left = isPressed;
				return;
			case "ArrowRight":
				this.keyboardState.turn_right = isPressed;
				return;
			case "Space":
				this.keyboardState.kick = isPressed;
				return;
		}

		switch (event.key.toLowerCase()) {
			case "w":
				this.keyboardState.up = isPressed;
				break;
			case "s":
				this.keyboardState.down = isPressed;
				break;
			case "a":
				this.keyboardState.left = isPressed;
				break;
			case "d":
				this.keyboardState.right = isPressed;
				break;
			case "arrowleft":
				this.keyboardState.turn_left = isPressed;
				break;
			case "arrowright":
				this.keyboardState.turn_right = isPressed;
				break;
			case " ":
				this.keyboardState.kick = isPressed;
				break;
		}
	}

	private readonly handleGamepadConnected = (event: Event) => {
		const gamepadEvent = event as GamepadEvent;
		this.connectedGamepadIndex = gamepadEvent.gamepad.index;
	};

	private readonly handleGamepadDisconnected = (event: Event) => {
		const gamepadEvent = event as GamepadEvent;
		if (this.connectedGamepadIndex === gamepadEvent.gamepad.index) {
			this.connectedGamepadIndex = null;
			this.gamepadState = createDefaultPlayerInput();
		}
	};

	private startGamepadLoop() {
		const poll = () => {
			if (!this.gamepadAttached) return;
			this.updateGamepadState();
			this.gamepadFrameId = requestAnimationFrame(poll);
		};

		poll();
	}

	private updateGamepadState() {
		const gamepads = navigator.getGamepads();
		const gamepad =
			(this.connectedGamepadIndex !== null &&
				gamepads[this.connectedGamepadIndex]) ||
			gamepads[0];

		if (!gamepad) {
			this.gamepadState = createDefaultPlayerInput();
			return;
		}

		const axisThreshold = 0.35;
		const leftX = gamepad.axes[0] ?? 0;
		const leftY = gamepad.axes[1] ?? 0;
		const rightX = gamepad.axes[2] ?? 0;

		this.gamepadState.up = leftY < -axisThreshold;
		this.gamepadState.down = leftY > axisThreshold;
		this.gamepadState.left = leftX < -axisThreshold;
		this.gamepadState.right = leftX > axisThreshold;
		this.gamepadState.turn_left = rightX < -axisThreshold;
		this.gamepadState.turn_right = rightX > axisThreshold;

		const kickButton = gamepad.buttons[0];
		const passButton = gamepad.buttons[1] || gamepad.buttons[5];
		this.gamepadState.kick = Boolean(kickButton?.pressed);
		this.gamepadState.pass = Boolean(passButton?.pressed);
	}
}
