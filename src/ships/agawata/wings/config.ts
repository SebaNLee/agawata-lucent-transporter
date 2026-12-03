import * as THREE from "three";

import { SHIP_TILT_ANGLE_DEG } from "../../core/params.js";
import { WING_BASE_WIDTH } from "../../core/params.js";

export const WING_TILT_DEG = SHIP_TILT_ANGLE_DEG;
export const WING_TILT_RAD = (WING_TILT_DEG * Math.PI) / 180;
export const WING_BASE_Y = 2;
export const WING_REFERENCE_Z = 0.35;

const ROTOR_PLATE_DEPTH = 0.16;
export const ROTOR_X = 3.5;
export const ROTOR_Z = -1;
export const ROTOR_MOUNT_Y = WING_BASE_Y + ROTOR_PLATE_DEPTH / 2;

export const WING_ROOT_X = 2.1;
export const WING_ASSEMBLY_SCALE = 1.05;
export const WING_SCALE_ANCHOR_X = WING_ROOT_X;
export const WING_SCALE_ANCHOR_Z = -1;

export function wingWidthFactor(width: number | undefined = WING_BASE_WIDTH): number {
  return THREE.MathUtils.clamp(width / WING_BASE_WIDTH, 0.65, 1.45);
}

export function scaleWingX(x: number, factor: number): number {
  return WING_ROOT_X + (x - WING_ROOT_X) * factor;
}
