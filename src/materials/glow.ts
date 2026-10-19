import * as THREE from "three";

import { SCHEME, makeSurface } from "./palette.js";

// materials
export const glowFanCyan = makeSurface({
  color: SCHEME.glowCyan,
  finish: "satin",
  emissive: SCHEME.glowCyanEmissive,
  emissiveIntensity: 1.6,
  transparent: true,
  opacity: 0.55,
  side: THREE.DoubleSide,
});
export const glowExhaustPurple = makeSurface({
  color: SCHEME.glowViolet,
  finish: "satin",
  emissive: SCHEME.glowVioletEmissive,
  emissiveIntensity: 1.6,
  transparent: true,
  opacity: 0.55,
  side: THREE.DoubleSide,
});
export const glowMarkerAmber = makeSurface({
  color: SCHEME.glowAmber,
  finish: "satin",
  emissive: SCHEME.glowAmberEmissive,
  emissiveIntensity: 2.2,
});
export const glowNavGreen = makeSurface({
  color: SCHEME.glowGreen,
  finish: "satin",
  emissive: SCHEME.glowGreenEmissive,
  emissiveIntensity: 2.0,
});

/** Emisivo reforzado de los mini-motores del tren: no alumbra alrededor, solo quema. */
export const glowThrusterPurpleStrong = makeSurface({
  color: SCHEME.glowViolet,
  finish: "satin",
  emissive: SCHEME.glowVioletEmissive,
  emissiveIntensity: 3.5,
  transparent: true,
  opacity: 0.8,
  side: THREE.DoubleSide,
  toneMapped: false,
});

// lights
export interface GlowLightPreset {
  color: number;
  intensity: number;
  distance: number;
  decay: number;
}

export const GLOW_LIGHTS = {
  engineFront: { color: SCHEME.glowCyanEmissive, intensity: 15, distance: 6, decay: 2 },
  engineRear: { color: SCHEME.glowVioletEmissive, intensity: 18, distance: 6, decay: 2 },
  rotor: { color: SCHEME.glowCyanEmissive, intensity: 10, distance: 4, decay: 2 },
} as const satisfies Record<string, GlowLightPreset>;

export function makeGlowLight(name: string, preset: GlowLightPreset): THREE.PointLight {
  const light = new THREE.PointLight(preset.color, preset.intensity, preset.distance, preset.decay);
  light.name = name;
  return light;
}
