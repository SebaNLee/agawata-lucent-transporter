import * as THREE from "three";
import type { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export interface FrameOptions {
  padding?: number;
  far?: number;
}

export function frameObject(
  camera: THREE.PerspectiveCamera,
  controls: OrbitControls,
  object: THREE.Object3D,
  { padding = 1.35, far = 200 }: FrameOptions = {},
): void {
  object.updateWorldMatrix(true, true);
  const box = new THREE.Box3().setFromObject(object);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const radius = Math.max(size.x, size.y, size.z) * 0.5 + 0.25;
  const distance = (radius * padding) / Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));

  camera.position.set(center.x + distance * 0.65, center.y + distance * 0.45, center.z + distance * 0.85);
  camera.near = Math.max(0.01, distance / 100);
  camera.far = far;
  camera.updateProjectionMatrix();

  controls.target.copy(center);
  controls.update();
}
