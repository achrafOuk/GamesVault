export const drawCircle = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) => {
    ctx.beginPath();

    ctx.arc(x, y, size, 0, 2 * Math.PI, false);

    ctx.fillStyle = color;
    ctx.fill();
}