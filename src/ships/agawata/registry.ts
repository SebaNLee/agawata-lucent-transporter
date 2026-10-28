import { engineAlpha } from "./engines/engineAlpha.js";
import { engineBeta } from "./engines/engineBeta.js";
import { weaponAlpha } from "./weapons/weaponAlpha.js";
import { weaponBeta } from "./weapons/weaponBeta.js";
import { wingAlpha } from "./wings/wingAlpha.js";
import { wingBeta } from "./wings/wingBeta.js";
import { wingCharlie } from "./wings/wingCharlie.js";

export const WING_VARIANTS = {
  alpha: wingAlpha,
  beta: wingBeta,
  charlie: wingCharlie,
} as const;

export const ENGINE_VARIANTS = {
  alpha: engineAlpha,
  beta: engineBeta,
} as const;

export const WEAPON_VARIANTS = {
  alpha: weaponAlpha,
  beta: weaponBeta,
} as const;

export type WingId = keyof typeof WING_VARIANTS;
export type EngineId = keyof typeof ENGINE_VARIANTS;
export type WeaponId = keyof typeof WEAPON_VARIANTS;

export const WING_IDS = Object.keys(WING_VARIANTS) as WingId[];
export const ENGINE_IDS = Object.keys(ENGINE_VARIANTS) as EngineId[];
export const WEAPON_IDS = Object.keys(WEAPON_VARIANTS) as WeaponId[];
