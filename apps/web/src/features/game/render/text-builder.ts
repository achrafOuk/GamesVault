import { DEFAULT_TEXT_STYLE } from "@/features/game/constants";
import type { TextStyle } from "@/features/game/interfaces/text-style";

export class TextBuilder {
	protected textStyle: TextStyle;
	protected text: string;
	protected family: string;
	protected size: number;

	constructor(text: string) {
		this.text = text;
		this.textStyle = DEFAULT_TEXT_STYLE;
		this.family = "Tomorrow";
		this.size = 5;
	}

	setText(text: string) {
		this.text = text;
		return this;
	}

	setColor = (color: string) => {
		this.textStyle.color = color;
		return this;
	};

	setSize = (size: number) => {
		this.size = size;
		return this;
	};

	setFamily = (family: string) => {
		this.family = family;
		return this;
	};

	setAlign = (align: CanvasTextAlign) => {
		this.textStyle.align = align;
		return this;
	};

	setBaseline = (baseline: CanvasTextBaseline) => {
		this.textStyle.baseline = baseline;
		return this;
	};

	getText = () => {
		return this.text;
	};

	apply = (ctx: CanvasRenderingContext2D) => {
		ctx.fillStyle = this.textStyle.color;
		ctx.font = `${this.size}px ${this.family}`;
		ctx.textBaseline = this.textStyle.baseline;
		ctx.textAlign = this.textStyle.align;

		return this;
	};

	draw = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
		ctx.fillText(this.text, x, y);
	};
}
