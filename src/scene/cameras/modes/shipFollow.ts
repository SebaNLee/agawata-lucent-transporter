import * as THREE from "three";

import { createCamera } from "../camera.js";
import type { CameraMode } from "../types.js";

const OFFSET = new THREE.Vector3(0, 5, -10);
const LOOK_OFFSET = new THREE.Vector3(0, 2, 4);
const FOLLOW_SPEED = 3;

export function createShipFollowCamera(ship: THREE.Object3D): CameraMode {
  const camera = createCamera([0, 5, -10], 58, 0.1, 4000);
  const desired = new THREE.Vector3();
  const lookAt = new THREE.Vector3();
  let initialized = false;

  const update = (dt: number): void => {
    ship.updateWorldMatrix(true, false);

    desired.copy(OFFSET);
    ship.localToWorld(desired);
    lookAt.copy(LOOK_OFFSET);
    ship.localToWorld(lookAt);

    if (initialized) {
      camera.position.lerp(desired, 1 - Math.exp(-dt * FOLLOW_SPEED));
    } else {
      camera.position.copy(desired);
      initialized = true;
    }

    camera.lookAt(lookAt);
  };

  return {
    id: "chase",
    camera,
    enter: () => {
      initialized = false;
      update(0);
    },
    update,
  };
}
