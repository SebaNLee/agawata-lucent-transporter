import * as THREE from "three";

import { hullGreyPrimary, intakeBlack, metalPrimary, metalSecondary } from "../../materials/surfaces.js";
import type { WeaponParams } from "../../core/params.js";
import type { PartVariant } from "../../core/types.js";
import { cylinderZ } from "../../geometry/cylinder.js";

const BARREL_RADIUS_MUZZLE = 0.03;
const BARREL_RADIUS_BREECH = 0.05;
const BARREL_LENGTH = 0.65;
const BARREL_MUZZLE_Z = 0.6;
const BARREL_CENTER_Z = BARREL_MUZZLE_Z - BARREL_LENGTH / 2;

const COLLAR_RADIUS = 0.07;
const COLLAR_LENGTH = 0.2;

const MUZZLE_RING_RADIUS = 0.05;
const MUZZLE_RING_LENGTH = 0.06;

const BORE_RADIUS = 0.028;
const BORE_LENGTH = 0.008;

export function buildWeaponAlphaWeapon(): THREE.Group {
  const g = new THREE.Group();
  g.name = "weaponAlphaCannon";

  g.add(
    cylinderZ(BARREL_RADIUS_MUZZLE, BARREL_RADIUS_BREECH, BARREL_LENGTH, metalSecondary, BARREL_CENTER_Z, "barrel", 8),
    cylinderZ(COLLAR_RADIUS, COLLAR_RADIUS, COLLAR_LENGTH, hullGreyPrimary, 0, "collar", 8),
    cylinderZ(
      MUZZLE_RING_RADIUS,
      MUZZLE_RING_RADIUS,
      MUZZLE_RING_LENGTH,
      metalPrimary,
      BARREL_MUZZLE_Z - MUZZLE_RING_LENGTH / 2,
      "muzzle",
      8,
    ),
    cylinderZ(BORE_RADIUS, BORE_RADIUS, BORE_LENGTH, intakeBlack, BARREL_MUZZLE_Z, "bore", 8),
  );

  return g;
}

export const weaponAlpha: PartVariant<WeaponParams> = {
  build: () => buildWeaponAlphaWeapon(),
};
