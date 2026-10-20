import * as THREE from "three";

import { HANGAR_COLORS } from "../materials/palette.js";

export const RUNWAY = {
  startZ: 25,
  length: 200,
  height: 2.5,
  halfWidth: 7.5,
  pitch: 6.5,
  size: 1.7,
  dashHeight: 0.25,
  opacity: 0.7,
  color: HANGAR_COLORS.glowWarm,
};

function buildRunwayRow(
  geometry: THREE.PlaneGeometry,
  material: THREE.MeshBasicMaterial,
  x: number,
  name: string,
): THREE.InstancedMesh {
  const count = Math.round(RUNWAY.length / RUNWAY.pitch);
  const row = new THREE.InstancedMesh(geometry, material, count);
  row.name = name;

  const matrix = new THREE.Matrix4();
  for (let i = 0; i < count; i++) {
    matrix.makeTranslation(x, RUNWAY.height, RUNWAY.startZ + i * RUNWAY.pitch);
    row.setMatrixAt(i, matrix);
  }
  row.instanceMatrix.needsUpdate = true;

  return row;
}

export function buildRunway(): THREE.Group {
  const group = new THREE.Group();
  group.name = "runway";

  const geometry = new THREE.PlaneGeometry(RUNWAY.size, RUNWAY.dashHeight);
  const material = new THREE.MeshBasicMaterial({
    color: RUNWAY.color,
    transparent: true,
    opacity: RUNWAY.opacity,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
    side: THREE.DoubleSide,
  });

  group.add(
    buildRunwayRow(geometry, material, -RUNWAY.halfWidth, "runway-left"),
    buildRunwayRow(geometry, material, RUNWAY.halfWidth, "runway-right"),
  );

  return group;
}
