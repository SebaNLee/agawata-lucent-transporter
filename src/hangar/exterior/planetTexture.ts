import * as THREE from "three";

const SEED = 22;

const PLANET_TEXTURE = {
  width: 1024,
  height: 512,
  anisotropy: 8,
  seed: SEED,
} as const;

type CanvasPair = {
  readonly canvas: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D;
};

function makeCanvas(width: number, height: number): CanvasPair {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (ctx === null) {
    throw new Error("2D canvas context is not available");
  }

  return { canvas, ctx };
}

function hash2(x: number, y: number, seed: number): number {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function valueNoise(x: number, y: number, seed: number): number {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);

  const n00 = hash2(x0, y0, seed);
  const n10 = hash2(x0 + 1, y0, seed);
  const n01 = hash2(x0, y0 + 1, seed);
  const n11 = hash2(x0 + 1, y0 + 1, seed);

  const nx0 = n00 + (n10 - n00) * sx;
  const nx1 = n01 + (n11 - n01) * sx;
  return nx0 + (nx1 - nx0) * sy;
}

function fbm(x: number, y: number, seed: number): number {
  let value = 0;
  let amplitude = 0.5;
  let frequency = 1;

  for (let octave = 0; octave < 5; octave += 1) {
    value += valueNoise(x * frequency, y * frequency, seed + octave * 101) * amplitude;
    frequency *= 2;
    amplitude *= 0.5;
  }

  return value;
}

function mix(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function paintPlanet(seed: number): HTMLCanvasElement {
  const { width, height } = PLANET_TEXTURE;
  const { canvas, ctx } = makeCanvas(width, height);
  const image = ctx.createImageData(width, height);
  const data = image.data;

  const baseSeed = seed >>> 0;
  const continentSeed = 31 + baseSeed;
  const detailSeed = 79 + baseSeed;
  const cloudSeed = 141 + baseSeed;

  // paints UV planet map

  for (let y = 0; y < height; y += 1) {
    const v = y / height;
    const lat = (0.5 - v) * Math.PI;

    for (let x = 0; x < width; x += 1) {
      const u = x / width;
      const lon = u * Math.PI * 2;
      const continental = fbm(Math.cos(lon) * 2.2 + 4, Math.sin(lon) * 2.2 + lat * 2.4, continentSeed);
      const detail = fbm(Math.cos(lon) * 5.5 + 11, Math.sin(lon) * 5.5 + lat * 5.5, detailSeed);
      const heightValue = continental * 0.78 + detail * 0.22;

      let r: number;
      let g: number;
      let b: number;

      if (heightValue > 0.54) {
        const land = smoothstep(0.54, 0.72, heightValue);
        r = mix(58, 174, land);
        g = mix(92, 190, land);
        b = mix(88, 177, land);
      } else {
        const depth = smoothstep(0.26, 0.54, heightValue);
        r = mix(5, 16, depth);
        g = mix(24, 58, depth);
        b = mix(44, 91, depth);
      }

      const ice = smoothstep(1.18, 1.45, Math.abs(lat));
      r = mix(r, 220, ice);
      g = mix(g, 232, ice);
      b = mix(b, 240, ice);

      const cloud = smoothstep(0.62, 0.78, fbm(Math.cos(lon) * 3.7 + 21, Math.sin(lon) * 3.7 + lat * 3.7, cloudSeed));
      r = mix(r, 238, cloud * 0.55);
      g = mix(g, 245, cloud * 0.55);
      b = mix(b, 250, cloud * 0.55);

      const index = (y * width + x) * 4;
      data[index] = Math.round(r);
      data[index + 1] = Math.round(g);
      data[index + 2] = Math.round(b);
      data[index + 3] = 255;
    }
  }

  ctx.putImageData(image, 0, 0);
  return canvas;
}

let planetTexture: THREE.CanvasTexture | undefined;

export function getPlanetTexture(): THREE.CanvasTexture {
  if (planetTexture !== undefined) {
    return planetTexture;
  }

  const texture = new THREE.CanvasTexture(paintPlanet(PLANET_TEXTURE.seed));
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = PLANET_TEXTURE.anisotropy;
  texture.needsUpdate = true;

  planetTexture = texture;
  return texture;
}
