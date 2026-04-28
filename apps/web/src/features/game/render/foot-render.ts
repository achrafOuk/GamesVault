import { formatMatchTime } from "@ft_transcendence/shared";
import type { Snapshot } from "@/features/game/interfaces/snapshot";
import type { AssetsManager } from "@/features/game/render/assets-manger";
import type { Draw } from "@/features/game/render/drawer";
import { TextBuilder } from "@/features/game/render/text-builder";

interface Box {
	h: number;
	w: number;
	x: number;
	y: number;
}

const drawTextWithRectangle = (
	drawer: Draw,
	text: TextBuilder,
	box_color: string,
	box: Box,
) => {
	drawer.drawRect(box.x, box.y, box.w, box.h, box_color);
	drawer.drawTextInRect(text, box.x, box.y, box.w, box.h);
	return box.w;
};

export class FootballRenderer {
	protected drawer: Draw;
	protected asset: AssetsManager;
	protected animation: number;
	protected interval: NodeJS.Timeout | null = null;
	protected d: number;

	constructor(_drawer: Draw, _asset: AssetsManager) {
		this.drawer = _drawer;
		this.asset = _asset;
		this.animation = 70;
		this.d = 1;
		this.interval = setInterval(() => {
			this.animation += this.d;
			if (this.animation >= 100 || this.animation <= 70) this.d *= -1;
		}, 10);
	}

	renderPlayers(snapshot: Snapshot, player_id: number) {
		const players = snapshot.players;
		let reds = 0;
		let blues = 0;
		for (const player of players) {
			const team_color = player.teamId === "1" ? "blue" : "red";
			reds += Number(team_color === "red");
			blues += Number(team_color === "blue");
			const number = team_color === "red" ? reds : blues;
			const asset_name = `${team_color}_${number}`;
			this.drawer.context.shadowColor = "gold";
			if (player.id === player_id) {
				this.drawer.context.shadowBlur = 10;
				// const VIEW_ANGLE = Math.PI / 4;
				// const START_ANGLE = player.angle - VIEW_ANGLE / 2;
				// const END_ANGLE = player.angle + VIEW_ANGLE / 2;
				// const INC_ANGLE = Math.PI / 180;

				// const angle = START_ANGLE;
				// while (angle < END_ANGLE) {
				// 	this.drawer.drawLine(player.position.x, player.position.y, angle, 2);
				// 	angle += INC_ANGLE;
				// }
			}
			const img = this.asset.get(asset_name);
			if (img)
				this.drawer.drawAsset(
					img,
					player.position.x,
					player.position.y,
					player.radius,
					player.angle,
				);
			this.drawer.drawText(
				new TextBuilder(`${player.nickname}`)
					.setColor("white")
					.setFamily("Tomorrow")
					.setSize(12),
				player.position.x,
				player.position.y + player.radius + 0.05,
			);
			this.drawer.context.shadowBlur = 0;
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

	renderField(snapshot: Snapshot) {
		const img = this.asset.get(snapshot.fieldColor === "black" ? "black_field" : "field");
		if (img) this.drawer.drawBgImg(img);
	}

	renderResultBar(snapshot: Snapshot) {
		const box: Box = {
			h: 0.05,
			w: 0.06,
			y: 0.05,
			x: 0.05,
		};

		const timeText = new TextBuilder(formatMatchTime(snapshot.time));
		timeText.setColor("white").setFamily("Tomorrow");
		box.x += drawTextWithRectangle(this.drawer, timeText, "black", box);

		timeText.setText("RED");
		box.x += drawTextWithRectangle(this.drawer, timeText, "red", box);

		timeText.setText(`${snapshot.result.red}`).setColor("black");
		box.x += drawTextWithRectangle(this.drawer, timeText, "white", {
			...box,
			w: 0.04,
		});

		timeText.setText(`${snapshot.result.blue}`).setColor("black");
		box.x += drawTextWithRectangle(this.drawer, timeText, "white", {
			...box,
			w: 0.04,
		});

		timeText.setText("BLUE").setColor("white");
		box.x += drawTextWithRectangle(this.drawer, timeText, "blue", box);
	}
	renderGoal(snapshot: Snapshot) {
		if (snapshot.goal <= 0) return;

		const text = new TextBuilder("GOAAAL !!");
		text.setColor(snapshot.time % 60 ? "gold" : "transparent");

		this.drawer.drawTextInRect(text, 0, 0, 1, 1);
	}
	renderCooldown(snapshot: Snapshot) {
		if (snapshot.cooldown <= 0) return;

		const text = new TextBuilder(`${Math.ceil(snapshot.cooldown)}`);
		text.setColor("white");

		this.drawer.drawTextInRect(text, 0, 0, 1, 1);
	}
	renderCenterMessage(snapshot: Snapshot) {
		if (snapshot.centerMessageTimer <= 0 || !snapshot.centerMessage) return;

		const text = new TextBuilder(snapshot.centerMessage);
		text.setColor("gold");

		this.drawer.drawTextInRect(text, 0, 0, 1, 1);
	}
	renderPowerup(snapshot: Snapshot) {
		if (!snapshot.powerups) return;
		snapshot.powerups.forEach((powerup) => {
			const img = this.asset.get(`powerup_${powerup.type}`);
			if (img)
				this.drawer.drawAsset(
					img,
					powerup.position.x,
					powerup.position.y,
					(0.08 * this.animation) / 100,
					0,
				);
		});
	}
}
