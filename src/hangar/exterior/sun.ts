import * as THREE from "three";

import { EXTERIOR } from "./planet.js";

const TEXTURE_SIZE = 512;

type CanvasPair = {
  readonly canvas: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D;
};

function makeCanvas(size: number): CanvasPair {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;

  const ctx = canvas.getContext("2d");
  if (ctx === null) {
    throw new Error("2D canvas context is not available");
  }

  return { canvas, ctx };
}

function toTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

function paintGlow(): HTMLCanvasElement {
  const size = TEXTURE_SIZE;
  const radius = size / 2;
  const { canvas, ctx } = makeCanvas(size);

  const gradient = ctx.createRadialGradient(radius, radius, 0, radius, radius, radius);
  gradient.addColorStop(0, "rgba(255, 255, 248, 1)");
  gradient.addColorStop(0.12, "rgba(255, 246, 214, 0.95)");
  gradient.addColorStop(0.3, "rgba(255, 214, 150, 0.5)");
  gradient.addColorStop(0.55, "rgba(255, 170, 90, 0.18)");
  gradient.addColorStop(0.8, "rgba(255, 140, 60, 0.05)");
  gradient.addColorStop(1, "rgba(255, 120, 40, 0)");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  return canvas;
}

let sunGlowTexture: THREE.CanvasTexture | undefined;

function getSunGlowTexture(): THREE.CanvasTexture {
  if (sunGlowTexture === undefined) {
    sunGlowTexture = toTexture(paintGlow());
  }
  return sunGlowTexture;
}

function createSunSprite(name: string, map: THREE.Texture, color: number, scale: number): THREE.Sprite {
  const material = new THREE.SpriteMaterial({
    map,
    color,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    depthTest: true,
    toneMapped: false,
  });

  const sprite = new THREE.Sprite(material);
  sprite.name = name;
  sprite.scale.set(scale, scale, 1);
  return sprite;
}

export function buildSun(): THREE.Group {
  const direction = new THREE.Vector3(...EXTERIOR.sun).normalize();
  const position = new THREE.Vector3(...EXTERIOR.planetPosition).addScaledVector(direction, EXTERIOR.sunDistance);

  const core = new THREE.Mesh(
    new THREE.SphereGeometry(EXTERIOR.sunRadius, 32, 16),
    new THREE.MeshBasicMaterial({
      color: EXTERIOR.sunColor,
      toneMapped: false,
    }),
  );
  core.name = "sunCore";

  const glow = createSunSprite("sunGlow", getSunGlowTexture(), EXTERIOR.sunGlowColor, EXTERIOR.sunGlowScale);

  const sun = new THREE.Group();
  sun.name = "sun";
  sun.position.copy(position);
  sun.add(core, glow);
  return sun;
}
