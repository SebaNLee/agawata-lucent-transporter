import * as THREE from "three";

export const ENGINE_SCALE = 1.3;
export const ENGINE_TILT_DEG = 16;
export const ENGINE_AXIS_Y = 2.15;
export const ENGINE_AXIS_Z = 0.8;
export const ENGINE_RADIUS = 0.69 * ENGINE_SCALE;

export const WING_TILT_DEG = ENGINE_TILT_DEG;
export const WING_TILT_RAD = (WING_TILT_DEG * Math.PI) / 180;
export const WING_UNDER_Y = 2;

const PLATE_DEPTH = 0.16;
export const ROTOR_X = 3.5;
export const ROTOR_Z = -1;
export const ROTOR_MOUNT_Y = WING_UNDER_Y + PLATE_DEPTH / 2;

const AXIS_X = new THREE.Vector3(1, 0, 0);
const REF_Z = 0.35;

export function tiltPosition(): THREE.Vector3 {
  const n = new THREE.Vector3(0, Math.cos(WING_TILT_RAD), Math.sin(WING_TILT_RAD));
  const axisPoint = new THREE.Vector3(0, ENGINE_AXIS_Y, ENGINE_AXIS_Z);
  const planeOffset = axisPoint.dot(n) + ENGINE_RADIUS;
  const refLocal = new THREE.Vector3(0, WING_UNDER_Y, REF_Z);
  const refTarget = new THREE.Vector3(0, (planeOffset - REF_Z * n.z) / n.y, REF_Z);
  return refTarget.sub(refLocal.applyAxisAngle(AXIS_X, WING_TILT_RAD));
}
