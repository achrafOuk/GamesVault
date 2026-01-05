import { text } from "node:stream/consumers";
import {
	ASPECT_RATIO,
	DEFAULT_TEXT_STYLE,
	FIELD,
} from "@/features/game/constants";
import type { TextStyle } from "@/features/game/interfaces/text-style";
import {
	computeTextInBox,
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
	drawText = (
		text: string,
		x: number,
		y: number,
		size: number,
		style?: TextStyle,
	) => {
		const s = { ...DEFAULT_TEXT_STYLE, ...style };
		this.context.fillStyle = s.color;
		this.context.textBaseline = s.baseline;
		this.context.textAlign = s.align;

		const [sX, sY] = recScaler(x, y, this.scale);
		const scaledTextSize = size * this.scale * FIELD.height;
		this.context.font = `${scaledTextSize}px ${s.font}`;

		this.context.fillText(text, sX, sY);
	};
	drawConstrainedText = (
		text: string,
		color: string,
		boxX: number,
		boxY: number,
		boxW: number,
		boxH: number,
	) => {
		const { x, y, size } = computeTextInBox(boxX, boxY, boxW, boxH);

		this.drawText(text, x, y, size, { color: color });
	};
	drawTextInBox = (
		text: string,
		boxColor: string,
		boxX: number,
		boxY: number,
		boxH: number,
		padding?: number,
		style?: TextStyle,
	) => {
		const p = padding || 0.3;
		const s = { ...DEFAULT_TEXT_STYLE, ...style };

		this.context.textAlign = s.align;
		this.context.textBaseline = s.baseline;

		const [sX, sY] = recScaler(boxX, boxY, this.scale);
		const [w, boxHeight] = recScaler(boxX, boxH, this.scale);
		const scaledTextSize = (boxH - boxH * p * 2) * this.scale * FIELD.height;
		this.context.font = `${scaledTextSize}px ${s.font}`;

		const { width } = this.context.measureText(text);

		const boxWidth = width + width * p * 2;
		this.context.fillStyle = boxColor;
		this.context.fillRect(sX, sY, boxWidth, boxHeight);
		this.context.fillStyle = s.color;
		this.context.fillText(text, sX + (boxWidth * p) / 2, sY + boxHeight * p);
		const [uW, uH] = recUnscaler(boxWidth, boxHeight, this.scale);
		return uW;
	};
}
