export function loadImage(path: string) {
    return new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
            resolve(img);
        };
        img.onerror = () => {
            reject(`Can't load image ${path}`);
        }
        img.src = path;
    });
}

export function scaler(x: number, y: number, scale: number) {
    return [
        x * scale,
        y * scale,
    ]
}