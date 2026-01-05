import { FIELD } from "@/features/game/constants";
import type { Snapshot } from "@/features/game/interfaces/snapshot";
import type { AssetsManager } from "@/features/game/render/assets-manger";
import type { Draw } from "@/features/game/render/drawer";

export class FootballRenderer {
	protected drawer: Draw;
	protected asset: AssetsManager;

	constructor(_drawer: Draw, _asset: AssetsManager) {
		this.drawer = _drawer;
		this.asset = _asset;
	}

	renderPlayers(snapshot: Snapshot) {
		const players = snapshot.players;
		let reds = 0;
		let blues = 0;
		for (const player of players) {
			const team_color = player.teamId === "1" ? "blue" : "red";
			reds += Number(team_color === "red");
			blues += Number(team_color === "blue");
			const number = team_color === "red" ? reds : blues;
			const asset_name = `${team_color}_${number}`;
			const img = this.asset.get(asset_name);
			if (img)
				this.drawer.drawAsset(
					img,
					player.position.x,
					player.position.y,
					player.radius,
					player.angle,
				);
		}
	}

	renderBall(snapshot: Snapshot) {
		const ball = snapshot.ball;
		const img = this.asset.get("ball");
		if (img)
			this.drawer.drawAsset(
				img,
				ball.position.x,
				ball.position.y,
				ball.radius,
				ball.angle,
			);
	}

	renderField() {
		const img = this.asset.get("field");
		if (img) this.drawer.drawBgImg(img);
	}

	renderResultBar(snapshot: Snapshot) {
		const BAR_SIZE = { h: 0.05, w: 0.3 };
		const DRAW_POSITION = {
			y: 0.05,
			x: 0.05,
		};

		// format time to 90:00

		const time = snapshot.time;
		DRAW_POSITION.x += this.drawer.drawTextInBox(
			`  ${snapshot.time}  `,
			"black",
			DRAW_POSITION.x,
			DRAW_POSITION.y,
			BAR_SIZE.h,
			0.3,
			{ color: "white" },
		);

		DRAW_POSITION.x += this.drawer.drawTextInBox(
			"RED",
			"red",
			DRAW_POSITION.x,
			DRAW_POSITION.y,
			BAR_SIZE.h,
			0.3,
			{ color: "white" },
		);

		DRAW_POSITION.x += this.drawer.drawTextInBox(
			`   ${snapshot.result.red}   `,
			"white",
			DRAW_POSITION.x,
			DRAW_POSITION.y,
			BAR_SIZE.h,
			0.3,
		);
		DRAW_POSITION.x += this.drawer.drawTextInBox(
			`   ${snapshot.result.blue}  `,
			"white",
			DRAW_POSITION.x,
			DRAW_POSITION.y,
			BAR_SIZE.h,
			0.3,
		);

		DRAW_POSITION.x += this.drawer.drawTextInBox(
			"BLUE",
			"blue",
			DRAW_POSITION.x,
			DRAW_POSITION.y,
			BAR_SIZE.h,
			0.3,
			{ color: "white" },
		);
	}
}
