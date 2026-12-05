import * as THREE from "three";

import { canvasTexture, makeCanvas, type CanvasPair } from "../../materials/canvas.js";
import { HANGAR, WALL } from "../config.js";
import { HANGAR_COLORS } from "./palette.js";

const FLOOR_TEXTURE_SIZE = 2048;
const FLOOR_NORMAL_SIZE = 1024;
const WALL_TEXTURE_SIZE = 1024;
const TEXTURE_ANISOTROPY = 8;

const FLOOR_WIDTH = HANGAR.width + 2 * WALL;
const FLOOR_DEPTH = HANGAR.depth + 2 * WALL;

function cssColor(color: number, alpha = 1): string {
  const r = (color >> 16) & 0xff;
  const g = (color >> 8) & 0xff;
  const b = color & 0xff;
  const a = Math.min(1, Math.max(0, alpha));

  return a === 1 ? `#${color.toString(16).padStart(6, "0")}` : `rgba(${r}, ${g}, ${b}, ${a})`;
}

function worldX(x: number, size: number): number {
  return size / 2 + (x / FLOOR_WIDTH) * size;
}

function worldZ(z: number, size: number): number {
  return size / 2 + (z / FLOOR_DEPTH) * size;
}

function worldScaleX(size: number): number {
  return size / FLOOR_WIDTH;
}

function worldScaleZ(size: number): number {
  return size / FLOOR_DEPTH;
}

function drawGrid(
  ctx: CanvasRenderingContext2D,
  size: number,
  divisions: number,
  color: string,
  lineWidth: number,
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;

  for (let i = 1; i < divisions; i += 1) {
    const p = (i / divisions) * size;

    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();
  }

  ctx.restore();
}

function paintFloorColor(): HTMLCanvasElement {
  const size = FLOOR_TEXTURE_SIZE;
  const { canvas, ctx } = makeCanvas(size, size);
  const sx = worldScaleX(size);
  const sy = worldScaleZ(size);
  const px = (x: number): number => worldX(x, size);
  const pz = (z: number): number => worldZ(z, size);

  ctx.fillStyle = cssColor(HANGAR_COLORS.floor);
  ctx.fillRect(0, 0, size, size);

  const band = {
    x0: -9,
    x1: 9,
    z0: FLOOR_DEPTH / 2 - 4.2,
    z1: FLOOR_DEPTH / 2 - 2.2,
  };
  ctx.save();
  ctx.beginPath();
  ctx.rect(px(band.x0), pz(band.z0), (band.x1 - band.x0) * sx, (band.z1 - band.z0) * sy);
  ctx.clip();
  ctx.fillStyle = "rgba(210, 97, 31, 0.13)";
  ctx.fillRect(px(band.x0), pz(band.z0), (band.x1 - band.x0) * sx, (band.z1 - band.z0) * sy);
  ctx.strokeStyle = "rgba(255, 177, 74, 0.3)";
  ctx.lineWidth = Math.max(2, 0.12 * sx);
  for (let x = band.x0 - 4; x < band.x1 + 4; x += 1.6) {
    ctx.beginPath();
    ctx.moveTo(px(x), pz(band.z0));
    ctx.lineTo(px(x + 2.2), pz(band.z1));
    ctx.stroke();
  }
  ctx.restore();

  drawGrid(ctx, size, HANGAR.grid, "rgba(0, 0, 0, 0.92)", Math.max(2, size * 0.0012));

  return canvas;
}

function paintFloorHeight(): HTMLCanvasElement {
  const size = FLOOR_NORMAL_SIZE;
  const { canvas, ctx } = makeCanvas(size, size);

  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, size, size);

  drawGrid(ctx, size, HANGAR.grid, "#303030", Math.max(1, size * 0.0012));

  return canvas;
}

function normalFromHeight(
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

function paintWallColor(): HTMLCanvasElement {
  const size = WALL_TEXTURE_SIZE;
  const { canvas, ctx } = makeCanvas(size, size);

  ctx.fillStyle = cssColor(HANGAR_COLORS.wallPanel);
  ctx.fillRect(0, 0, size, size);

  const margin = Math.round(size * 0.06);
  const stripeY = Math.round(size * 0.04);
  const stripeHeight = Math.round(size * 0.05);
  ctx.fillStyle = cssColor(0x6f98a8, 0.55);
  ctx.fillRect(margin, stripeY, size - margin * 2, stripeHeight);

  return canvas;
}

let floorColorTexture: THREE.CanvasTexture | undefined;
let floorNormalTexture: THREE.CanvasTexture | undefined;
let wallColorTexture: THREE.CanvasTexture | undefined;
let hazardStripeTexture: THREE.CanvasTexture | undefined;

export function getFloorColorTexture(): THREE.CanvasTexture {
  floorColorTexture ??= canvasTexture(paintFloorColor(), {
    anisotropy: TEXTURE_ANISOTROPY,
    wrapS: THREE.ClampToEdgeWrapping,
    wrapT: THREE.ClampToEdgeWrapping,
  });

  return floorColorTexture;
}

export function getFloorNormalTexture(): THREE.CanvasTexture {
  if (floorNormalTexture === undefined) {
    const height = makeCanvas(FLOOR_NORMAL_SIZE, FLOOR_NORMAL_SIZE);
    const painted = paintFloorHeight();
    height.ctx.drawImage(painted, 0, 0, FLOOR_NORMAL_SIZE, FLOOR_NORMAL_SIZE);
    floorNormalTexture = canvasTexture(normalFromHeight(height, FLOOR_NORMAL_SIZE, FLOOR_NORMAL_SIZE, 1.8, false), {
      colorSpace: THREE.NoColorSpace,
      anisotropy: TEXTURE_ANISOTROPY,
      wrapS: THREE.ClampToEdgeWrapping,
      wrapT: THREE.ClampToEdgeWrapping,
    });
  }

  return floorNormalTexture;
}

export function getWallColorTexture(): THREE.CanvasTexture {
  wallColorTexture ??= canvasTexture(paintWallColor(), {
    anisotropy: TEXTURE_ANISOTROPY,
    wrapS: THREE.ClampToEdgeWrapping,
    wrapT: THREE.ClampToEdgeWrapping,
  });

  return wallColorTexture;
}

function paintHazardStripes(): HTMLCanvasElement {
  const width = 1024;
  const height = 128;
  const { canvas, ctx } = makeCanvas(width, height);

  ctx.clearRect(0, 0, width, height);
  ctx.strokeStyle = "rgba(255, 177, 74, 0.85)";
  ctx.lineWidth = 30;

  for (let x = -height; x < width + height; x += 60) {
    ctx.beginPath();
    ctx.moveTo(x, height);
    ctx.lineTo(x + height, 0);
    ctx.stroke();
  }

  return canvas;
}

export function getHazardStripeTexture(): THREE.CanvasTexture {
  hazardStripeTexture ??= canvasTexture(paintHazardStripes(), {
    anisotropy: TEXTURE_ANISOTROPY,
    wrapS: THREE.ClampToEdgeWrapping,
    wrapT: THREE.ClampToEdgeWrapping,
  });

  return hazardStripeTexture;
}
