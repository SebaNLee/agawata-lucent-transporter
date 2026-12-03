import * as THREE from "three";

import type { MountFrame } from "../core/types.js";

export function linearPart(matrix: THREE.Matrix4): THREE.Matrix4 {
  return matrix.clone().setPosition(0, 0, 0);
}

export function frameFromMatrix(matrix: THREE.Matrix4): THREE.Group {
  const frame = new THREE.Group();
  frame.matrixAutoUpdate = false;
  frame.matrix.copy(matrix);
  return frame;
}

/**
 * world = slot + fit * (p - origin)
 */
export function mountGeometry(geometry: THREE.Object3D, mount: MountFrame): THREE.Group {
  const root = new THREE.Group();

  const fit = frameFromMatrix(mount.fit);

  const rebase = new THREE.Group();
  rebase.position.copy(mount.origin).multiplyScalar(-1);
  rebase.add(geometry);

  fit.add(rebase);
  root.add(fit);
  return root;
}
