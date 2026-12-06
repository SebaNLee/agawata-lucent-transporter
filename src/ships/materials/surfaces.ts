import * as THREE from "three";

import { SHIP_COLORS } from "./palette.js";
import { getHullColorTexture, getHullNormalTexture } from "./textures.js";

export function createShipMaterial(params: THREE.MeshStandardMaterialParameters): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial(params);
}

const hullMap = getHullColorTexture();
const hullNormalMap = getHullNormalTexture();

function createHullMaterial(params: THREE.MeshStandardMaterialParameters): THREE.MeshStandardMaterial {
  return createShipMaterial({
    map: hullMap,
    normalMap: hullNormalMap,
    normalScale: new THREE.Vector2(0.25, 0.25),
    envMapIntensity: 1.1,
    ...params,
  });
}

// hull
export const hullWhitePrimary = createHullMaterial({
  color: SHIP_COLORS.white,
  roughness: 0.6,
  metalness: 0.4,
});
export const hullWhiteSecondary = createHullMaterial({
  color: SHIP_COLORS.whiteAlt,
  roughness: 0.6,
  metalness: 0.4,
});
export const hullBluePrimary = createHullMaterial({
  color: SHIP_COLORS.blue,
  roughness: 0.6,
  metalness: 0.4,
});
export const hullGreyPrimary = createShipMaterial({
  color: SHIP_COLORS.grey,
  roughness: 0.6,
  metalness: 0.4,
  envMapIntensity: 0.9,
});
export const hullGreySecondary = createShipMaterial({
  color: SHIP_COLORS.greyDark,
  roughness: 0.6,
  metalness: 0.4,
  envMapIntensity: 0.9,
});
export const hullBellyDark = createShipMaterial({
  color: SHIP_COLORS.trim,
  roughness: 0.85,
  metalness: 0,
  envMapIntensity: 0.45,
});
export const hullBlackPrimary = createShipMaterial({
  color: SHIP_COLORS.trimDark,
  roughness: 0.6,
  metalness: 0.4,
  envMapIntensity: 0.6,
});

// accents
export const accentOrange = createShipMaterial({
  color: SHIP_COLORS.orange,
  roughness: 0.6,
  metalness: 0.4,
  emissive: SHIP_COLORS.orangeEmissive,
  emissiveIntensity: 0.6,
  envMapIntensity: 0.7,
});

// intakes
export const intakeBlack = createShipMaterial({
  color: SHIP_COLORS.intake,
  roughness: 0.85,
  metalness: 0,
  envMapIntensity: 0.35,
});

// metals
export const metalPrimary = createShipMaterial({
  color: SHIP_COLORS.metalBright,
  roughness: 0.15,
  metalness: 0.9,
  envMapIntensity: 1.5,
});
export const metalSecondary = createShipMaterial({
  color: SHIP_COLORS.metalDark,
  roughness: 0.15,
  metalness: 0.9,
  envMapIntensity: 1.35,
});
export const ductPrimary = createShipMaterial({
  color: SHIP_COLORS.duct,
  roughness: 0.15,
  metalness: 0.9,
  envMapIntensity: 1.2,
  side: THREE.DoubleSide,
});
export const ductSecondary = createShipMaterial({
  color: SHIP_COLORS.ductDark,
  roughness: 0.15,
  metalness: 0.9,
  envMapIntensity: 1.1,
  side: THREE.DoubleSide,
});

// glass
export const glassCanopyExterior = createShipMaterial({
  color: SHIP_COLORS.glass,
  roughness: 0.12,
  metalness: 0.9,
  envMapIntensity: 1.8,
});
export const glassCanopyInterior = createShipMaterial({
  color: SHIP_COLORS.glass,
  roughness: 0.1,
  metalness: 0.1,
  envMapIntensity: 0.9,
  transparent: true,
  opacity: 0.6,
  depthWrite: false,
  side: THREE.BackSide,
});
export const glassLens = createShipMaterial({
  color: SHIP_COLORS.glassLens,
  roughness: 0.1,
  metalness: 0.9,
  envMapIntensity: 1.7,
});
