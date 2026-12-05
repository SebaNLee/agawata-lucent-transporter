import * as THREE from "three";

export interface CanvasPair {
  readonly canvas: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D;
}

export function makeCanvas(width: number, height: number): CanvasPair {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (ctx === null) {
    throw new Error("2D canvas context is not available");
  }

  return { canvas, ctx };
}

export interface CanvasTextureOptions {
  readonly colorSpace?: THREE.ColorSpace;
  readonly anisotropy?: number;
  readonly wrapS?: THREE.Wrapping;
  readonly wrapT?: THREE.Wrapping;
}

export function canvasTexture(canvas: HTMLCanvasElement, options: CanvasTextureOptions = {}): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);

  texture.colorSpace = options.colorSpace ?? THREE.SRGBColorSpace;
  if (options.anisotropy !== undefined) {
    texture.anisotropy = options.anisotropy;
  }
  if (options.wrapS !== undefined) {
    texture.wrapS = options.wrapS;
  }
  if (options.wrapT !== undefined) {
    texture.wrapT = options.wrapT;
  }

  texture.needsUpdate = true;
  return texture;
}
