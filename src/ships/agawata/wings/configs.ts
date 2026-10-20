import * as THREE from "three";

import { ENGINE_AXIS_Y, ENGINE_AXIS_Z, ENGINE_RADIUS, ENGINE_TILT_DEG } from "../engines/engineAlpha.js";

export const WING_TILT_DEG = ENGINE_TILT_DEG;
export const WING_TILT_RAD = (WING_TILT_DEG * Math.PI) / 180;
export const WING_UNDER_Y = 2;

const PLATE_DEPTH = 0.16;
export const ROTOR_X = 3.5;
export const ROTOR_Z = -1;
export const ROTOR_MOUNT_Y = WING_UNDER_Y + PLATE_DEPTH / 2;

const AXIS_X = new THREE.Vector3(1, 0, 0);
const REF_Z = 0.35;

export function engineAlphaTiltPosition(): THREE.Vector3 {
  const n = new THREE.Vector3(0, Math.cos(WING_TILT_RAD), Math.sin(WING_TILT_RAD));
  const axisPoint = new THREE.Vector3(0, ENGINE_AXIS_Y, ENGINE_AXIS_Z);
  const planeOffset = axisPoint.dot(n) + ENGINE_RADIUS;
  const refLocal = new THREE.Vector3(0, WING_UNDER_Y, REF_Z);
  const refTarget = new THREE.Vector3(0, (planeOffset - REF_Z * n.z) / n.y, REF_Z);
  return refTarget.sub(refLocal.applyAxisAngle(AXIS_X, WING_TILT_RAD));
}

export function wingRotorMount(): { y: number; z: number } {
  const p = new THREE.Vector3(ROTOR_X, ROTOR_MOUNT_Y, ROTOR_Z)
    .applyAxisAngle(AXIS_X, WING_TILT_RAD)
    .add(engineAlphaTiltPosition());
  return { y: p.y, z: p.z };
}
