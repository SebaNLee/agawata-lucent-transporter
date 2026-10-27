import * as THREE from "three";

import { accentOrange, hullGreyPrimary, hullGreySecondary, metalPrimary } from "../../materials/surfaces.js";
import type { WeaponParams } from "../../core/params.js";
import type { PartVariant } from "../../core/types.js";
import { cylinderZ } from "../../geometry/cylinder.js";

const BODY_RADIUS = 0.03;
const BODY_LENGTH = 0.8;
const BODY_CENTER_Z = 0.38;

export function buildWeaponBetaWeapon(): THREE.Group {
  const g = new THREE.Group();
  g.name = "weaponBetaLance";

  g.add(cylinderZ(0.06, 0.06, 0.2, hullGreyPrimary, -0.02, "weaponBetaMount", 8));
  g.add(cylinderZ(0.063, 0.063, 0.028, metalPrimary, 0.09, "weaponBetaMountRing", 8));
  g.add(cylinderZ(0.057, 0.057, 0.028, metalPrimary, -0.13, "weaponBetaMountRear", 8));

  g.add(cylinderZ(BODY_RADIUS, BODY_RADIUS, BODY_LENGTH, hullGreySecondary, BODY_CENTER_Z, "weaponBetaBodyShell", 8));
  g.add(cylinderZ(BODY_RADIUS * 1.12, BODY_RADIUS * 1.12, 0.025, metalPrimary, 0.14, "weaponBetaBodyBand", 8));
  g.add(
    cylinderZ(BODY_RADIUS * 1.14, BODY_RADIUS * 1.14, 0.02, accentOrange, BODY_CENTER_Z, "weaponBetaBodyAccent", 8),
  );
  g.add(cylinderZ(BODY_RADIUS * 1.12, BODY_RADIUS * 1.12, 0.025, metalPrimary, 0.62, "weaponBetaBodyBand", 8));

  return g;
}

export const weaponBeta: PartVariant<WeaponParams> = {
  build: () => buildWeaponBetaWeapon(),
};
