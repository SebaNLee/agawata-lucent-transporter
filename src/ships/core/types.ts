import type * as THREE from "three";

export type Side = 1 | -1;

export interface PartBuildContext {
  side: Side;
}

// Strategy pattern, for ship parts
export interface PartVariant<P> {
  build: (params: P, context: PartBuildContext) => THREE.Object3D;
}
