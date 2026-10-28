import type * as THREE from "three";

import type { PartBuildContext, PartVariant } from "../../core/types.js";

/** Nodo del ensamblador donde las variantes declaran sus hardpoints. */
export const WING_HARDPOINT_NODE = "wingHardpoints";

/** Construye la superficie canónica del ala en el frame local del `tilt`. */
export type WingSurfaceBuilder<P> = (params: P, context: PartBuildContext) => THREE.Object3D;

/**
 * Variante de ala: la superficie se construye en un frame canónico y el
 * ensamblador compartido se encarga del tilt, el espejo y la escala.
 */
export interface WingVariant<P> extends PartVariant<P> {
  readonly buildSurface: WingSurfaceBuilder<P>;
}
