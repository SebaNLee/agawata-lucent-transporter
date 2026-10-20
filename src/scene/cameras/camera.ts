import * as THREE from "three";

export function createCamera(
  position: readonly [number, number, number],
  fov = 60,
  near = 0.1,
  far = 4000,
): THREE.PerspectiveCamera {
  const camera = new THREE.PerspectiveCamera(fov, window.innerWidth / window.innerHeight, near, far);
  camera.position.set(...position);

  return camera;
}
