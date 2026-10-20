import * as THREE from "three";

export function pointsAtZ(points: ReadonlyArray<ReadonlyArray<number>>, z: number): THREE.Vector3[] {
  return points.map(([x, y]) => new THREE.Vector3(x, y, z));
}

export function pointsAtX(points: ReadonlyArray<ReadonlyArray<number>>, x: number): THREE.Vector3[] {
  return points.map(([z, y]) => new THREE.Vector3(x, y, z));
}
