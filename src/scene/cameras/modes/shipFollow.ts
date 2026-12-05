import * as THREE from "three";

import { createCamera } from "../camera.js";
import type { CameraMode } from "../types.js";

const BASE_OFFSET = new THREE.Vector3(0, 5, -10);
const BASE_LOOK_OFFSET = new THREE.Vector3(0, 2, 4);
const BASE_FOV = 58;
const MAX_FOV = 72;
const SPEED_REFERENCE = 90;
const BASE_FOLLOW_SPEED = 6;
const MAX_FOLLOW_SPEED = 12;

export interface ShipFollowOptions {
  readonly getSpeed?: () => number;
}

export interface ShipFollowCamera extends CameraMode {
  snap(): void;
}

export function createShipFollowCamera(ship: THREE.Object3D, options: ShipFollowOptions = {}): ShipFollowCamera {
  const camera = createCamera([0, 5, -10], BASE_FOV, 0.1, 4000);
  const offset = new THREE.Vector3();
  const lookOffset = new THREE.Vector3();
  const desired = new THREE.Vector3();
  const lookAt = new THREE.Vector3();
  const shipPosition = new THREE.Vector3();
  const cameraUp = new THREE.Vector3();
  const worldQuaternion = new THREE.Quaternion();
  let initialized = false;
  let fov = BASE_FOV;

  const update = (dt: number): void => {
    ship.updateWorldMatrix(true, false);
    ship.getWorldPosition(shipPosition);
    ship.getWorldQuaternion(worldQuaternion);

    const speed = options.getSpeed?.() ?? 0;
    const normalized = THREE.MathUtils.clamp(speed / SPEED_REFERENCE, 0, 1);

    offset.copy(BASE_OFFSET);
    offset.y += normalized * 1.2;
    offset.z -= normalized * 4;

    lookOffset.copy(BASE_LOOK_OFFSET);
    lookOffset.z += normalized * 8;

    desired.copy(offset).applyQuaternion(worldQuaternion).add(shipPosition);
    lookAt.copy(lookOffset).applyQuaternion(worldQuaternion).add(shipPosition);

    if (initialized) {
      const followSpeed = BASE_FOLLOW_SPEED + normalized * (MAX_FOLLOW_SPEED - BASE_FOLLOW_SPEED);
      camera.position.lerp(desired, 1 - Math.exp(-dt * followSpeed));
    } else {
      camera.position.copy(desired);
      initialized = true;
    }

    cameraUp.set(0, 1, 0).applyQuaternion(worldQuaternion).normalize();
    camera.up.copy(cameraUp);
    camera.lookAt(lookAt);

    const targetFov = BASE_FOV + normalized * (MAX_FOV - BASE_FOV);

    if (Math.abs(targetFov - fov) > 1e-3) {
      fov = THREE.MathUtils.lerp(fov, targetFov, 1 - Math.exp(-dt * 4));
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
  };

  const snap = (): void => {
    initialized = false;
    fov = BASE_FOV;
    camera.fov = BASE_FOV;
    camera.updateProjectionMatrix();
    update(0);
  };

  return {
    id: "chase",
    camera,
    enter: () => {
      initialized = false;
      update(0);
    },
    update,
    snap,
  };
}
