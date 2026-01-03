import { ASPECT_RATIO, FIELD } from "@/features/game/constants";
import { scaler } from "@/features/game/utils/canvas-helpers";

export class Draw {
	readonly context: CanvasRenderingContext2D;
	readonly canvas: HTMLCanvasElement;
	protected scale: number;
	readonly aspect_ratio: number;
	protected assets = new Map<string, HTMLImageElement>();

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
		this.context.rect(x, y, w, h);
		this.context.fill();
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
}
