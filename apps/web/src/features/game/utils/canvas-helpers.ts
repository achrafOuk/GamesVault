import { FIELD } from "@/features/game/constants";

export function loadImage(path: string) {
	return new Promise<HTMLImageElement>((resolve, reject) => {
		const img = new Image();
		img.onload = () => {
			resolve(img);
		};
		img.onerror = () => {
			reject(`Can't load image ${path}`);
		};
		img.src = path;
	});
}

export function scaler(x: number, y: number, scale: number) {
	return [x * scale, y * scale];
}

export function recScaler(x: number, y: number, scale: number) {
	return [x * FIELD.width * scale, y * FIELD.height * scale];
}

export function recUnscaler(x: number, y: number, scale: number) {
	return [x / (FIELD.width * scale), y / (FIELD.height * scale)];
}

export function computeTextInBox(
	boxX: number,
	boxY: number,
	boxW: number,
	boxH: number,
	paddingRatio = 0.3,
) {
	const padding = boxH * paddingRatio;
	const size = boxH - padding * 2;

	return {
		x: boxX + padding,
		y: boxY + padding,
		size,
	};
}
