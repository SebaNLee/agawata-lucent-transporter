import * as THREE from "three";

export const ENGINE_SCALE = 1.3;
export const ENGINE_TILT_ANGLE_DEG = 16;
export const ENGINE_MOUNT_Y = 2.15;
export const ENGINE_MOUNT_Z = 0.8;
export const ENGINE_TURBINE_RADIUS = 0.69 * ENGINE_SCALE;

export const WING_TILT_DEG = ENGINE_TILT_ANGLE_DEG;
export const WING_TILT_RAD = (WING_TILT_DEG * Math.PI) / 180;
export const WING_BASE_Y = 2;

const ROTOR_PLATE_DEPTH = 0.16;
export const ROTOR_X = 3.5;
export const ROTOR_Z = -1;
export const ROTOR_MOUNT_Y = WING_BASE_Y + ROTOR_PLATE_DEPTH / 2;

const TILT_AXIS = new THREE.Vector3(1, 0, 0);
const WING_REFERENCE_Z = 0.35;

// hardcode consequence, an impromptu group for wing/rotor position
export function tiltPosition(): THREE.Vector3 {
  const tiltNormal = new THREE.Vector3(0, Math.cos(WING_TILT_RAD), Math.sin(WING_TILT_RAD));
  const engineAxisPoint = new THREE.Vector3(0, ENGINE_MOUNT_Y, ENGINE_MOUNT_Z);
  const motorToPlaneDistance = engineAxisPoint.dot(tiltNormal) + ENGINE_TURBINE_RADIUS;
  const wingReferenceLocal = new THREE.Vector3(0, WING_BASE_Y, WING_REFERENCE_Z);
  const wingReferenceTarget = new THREE.Vector3(
    0,
    (motorToPlaneDistance - WING_REFERENCE_Z * tiltNormal.z) / tiltNormal.y,
    WING_REFERENCE_Z,
  );
  return wingReferenceTarget.sub(wingReferenceLocal.applyAxisAngle(TILT_AXIS, WING_TILT_RAD));
}
