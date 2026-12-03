import * as THREE from "three";
import { ImprovedNoise } from "three/examples/jsm/math/ImprovedNoise.js";

const SEED = 22;
const FBM_OCTAVES = 4;
const FBM_NORMALIZATION = 0.9375;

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

const perlin = new ImprovedNoise();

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

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function fbm01(x: number, y: number, z: number): number {
  let value = 0;
  let amplitude = 0.5;
  let frequency = 1;

  for (let octave = 0; octave < FBM_OCTAVES; octave += 1) {
    value += perlin.noise(x * frequency, y * frequency, z * frequency) * amplitude;
    frequency *= 2;
    amplitude *= 0.5;
  }

  return Math.min(1, Math.max(0, 0.5 + (0.5 * value) / FBM_NORMALIZATION));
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
  const continentOffset = 4 + baseSeed * 0.173;
  const detailOffset = 11 + baseSeed * 0.271;
  const cloudOffset = 21 + baseSeed * 0.317;

  for (let y = 0; y < height; y += 1) {
    const v = (y + 0.5) / height;
    const lat = (0.5 - v) * Math.PI;
    const cosLat = Math.cos(lat);
    const sinLat = Math.sin(lat);

    for (let x = 0; x < width; x += 1) {
      const u = (x + 0.5) / width;
      const lon = u * Math.PI * 2;
      const dirX = -Math.cos(lon) * cosLat;
      const dirY = sinLat;
      const dirZ = Math.sin(lon) * cosLat;

      const continental = fbm01(
        dirX * 2.2 + continentOffset,
        dirY * 2.2 + continentOffset,
        dirZ * 2.2 + continentOffset,
      );
      const detail = fbm01(dirX * 5.5 + detailOffset, dirY * 5.5 + detailOffset, dirZ * 5.5 + detailOffset);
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

      const cloud = smoothstep(
        0.62,
        0.78,
        fbm01(dirX * 3.7 + cloudOffset, dirY * 3.7 + cloudOffset, dirZ * 3.7 + cloudOffset),
      );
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
