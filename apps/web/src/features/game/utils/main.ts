import {Game} from "@/features/game/utils/game";
import {FootBall} from "@/features/game/utils/foot";

export function main() {
	const player_name = window.prompt("chose a nickname to join") || "guest"
	const game = new FootBall(player_name);
	game.init();
	document.addEventListener("keydown", (e) => {
		if (["ArrowUp", "ArrowDown", "ArrowRight", "ArrowLeft"].includes(e.key)) {
			e.preventDefault();
		}
		game.setKeys(e.key, true)
	})
	document.addEventListener("keyup", (e) => {
		game.setKeys(e.key, false)
	})
	document.addEventListener("resize", () => {
		game.resize()
	})
	const play = () => {
		game.update();
		game.draw();
		requestAnimationFrame(play);
	};
	play();
}
