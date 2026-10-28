import * as THREE from "three";

import { hullGreyPrimary, intakeBlack, metalPrimary, metalSecondary } from "../../materials/surfaces.js";
import { DEFAULT_WEAPON_PARAMS, type WeaponParams } from "../../core/params.js";
import type { PartVariant } from "../../core/types.js";
import { cylinderZ } from "../../geometry/cylinder.js";

const BARREL_RADIUS_MUZZLE = 0.03;
const BARREL_RADIUS_BREECH = 0.05;
const BARREL_LENGTH = 0.65;
const BARREL_MUZZLE_Z = 0.6;

const COLLAR_RADIUS = 0.07;
const COLLAR_LENGTH = 0.2;

const MUZZLE_RING_RADIUS = 0.05;
const MUZZLE_RING_LENGTH = 0.06;

const BORE_RADIUS = 0.028;
const BORE_LENGTH = 0.008;

export function buildWeaponAlphaWeapon(params: WeaponParams = DEFAULT_WEAPON_PARAMS): THREE.Group {
  const g = new THREE.Group();
  g.name = "weaponAlpha";

  const lengthScale = THREE.MathUtils.clamp(params.length ?? DEFAULT_WEAPON_PARAMS.length, 0.5, 2);
  const radius = THREE.MathUtils.clamp(params.radius ?? DEFAULT_WEAPON_PARAMS.radius, 0.5, 2);

  const barrelLength = BARREL_LENGTH * lengthScale;
  const barrelMuzzleZ = BARREL_MUZZLE_Z * lengthScale;
  const barrelCenterZ = barrelMuzzleZ - barrelLength / 2;
  const collarLength = COLLAR_LENGTH * lengthScale;
  const muzzleRingLength = MUZZLE_RING_LENGTH * lengthScale;
  const muzzleZ = barrelMuzzleZ - muzzleRingLength / 2;
  const boreLength = BORE_LENGTH * lengthScale;

  g.add(
    cylinderZ(
      BARREL_RADIUS_MUZZLE,
      BARREL_RADIUS_BREECH,
      barrelLength,
      metalSecondary,
      barrelCenterZ,
      "barrel",
      8,
      radius,
    ),
    cylinderZ(COLLAR_RADIUS, COLLAR_RADIUS, collarLength, hullGreyPrimary, 0, "collar", 8, radius),
    cylinderZ(MUZZLE_RING_RADIUS, MUZZLE_RING_RADIUS, muzzleRingLength, metalPrimary, muzzleZ, "muzzle", 8, radius),
    cylinderZ(BORE_RADIUS, BORE_RADIUS, boreLength, intakeBlack, barrelMuzzleZ, "bore", 8, radius),
  );

  return g;
}

export const weaponAlpha: PartVariant<WeaponParams> = {
  build: (params) => buildWeaponAlphaWeapon(params),
};
