import type { InputManager } from "@/features/game/input/input-manager";
import type { MatchResults } from "@/features/game/types";
import { FootBall } from "@/features/game/utils/foot";

export async function main(
	roomId: string,
	playerId: number,
	inputManager: InputManager,
	onEnd?: (result: MatchResults | null) => void,
	spectator = false,
	onError?: () => void,
) {
	const game = new FootBall(roomId, playerId, inputManager, spectator, onError);
	await game.init();

	if (!spectator) {
		inputManager.attachKeyboard(document);
		inputManager.attachGamepad(window);
	}

	const gameContainer = document.getElementById("game") as HTMLElement;
	const resizeObserver = new ResizeObserver((entries) => {
		game.resize(entries[0].contentRect.width);
	});
	resizeObserver.observe(gameContainer);

	let frameId: number;
	let isStopped = false;

	const stop = () => {
		if (isStopped) return;
		isStopped = true;
		cancelAnimationFrame(frameId);
		resizeObserver.disconnect();
		if (!spectator) {
			inputManager.detachKeyboard(document);
			inputManager.detachGamepad(window);
		}
		game.end();
	};

	const play = () => {
		if (isStopped) return;
		game.update();
		game.draw();
		if (game.getGameStatus() === "ended") {
			stop();
			onEnd?.(game.getResults());
		} else {
			frameId = requestAnimationFrame(play);
		}
	};
	play();

	return stop;
}
