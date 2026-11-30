import * as THREE from "three";

export interface LocalizedPart {
  readonly object: THREE.Group;
  readonly anchor: THREE.Vector3;
}

export function localizePart(source: THREE.Object3D): LocalizedPart {
  source.updateWorldMatrix(true, true);

  const anchor = new THREE.Box3().setFromObject(source).getCenter(new THREE.Vector3());

  const pivot = new THREE.Group();
  pivot.name = source.name;

  source.position.sub(anchor);
  pivot.add(source);
  pivot.updateMatrixWorld(true);

  return { object: pivot, anchor };
}
