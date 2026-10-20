import * as THREE from "three";
import { ConvexGeometry } from "three/examples/jsm/geometries/ConvexGeometry.js";

export function chamferGeometry(width: number, height: number, depth: number, chamfer = 0.3): THREE.BufferGeometry {
  const hx = width / 2;
  const hy = height / 2;
  const hz = depth / 2;
  const c = Math.min(chamfer, hx * 0.98, hy * 0.98, hz * 0.98);

  const points: THREE.Vector3[] = [];
  for (const sx of [1, -1]) {
    for (const sy of [1, -1]) {
      for (const sz of [1, -1]) {
        points.push(
          new THREE.Vector3(sx * (hx - c), sy * hy, sz * hz),
          new THREE.Vector3(sx * hx, sy * (hy - c), sz * hz),
          new THREE.Vector3(sx * hx, sy * hy, sz * (hz - c)),
        );
      }
    }
  }

  return new ConvexGeometry(points);
}
