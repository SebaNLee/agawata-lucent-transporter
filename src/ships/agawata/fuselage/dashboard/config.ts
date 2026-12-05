import type { HologramMarkerKind } from "../../../materials/hologram.js";

export const DASH = {
  width: 0.8,
  height: 0.2,
  depth: 0.25,
  position: [0, 1.6, 3.4] as const,
  tilt: 0.12,
} as const;

export const HOLOGRAM = {
  centerY: 0.17,
  centerZ: 0.01,
  radius: 0.09,
  cylinderHeight: 0.05,
  markerScale: 0.68,
  heightScale: 0.00012,
  stemMin: 0.002,
} as const;

export const MARKER_SIZE: Readonly<Record<HologramMarkerKind, number>> = {
  ship: 0.007,
  hangar: 0.0065,
  planet: 0.007,
  sun: 0.0075,
};

export const DASHBOARD_LINES = {
  x: 0.26,
  width: 0.18,
  height: 0.001,
  depth: 0.0005,
  rows: [-0.04, 0, 0.04, 0.08],
} as const;

export const PROJECTOR = {
  topRadius: 0.006,
  bottomRadius: 0.008,
  height: 0.004,
} as const;

export const VIEW_CONE = {
  fovDegrees: 72,
  aspect: 16 / 9,
  startFactor: 0.12,
} as const;

export const SCREEN = {
  width: 1024,
  height: 256,
} as const;

export const DOME_TEXTURE = {
  width: 1024,
  height: 512,
} as const;

export const PROJECTION_TEXTURE = {
  width: 32,
  height: 128,
} as const;

export const TEXTURE_ANISOTROPY = 8;
