import type * as THREE from "three";

import type { PartBuildContext, PartVariant } from "../../core/types.js";

export const WING_HARDPOINT_NODE = "wingHardpoints";

export type WingSurfaceBuilder<P> = (params: P, context: PartBuildContext) => THREE.Object3D;

export interface WingVariant<P> extends PartVariant<P> {
  readonly buildSurface: WingSurfaceBuilder<P>;
}
