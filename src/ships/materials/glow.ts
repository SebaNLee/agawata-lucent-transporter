import * as THREE from "three";

import { createShipMaterial } from "./surfaces.js";
import { SHIP_COLORS } from "./palette.js";

// materials
export const glowRotorCyan = createShipMaterial({
  color: SHIP_COLORS.glowCyan,
  roughness: 0.6,
  metalness: 0.4,
  emissive: SHIP_COLORS.glowCyanEmissive,
  emissiveIntensity: 1.6,
  transparent: true,
  opacity: 0.55,
  side: THREE.DoubleSide,
});
export const glowExhaustPurple = createShipMaterial({
  color: SHIP_COLORS.glowViolet,
  roughness: 0.6,
  metalness: 0.4,
  emissive: SHIP_COLORS.glowVioletEmissive,
  emissiveIntensity: 1.6,
  transparent: true,
  opacity: 0.55,
  side: THREE.DoubleSide,
});
export const glowThrusterPurpleStrong = createShipMaterial({
  color: SHIP_COLORS.glowViolet,
  roughness: 0.6,
  metalness: 0.4,
  emissive: SHIP_COLORS.glowVioletEmissive,
  emissiveIntensity: 3.5,
  transparent: true,
  opacity: 0.8,
  side: THREE.DoubleSide,
  toneMapped: false,
});
export const emissivePanelWhite = createShipMaterial({
  color: SHIP_COLORS.glowCyan,
  roughness: 0.85,
  metalness: 0,
  emissive: SHIP_COLORS.glowCyanEmissive,
  emissiveIntensity: 1.6,
});

// lights
export interface GlowLightPreset {
  color: number;
  intensity: number;
  distance: number;
  decay: number;
}

export const SHIP_GLOW_LIGHTS = {
  engineFront: { color: SHIP_COLORS.glowCyanEmissive, intensity: 15, distance: 6, decay: 2 },
  engineRear: { color: SHIP_COLORS.glowVioletEmissive, intensity: 18, distance: 6, decay: 2 },
  rotor: { color: SHIP_COLORS.glowCyanEmissive, intensity: 10, distance: 4, decay: 2 },
  miniThruster: { color: SHIP_COLORS.glowVioletEmissive, intensity: 3.3, distance: 3, decay: 2 },
} as const satisfies Record<string, GlowLightPreset>;

export function makeGlowLight(name: string, preset: GlowLightPreset): THREE.PointLight {
  const light = new THREE.PointLight(preset.color, preset.intensity, preset.distance, preset.decay);
  light.name = name;
  return light;
}
