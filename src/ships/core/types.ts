import type * as THREE from "three";

export type Side = 1 | -1;

export interface WeaponHardpoint {
  /** Nodo del ala que hereda la transformación; si se omite, cuelga del ala. */
  readonly node?: string;
  readonly position: readonly [number, number, number];
  readonly rotation?: readonly [number, number, number];
}

export interface PartBuildContext {
  side: Side;
}

export type WeaponMountPoints<P> = ReadonlyArray<WeaponHardpoint> | ((params: P) => ReadonlyArray<WeaponHardpoint>);

// Strategy pattern, for ship parts
export interface PartVariant<P> {
  build: (params: P, context: PartBuildContext) => THREE.Object3D;
  /** Puntos base donde la pieza admite armamento. */
  readonly weaponMountPoints?: WeaponMountPoints<P>;
}
