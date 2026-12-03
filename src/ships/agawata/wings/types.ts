import type * as THREE from "three";

import type { PartVariant, WeaponMountPoints } from "../../core/types.js";

export const WING_HARDPOINT_NODE = "wingHardpoints";

export type WingSurfaceBuilder<P> = (params: P) => THREE.Object3D;

export interface WingVariant<P> extends PartVariant<P> {
  readonly weaponMountPoints: WeaponMountPoints<P>;
}
