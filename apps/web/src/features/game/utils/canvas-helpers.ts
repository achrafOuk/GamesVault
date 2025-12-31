import {ASPECT_RATIO, FIELD} from "@/features/game/utils/foot";


function load_image(path: string) {
    return new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        img.src = path;
        img.onload = () => {
            resolve(img);
        };
        img.onerror = () => {
            reject(`Can't load image ${path}`);
        }
    });
}

function scaler(x: number, y: number, scale: number) {
    return [
        x * scale,
        y * scale,
    ]
}

export class Draw {
    readonly context: CanvasRenderingContext2D;
    readonly canvas: HTMLCanvasElement;
    protected scale: number;
    readonly aspect_ratio: number;
    protected assets = new Map<string, HTMLImageElement>;

    constructor(canvas: HTMLCanvasElement) {
        this.canvas = canvas;
        this.context = canvas.getContext("2d") as CanvasRenderingContext2D;
        this.scale = 0;
        this.aspect_ratio = ASPECT_RATIO;
    }

    resize(width: number) {
        this.canvas.width = width;
        this.canvas.height = (width * this.aspect_ratio);
        const scaleX = this.canvas.width / FIELD.width;
        const scaleY = this.canvas.height / FIELD.height;
        this.scale = Math.min(scaleX, scaleY);
    }

    async load_assets(images_urls: Array<{ name: string, path: string }>) {
        await Promise.all(images_urls.map(async ({name, path}) => {
            const img = await load_image(path);
            this.assets.set(name, img);
        }))
    }

    drawCircle = (x: number, y: number, radius: number, color: string) => {
        this.context.beginPath();

        const [scaled_x, scaled_y] = scaler(x, y, this.scale);

        const real_radius = radius * this.scale;
        this.context.arc(scaled_x, scaled_y, real_radius, 0, 2 * Math.PI, false);

        this.context.fillStyle = color;
        this.context.fill();
    }
    drawAsset = (x: number, y: number, radius: number)  => {
        const [sX, sY] = scaler(x, y, this.scale);
        const real_radius = radius * this.scale * 3;
        this.context.drawImage(this.assets.get("blue_1")!, sX - real_radius / 2, sY - real_radius / 2, real_radius, real_radius);
    }
    drawRect = (x: number, y: number, w: number, h: number, color: string) => {
        this.context.fillStyle = color;
        // this.context.rect();
    }
    drawBg = (fillColor: string) => {
        this.context.fillStyle = fillColor;
        this.context.fillRect(0, 0, this.canvas.width, this.canvas.height);
        this.context.fill();
    }
    drawBorder = (fillColor: string) => {
        this.context.strokeStyle = fillColor;
        this.context.strokeRect(0, 0, FIELD.width * this.scale, FIELD.height * this.scale);
    }
}