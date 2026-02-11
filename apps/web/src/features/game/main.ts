import type { MatchResults } from "@/features/game/types";
import { FootBall } from "@/features/game/utils/foot";

export async function main(
	roomId: string,
	playerId: number,
	onEnd?: (result: MatchResults | null) => void,
) {
	const game = new FootBall(roomId, playerId);
	await game.init();

	document.addEventListener("keydown", (e) => {
		if (["ArrowUp", "ArrowDown", "ArrowRight", "ArrowLeft"].includes(e.key)) {
			e.preventDefault();
		}
		game.setKeys(e.key, true);
	});
	document.addEventListener("keyup", (e) => game.setKeys(e.key, false));

	const gameContainer = document.getElementById("game") as HTMLElement;
	new ResizeObserver((entries) => {
		game.resize(entries[0].contentRect.width);
	}).observe(gameContainer);

	let frameId: number;
	const play = () => {
		game.update();
		game.draw();
		if (game.getGameStatus() === "ended") {
			cancelAnimationFrame(frameId);
			onEnd?.(game.getResults());
		} else {
			frameId = requestAnimationFrame(play);
		}
	};
	play();
}
