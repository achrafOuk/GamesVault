import { FootBall } from "@/features/game/utils/foot";

export function main() {
	const player_name = window.prompt("chose a nickname to join") || "guest";
	const game = new FootBall(player_name);
	game.init().then();

	// keys listeners
	document.addEventListener("keydown", (e) => {
		if (["ArrowUp", "ArrowDown", "ArrowRight", "ArrowLeft"].includes(e.key)) {
			e.preventDefault();
		}
		game.setKeys(e.key, true);
	});
	document.addEventListener("keyup", (e) => {
		game.setKeys(e.key, false);
	});

	// resize observer
	const gameContainer = document.getElementById("game") as HTMLElement;
	const resizeObserver = new ResizeObserver((entries) => {
		const entry = entries[0];
		const { width } = entry.contentRect;

		game.resize(width);
	});

	resizeObserver.observe(gameContainer);

	// game loop
	const play = () => {
		game.update();
		game.draw();
		requestAnimationFrame(play);
	};
	play();
}
