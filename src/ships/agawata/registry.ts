import { engineAlpha } from "./engines/engineAlpha.js";
import { wingAlpha } from "./wings/wingAlpha.js";

export const WING_VARIANTS = {
  alpha: wingAlpha,
  // TODO beta
  // TODO charlie
} as const;

export const ENGINE_VARIANTS = {
  alpha: engineAlpha,
  // TODO beta
} as const;

// TODO weapons

export type WingId = keyof typeof WING_VARIANTS;
export type EngineId = keyof typeof ENGINE_VARIANTS;

export const WING_IDS = Object.keys(WING_VARIANTS) as WingId[];
export const ENGINE_IDS = Object.keys(ENGINE_VARIANTS) as EngineId[];
