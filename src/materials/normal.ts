import { makeCanvas, type CanvasPair } from "./canvas.js";

export function normalFromHeight(
  source: CanvasPair,
  width: number,
  height: number,
  strength: number,
  wrap: boolean,
): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas(width, height);

  const sourceData = source.ctx.getImageData(0, 0, width, height).data;
  const output = ctx.createImageData(width, height);

  const sample = (x: number, y: number): number => {
    const sx = wrap ? (x + width) % width : Math.min(width - 1, Math.max(0, x));
    const sy = Math.min(height - 1, Math.max(0, y));
    return sourceData[(sy * width + sx) * 4];
  };

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const dx = (sample(x + 1, y) - sample(x - 1, y)) / 255;
      const dy = (sample(x, y + 1) - sample(x, y - 1)) / 255;
      const nx = -dx * strength;
      const ny = dy * strength;
      const nz = 1;
      const inverseLength = 1 / Math.hypot(nx, ny, nz);
      const index = (y * width + x) * 4;

      output.data[index] = Math.round((nx * inverseLength * 0.5 + 0.5) * 255);
      output.data[index + 1] = Math.round((ny * inverseLength * 0.5 + 0.5) * 255);
      output.data[index + 2] = Math.round((nz * inverseLength * 0.5 + 0.5) * 255);
      output.data[index + 3] = 255;
    }
  }

  ctx.putImageData(output, 0, 0);
  return canvas;
}
