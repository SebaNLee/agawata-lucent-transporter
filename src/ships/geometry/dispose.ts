import * as THREE from "three";

export function disposeObject(root: THREE.Object3D): void {
  const geometries = new Set<THREE.BufferGeometry>();

  root.traverse((object) => {
    if (object instanceof THREE.Mesh) {
      geometries.add(object.geometry);
    }
  });

  for (const geometry of geometries) {
    geometry.dispose();
  }
}
