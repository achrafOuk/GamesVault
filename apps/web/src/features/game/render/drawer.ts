import {
	ASPECT_RATIO,
	DEFAULT_TEXT_STYLE,
	FIELD,
} from "@/features/game/constants";
import type { TextStyle } from "@/features/game/interfaces/text-style";
import type { TextBuilder } from "@/features/game/render/text-builder";
import {
	recScaler,
	recUnscaler,
	scaler,
} from "@/features/game/utils/canvas-helpers";

export class Draw {
	readonly context: CanvasRenderingContext2D;
	readonly canvas: HTMLCanvasElement;
	protected scale: number;
	readonly aspect_ratio: number;

	constructor(canvas: HTMLCanvasElement) {
		this.canvas = canvas;
		this.context = canvas.getContext("2d") as CanvasRenderingContext2D;
		this.scale = 0;
		this.aspect_ratio = ASPECT_RATIO;
	}

	resize(width: number) {
		this.canvas.width = width;
		this.canvas.height = width * this.aspect_ratio;
		const scaleX = this.canvas.width / FIELD.width;
		const scaleY = this.canvas.height / FIELD.height;
		this.scale = Math.min(scaleX, scaleY);
	}

	drawCircle = (x: number, y: number, radius: number, color: string) => {
		this.context.beginPath();

		const [scaled_x, scaled_y] = scaler(x, y, this.scale);

		const real_radius = radius * this.scale;
		this.context.arc(scaled_x, scaled_y, real_radius, 0, 2 * Math.PI, false);

		this.context.fillStyle = color;
		this.context.fill();
	};
	drawAsset = (
		img: HTMLImageElement,
		x: number,
		y: number,
		radius: number,
		angle: number,
	) => {
		const [sX, sY] = scaler(x, y, this.scale);
		const real_radius = radius * this.scale * 2;
		const [rX, rY] = [sX - real_radius / 2, sY - real_radius / 2];
		if (!img) return;
		this.context.save();
		this.context.translate(rX + real_radius / 2, rY + real_radius / 2);
		this.context.rotate(angle);
		this.context.translate(-rX - real_radius / 2, -rY - real_radius / 2);
		this.context.drawImage(img, rX, rY, real_radius, real_radius);
		this.context.restore();
	};
	drawBgImg = (bg_img: HTMLImageElement) => {
		if (bg_img)
			this.context.drawImage(
				bg_img,
				0,
				0,
				this.canvas.width,
				this.canvas.height,
			);
	};
	drawRect = (x: number, y: number, w: number, h: number, color: string) => {
		this.context.fillStyle = color;
		const [sX, sY] = recScaler(x, y, this.scale);
		const [sW, sH] = recScaler(w, h, this.scale);
		this.context.fillRect(sX, sY, sW, sH);

		return w;
	};
	drawBg = (fillColor: string) => {
		this.context.fillStyle = fillColor;
		this.context.fillRect(0, 0, this.canvas.width, this.canvas.height);
		this.context.fill();
	};
	drawBorder = (fillColor: string) => {
		this.context.strokeStyle = fillColor;
		this.context.strokeRect(
			0,
			0,
			FIELD.width * this.scale,
			FIELD.height * this.scale,
		);
	};
	drawTextInRect(
		text: TextBuilder,
		x: number,
		y: number,
		w: number,
		h: number,
	) {
		const [sX, sY] = recScaler(x, y, this.scale);
		const [sW, sH] = recScaler(w, h, this.scale);
		const padding = 0.4 * sW;

		let fontSize: number = sH;

		while (fontSize > 8) {
			text.setSize(fontSize).apply(this.context);
			const metrics = this.context.measureText(text.getText());
			if (metrics.width < sW - padding * 2 || fontSize >= sH + padding * 2)
				break;
			fontSize--;
		}
		text.draw(this.context, sX + sW / 2, sY + sH / 2);
	};
	drawText = (text: TextBuilder, x: number, y: number) => {
		const [sX, sY] = scaler(x, y, this.scale);
		text.apply(this.context);
		text.draw(this.context, sX, sY);
	}
	drawLine = (
		startX: number,
		startY: number,
		angle: number,
		line_length: number,
	) => {
		const endX = startX + Math.cos(angle) * line_length;
		const endY = startY + Math.sin(angle) * line_length;

		const [sStartX, sStartY] = scaler(startX, startY, this.scale);
		const [sEndX, sEndY] = scaler(endX, endY, this.scale);
		this.context.beginPath();
		this.context.moveTo(sStartX, sStartY);
		this.context.lineTo(sEndX, sEndY);
		this.context.stroke();
	};
}
