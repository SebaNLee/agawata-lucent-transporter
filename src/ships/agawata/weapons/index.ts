import type * as THREE from "three";

import type { PartVariant } from "../../core/types.js";
import type { WeaponParams } from "../../core/params.js";
import { mergeStaticMeshes } from "../../geometry/merge.js";
import { ensureObjectUVs } from "../../geometry/uv.js";
import { weaponAlpha } from "./weaponAlpha.js";
import { weaponBeta } from "./weaponBeta.js";

export const WEAPON_VARIANTS = {
  alpha: weaponAlpha,
  beta: weaponBeta,
} as const;

export type WeaponId = keyof typeof WEAPON_VARIANTS;

export const WEAPON_IDS = Object.keys(WEAPON_VARIANTS) as WeaponId[];

export type WeaponVariant<P> = PartVariant<P>;

export type { WeaponParams } from "../../core/params.js";

export function buildWeapon(id: WeaponId, params: WeaponParams): THREE.Object3D {
  const object = WEAPON_VARIANTS[id].build(params);
  ensureObjectUVs(object);
  mergeStaticMeshes(object);
  return object;
}
