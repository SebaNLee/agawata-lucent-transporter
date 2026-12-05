import * as THREE from "three";

import { DASHBOARD_MAP_COLORS } from "./palette.js";
import { createShipMaterial } from "./surfaces.js";

export type HologramMarkerKind = "ship" | "hangar" | "planet" | "sun";

const MARKER_STYLE = {
  ship: { opacity: 0.95, emissiveIntensity: 0.8 },
  hangar: { opacity: 0.85, emissiveIntensity: 0.35 },
  planet: { opacity: 0.95, emissiveIntensity: 0.6 },
  sun: { opacity: 0.95, emissiveIntensity: 0.75 },
} as const satisfies Record<HologramMarkerKind, { opacity: number; emissiveIntensity: number }>;

export function createHologramBasicMaterial(params: THREE.MeshBasicMaterialParameters = {}): THREE.MeshBasicMaterial {
  return new THREE.MeshBasicMaterial({
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
    ...params,
  });
}

export function createHologramScreenMaterial(map: THREE.Texture): THREE.MeshBasicMaterial {
  return new THREE.MeshBasicMaterial({
    map,
    toneMapped: false,
  });
}

export function createHologramShellMaterial(map: THREE.Texture, opacity: number): THREE.MeshBasicMaterial {
  return createHologramBasicMaterial({
    map,
    color: 0xffffff,
    opacity,
  });
}

export function createHologramProjectionMaterial(map: THREE.Texture): THREE.MeshBasicMaterial {
  return createHologramBasicMaterial({
    map,
    color: DASHBOARD_MAP_COLORS.amber,
    opacity: 0.18,
  });
}

export function createHologramProjectorMaterial(): THREE.MeshBasicMaterial {
  return createHologramBasicMaterial({
    color: DASHBOARD_MAP_COLORS.amber,
    opacity: 0.82,
  });
}

export function createHologramRingMaterial(
  opacity: number,
  color: number = DASHBOARD_MAP_COLORS.amber,
): THREE.MeshBasicMaterial {
  return createHologramBasicMaterial({ color, opacity });
}

export function createHologramLineMaterial(opacity = 0.7): THREE.LineBasicMaterial {
  return new THREE.LineBasicMaterial({
    color: DASHBOARD_MAP_COLORS.amberBright,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
}

export function createHologramStemMaterial(): THREE.MeshBasicMaterial {
  return createHologramBasicMaterial({
    color: DASHBOARD_MAP_COLORS.amber,
    opacity: 0.45,
  });
}

export function createHologramMarkerMaterial(kind: HologramMarkerKind): THREE.MeshStandardMaterial {
  const style = MARKER_STYLE[kind];

  return createShipMaterial({
    color: DASHBOARD_MAP_COLORS.marker[kind],
    emissive: DASHBOARD_MAP_COLORS.markerEmissive[kind],
    emissiveIntensity: style.emissiveIntensity,
    roughness: 0.35,
    metalness: 0.1,
    transparent: true,
    opacity: style.opacity,
    depthWrite: false,
    toneMapped: false,
  });
}
