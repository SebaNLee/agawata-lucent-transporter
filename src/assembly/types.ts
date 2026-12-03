import type * as THREE from "three";

export interface AssemblyPart {
  readonly id: string;
  readonly object: THREE.Object3D;
  readonly pickPoint: THREE.Vector3;
  readonly mount: THREE.Object3D;
}
