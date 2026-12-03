import * as THREE from "three";

import { SHIP_COLORS } from "./palette.js";

export function createShipMaterial(params: THREE.MeshStandardMaterialParameters): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial(params);
}

// hull
export const hullWhitePrimary = createShipMaterial({
  color: SHIP_COLORS.white,
  roughness: 0.6,
  metalness: 0.4,
});
export const hullWhiteSecondary = createShipMaterial({
  color: SHIP_COLORS.whiteAlt,
  roughness: 0.6,
  metalness: 0.4,
});
export const hullBluePrimary = createShipMaterial({
  color: SHIP_COLORS.blue,
  roughness: 0.6,
  metalness: 0.4,
});
export const hullGreyPrimary = createShipMaterial({
  color: SHIP_COLORS.grey,
  roughness: 0.6,
  metalness: 0.4,
});
export const hullGreySecondary = createShipMaterial({
  color: SHIP_COLORS.greyDark,
  roughness: 0.6,
  metalness: 0.4,
});
export const hullBellyDark = createShipMaterial({
  color: SHIP_COLORS.trim,
  roughness: 0.85,
  metalness: 0,
});
export const hullBlackPrimary = createShipMaterial({
  color: SHIP_COLORS.trimDark,
  roughness: 0.6,
  metalness: 0.4,
});

// accents
export const accentOrange = createShipMaterial({
  color: SHIP_COLORS.orange,
  roughness: 0.6,
  metalness: 0.4,
  emissive: SHIP_COLORS.orangeEmissive,
  emissiveIntensity: 0.6,
});

// intakes
export const intakeBlack = createShipMaterial({
  color: SHIP_COLORS.intake,
  roughness: 0.85,
  metalness: 0,
});

// metals
export const metalPrimary = createShipMaterial({
  color: SHIP_COLORS.metalBright,
  roughness: 0.15,
  metalness: 0.9,
});
export const metalSecondary = createShipMaterial({
  color: SHIP_COLORS.metalDark,
  roughness: 0.15,
  metalness: 0.9,
});
export const ductPrimary = createShipMaterial({
  color: SHIP_COLORS.duct,
  roughness: 0.15,
  metalness: 0.9,
  side: THREE.DoubleSide,
});
export const ductSecondary = createShipMaterial({
  color: SHIP_COLORS.ductDark,
  roughness: 0.15,
  metalness: 0.9,
  side: THREE.DoubleSide,
});

// glass
export const glassCanopyExterior = createShipMaterial({
  color: SHIP_COLORS.glass,
  roughness: 0.12,
  metalness: 0.9,
});
export const glassCanopyInterior = createShipMaterial({
  color: SHIP_COLORS.glass,
  roughness: 0.1,
  metalness: 0.1,
  // transparent true and opacity makes only the interior glass translucid
  transparent: true,
  opacity: 0.6,
  depthWrite: false,
  side: THREE.BackSide,
});
export const glassLens = createShipMaterial({
  color: SHIP_COLORS.glassLens,
  roughness: 0.1,
  metalness: 0.9,
});
