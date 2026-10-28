import * as THREE from "three";

import { accentOrange, hullGreyPrimary, hullGreySecondary, metalPrimary } from "../../materials/surfaces.js";
import { DEFAULT_WEAPON_PARAMS, type WeaponParams } from "../../core/params.js";
import type { PartVariant } from "../../core/types.js";
import { cylinderZ } from "../../geometry/cylinder.js";

const BODY_RADIUS = 0.03;
const BODY_LENGTH = 0.8;
const BODY_CENTER_Z = 0.38;

export function buildWeaponBetaWeapon(params: WeaponParams = DEFAULT_WEAPON_PARAMS): THREE.Group {
  const g = new THREE.Group();
  g.name = "weaponBeta";

  const lengthScale = THREE.MathUtils.clamp(params.length ?? DEFAULT_WEAPON_PARAMS.length, 0.5, 2);
  const radius = THREE.MathUtils.clamp(params.radius ?? DEFAULT_WEAPON_PARAMS.radius, 0.5, 2);
  const z = (value: number): number => value * lengthScale;

  g.add(cylinderZ(0.06, 0.06, z(0.2), hullGreyPrimary, z(-0.02), "weaponBetaMount", 8, radius));
  g.add(cylinderZ(0.063, 0.063, z(0.028), metalPrimary, z(0.09), "weaponBetaMountRing", 8, radius));
  g.add(cylinderZ(0.057, 0.057, z(0.028), metalPrimary, z(-0.13), "weaponBetaMountRear", 8, radius));

  g.add(
    cylinderZ(
      BODY_RADIUS,
      BODY_RADIUS,
      z(BODY_LENGTH),
      hullGreySecondary,
      z(BODY_CENTER_Z),
      "weaponBetaBodyShell",
      8,
      radius,
    ),
  );
  g.add(
    cylinderZ(BODY_RADIUS * 1.12, BODY_RADIUS * 1.12, z(0.025), metalPrimary, z(0.14), "weaponBetaBodyBand", 8, radius),
  );
  g.add(
    cylinderZ(
      BODY_RADIUS * 1.14,
      BODY_RADIUS * 1.14,
      z(0.02),
      accentOrange,
      z(BODY_CENTER_Z),
      "weaponBetaBodyAccent",
      8,
      radius,
    ),
  );
  g.add(
    cylinderZ(BODY_RADIUS * 1.12, BODY_RADIUS * 1.12, z(0.025), metalPrimary, z(0.62), "weaponBetaBodyBand", 8, radius),
  );

  return g;
}

export const weaponBeta: PartVariant<WeaponParams> = {
  build: (params) => buildWeaponBetaWeapon(params),
};
