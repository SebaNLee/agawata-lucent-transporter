import * as THREE from "three";

import { makeSurface } from "../materials/palette.js";
import { HANGAR_COLORS } from "./colors.js";

export const RUNWAY = {
  startZ: 23,
  length: 220,
  height: 2.5,
  halfWidth: 7.5,
  pitch: 6.5,
  size: 1.7,
  dashHeight: 0.24,
  opacity: 0.85,
  color: HANGAR_COLORS.glowWarm,
} as const;

function buildRow(
  geometry: THREE.PlaneGeometry,
  material: THREE.MeshStandardMaterial,
  x: number,
  name: string,
): THREE.InstancedMesh {
  const count = Math.floor(RUNWAY.length / RUNWAY.pitch) + 1;
  const row = new THREE.InstancedMesh(geometry, material, count);
  row.name = name;

  const matrix = new THREE.Matrix4();
  for (let i = 0; i < count; i++) {
    matrix.makeTranslation(x, RUNWAY.height, RUNWAY.startZ + i * RUNWAY.pitch);
    row.setMatrixAt(i, matrix);
  }
  row.instanceMatrix.needsUpdate = true;
  row.computeBoundingSphere();

  return row;
}

export function buildRunway(): THREE.Group {
  const group = new THREE.Group();
  group.name = "runway";

  const geometry = new THREE.PlaneGeometry(RUNWAY.size, RUNWAY.dashHeight);
  const material = makeSurface({
    color: RUNWAY.color,
    finish: "matte",
    emissive: HANGAR_COLORS.glowWarmEmissive,
    emissiveIntensity: 2,
    transparent: true,
    opacity: RUNWAY.opacity,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
    side: THREE.DoubleSide,
  });

  group.add(
    buildRow(geometry, material, -RUNWAY.halfWidth, "runway-left"),
    buildRow(geometry, material, RUNWAY.halfWidth, "runway-right"),
  );

  return group;
}
