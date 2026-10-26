import * as THREE from "three";

import { hullGreyPrimary, intakeBlack, metalPrimary, metalSecondary } from "../../materials/surfaces.js";

const SEGMENTS = 16;

const BARREL_RADIUS_MUZZLE = 0.03;
const BARREL_RADIUS_BREECH = 0.048;
const BARREL_LENGTH = 1.4;
const BARREL_MUZZLE_Z = 0.6;
const BARREL_CENTER_Z = BARREL_MUZZLE_Z - BARREL_LENGTH / 2;

const COLLAR_RADIUS = 0.07;
const COLLAR_LENGTH = 0.2;

const MUZZLE_RING_RADIUS = 0.05;
const MUZZLE_RING_LENGTH = 0.06;

const BORE_RADIUS = 0.028;
const BORE_LENGTH = 0.008;

interface ZCylinderOptions {
  readonly radiusTop: number;
  readonly radiusBottom: number;
  readonly length: number;
  readonly material: THREE.Material;
  readonly z: number;
  readonly name: string;
}

function cylinderZ({ radiusTop, radiusBottom, length, material, z, name }: ZCylinderOptions): THREE.Mesh {
  const geometry = new THREE.CylinderGeometry(radiusTop, radiusBottom, length, SEGMENTS);
  geometry.rotateX(Math.PI / 2);

  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = name;
  mesh.position.z = z;
  return mesh;
}

export function buildWeaponAlphaCannon(): THREE.Group {
  const g = new THREE.Group();
  g.name = "weaponAlphaCannon";

  g.add(
    cylinderZ({
      radiusTop: BARREL_RADIUS_MUZZLE,
      radiusBottom: BARREL_RADIUS_BREECH,
      length: BARREL_LENGTH,
      material: metalSecondary,
      z: BARREL_CENTER_Z,
      name: "barrel",
    }),
    cylinderZ({
      radiusTop: COLLAR_RADIUS,
      radiusBottom: COLLAR_RADIUS,
      length: COLLAR_LENGTH,
      material: hullGreyPrimary,
      z: 0,
      name: "collar",
    }),
    cylinderZ({
      radiusTop: MUZZLE_RING_RADIUS,
      radiusBottom: MUZZLE_RING_RADIUS,
      length: MUZZLE_RING_LENGTH,
      material: metalPrimary,
      z: BARREL_MUZZLE_Z - MUZZLE_RING_LENGTH / 2,
      name: "muzzleRing",
    }),
    cylinderZ({
      radiusTop: BORE_RADIUS,
      radiusBottom: BORE_RADIUS,
      length: BORE_LENGTH,
      material: intakeBlack,
      z: BARREL_MUZZLE_Z,
      name: "bore",
    }),
  );

  return g;
}
