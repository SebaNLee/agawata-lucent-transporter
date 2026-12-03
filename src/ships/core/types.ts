import type * as THREE from "three";

export type Side = 1 | -1;

export interface WeaponHardpoint {
  readonly node?: string;
  readonly position: readonly [number, number, number];
  readonly rotation?: readonly [number, number, number];
}

export type WeaponMountPoints<P> = ReadonlyArray<WeaponHardpoint> | ((params: P) => ReadonlyArray<WeaponHardpoint>);

// Strategy pattern, for ship parts
export interface PartVariant<P> {
  build: (params: P) => THREE.Object3D;
  readonly pickPoint?: readonly [number, number, number];
}

export interface MountFrame {
  readonly slot: THREE.Vector3;
  readonly fit: THREE.Matrix4;
  readonly origin: THREE.Vector3;
}
