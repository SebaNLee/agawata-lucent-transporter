import * as THREE from "three";

export interface ShadowFlags {
  cast?: boolean;
  receive?: boolean;
}

export function markShadows(root: THREE.Object3D, { cast = true, receive = true }: ShadowFlags = {}): number {
  let marked = 0;

  root.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;

    const material = object.material as THREE.Material | THREE.Material[];
    const transparent = Array.isArray(material) ? material.some((m) => m.transparent) : material.transparent;

    object.castShadow = cast && !transparent;
    object.receiveShadow = receive;
    marked += 1;
  });

  return marked;
}
