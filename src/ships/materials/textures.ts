import * as THREE from "three";

import { canvasTexture, makeCanvas } from "../../materials/canvas.js";
import { normalFromHeight } from "../../materials/normal.js";

const HULL_TEXTURE_SIZE = 1024;
const REFLECTION_WIDTH = 1024;
const REFLECTION_HEIGHT = 512;
const TEXTURE_ANISOTROPY = 8;
const NORMAL_STRENGTH = 0.55;

function createRandom(seed: number): () => number {
  let state = seed >>> 0;

  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function paintHullColor(): HTMLCanvasElement {
  const size = HULL_TEXTURE_SIZE;
  const { canvas, ctx } = makeCanvas(size, size);

  const base = ctx.createLinearGradient(0, 0, 0, size);
  base.addColorStop(0, "#f5f7f8");
  base.addColorStop(0.55, "#e9edef");
  base.addColorStop(1, "#dde3e7");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);

  return canvas;
}

function paintHullHeight(): HTMLCanvasElement {
  const size = HULL_TEXTURE_SIZE;
  const { canvas, ctx } = makeCanvas(size, size);
  const random = createRandom(0x4d2c19);

  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 650; i += 1) {
    const x = random() * size;
    const y = random() * size;
    const rx = 1 + random() * 5;
    const ry = 0.6 + random() * 2.4;
    const value = 112 + Math.round(random() * 32);

    ctx.fillStyle = `rgba(${value}, ${value}, ${value}, ${0.02 + random() * 0.05})`;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, random() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 80; i += 1) {
    const x = random() * size;
    const y = random() * size;
    const length = 4 + random() * 26;

    ctx.strokeStyle = `rgba(124, 124, 124, ${0.015 + random() * 0.025})`;
    ctx.lineWidth = 0.4 + random() * 0.7;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (random() - 0.5) * 8, y + length);
    ctx.stroke();
  }

  return canvas;
}

function paintReflection(): HTMLCanvasElement {
  const width = REFLECTION_WIDTH;
  const height = REFLECTION_HEIGHT;
  const { canvas, ctx } = makeCanvas(width, height);

  const base = ctx.createLinearGradient(0, 0, 0, height);
  base.addColorStop(0, "#030509");
  base.addColorStop(0.38, "#081019");
  base.addColorStop(0.56, "#142230");
  base.addColorStop(0.72, "#080d12");
  base.addColorStop(1, "#030405");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, width, height);

  const glow = ctx.createRadialGradient(width * 0.2, height * 0.58, 0, width * 0.2, height * 0.58, width * 0.2);
  glow.addColorStop(0, "rgba(72, 142, 210, 0.6)");
  glow.addColorStop(0.45, "rgba(36, 78, 120, 0.25)");
  glow.addColorStop(1, "rgba(8, 14, 20, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  const strip = (center: number, halfWidth: number, color: string): void => {
    const gradient = ctx.createLinearGradient(center - halfWidth, 0, center + halfWidth, 0);
    gradient.addColorStop(0, "rgba(0, 0, 0, 0)");
    gradient.addColorStop(0.5, color);
    gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(center - halfWidth, 0, halfWidth * 2, height);
  };

  strip(width * 0.12, 34, "rgba(159, 216, 255, 0.6)");
  strip(width * 0.29, 22, "rgba(255, 177, 74, 0.34)");
  strip(width * 0.48, 42, "rgba(207, 233, 255, 0.5)");
  strip(width * 0.67, 26, "rgba(159, 216, 255, 0.32)");
  strip(width * 0.84, 36, "rgba(255, 177, 74, 0.42)");

  const floor = ctx.createLinearGradient(0, height * 0.62, 0, height);
  floor.addColorStop(0, "rgba(10, 18, 26, 0)");
  floor.addColorStop(1, "rgba(2, 3, 5, 0.85)");
  ctx.fillStyle = floor;
  ctx.fillRect(0, height * 0.62, width, height * 0.38);

  return canvas;
}

let hullColorTexture: THREE.CanvasTexture | undefined;
let hullNormalTexture: THREE.CanvasTexture | undefined;
let shipReflectionTexture: THREE.CanvasTexture | undefined;

export function getHullColorTexture(): THREE.CanvasTexture {
  hullColorTexture ??= canvasTexture(paintHullColor(), {
    anisotropy: TEXTURE_ANISOTROPY,
    wrapS: THREE.ClampToEdgeWrapping,
    wrapT: THREE.ClampToEdgeWrapping,
  });

  return hullColorTexture;
}

export function getHullNormalTexture(): THREE.CanvasTexture {
  if (hullNormalTexture === undefined) {
    const height = makeCanvas(HULL_TEXTURE_SIZE, HULL_TEXTURE_SIZE);
    height.ctx.drawImage(paintHullHeight(), 0, 0, HULL_TEXTURE_SIZE, HULL_TEXTURE_SIZE);

    hullNormalTexture = canvasTexture(
      normalFromHeight(height, HULL_TEXTURE_SIZE, HULL_TEXTURE_SIZE, NORMAL_STRENGTH, false),
      {
        colorSpace: THREE.NoColorSpace,
        anisotropy: TEXTURE_ANISOTROPY,
        wrapS: THREE.ClampToEdgeWrapping,
        wrapT: THREE.ClampToEdgeWrapping,
      },
    );
  }

  return hullNormalTexture;
}

export function getShipReflectionMap(): THREE.CanvasTexture {
  if (shipReflectionTexture === undefined) {
    shipReflectionTexture = canvasTexture(paintReflection(), {
      anisotropy: TEXTURE_ANISOTROPY,
      wrapS: THREE.RepeatWrapping,
      wrapT: THREE.ClampToEdgeWrapping,
    });
    shipReflectionTexture.mapping = THREE.EquirectangularReflectionMapping;
  }

  return shipReflectionTexture;
}
