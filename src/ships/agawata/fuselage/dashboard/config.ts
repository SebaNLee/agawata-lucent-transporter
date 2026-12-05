import type { HologramMarkerKind } from "../../../materials/hologram.js";

export const DASH = {
  width: 0.8,
  height: 0.2,
  depth: 0.25,
  position: [0, 1.6, 3.4] as const,
  tilt: 0.12,
} as const;

export const HOLOGRAM = {
  // El plano XZ del mapa queda a esta altura sobre el tablero.
  centerY: 0.23,
  centerZ: 0.01,
  radius: 0.09,
  cylinderHeight: 0.075,
  markerScale: 0.68,
  // Escala de altura real: la componente Y del objeto en el exterior se convierte a unidades del mapa.
  // Se elige para que el sol entre dentro del domo con su altura real.
  heightScale: 0.00012,
  stemMin: 0.002,
  beamBottom: DASH.height / 2 + 0.012,
  beamTop: 0.155,
  beamBottomRadius: 0.012,
  beamTopRadius: 0.074,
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

export const SCREEN = {
  width: 1024,
  height: 256,
} as const;

export const DOME_TEXTURE = {
  width: 1024,
  height: 512,
} as const;

export const CYLINDER_TEXTURE = {
  width: 1024,
  height: 256,
} as const;

export const BEAM_TEXTURE = {
  width: 32,
  height: 128,
} as const;

export const TEXTURE_ANISOTROPY = 8;
