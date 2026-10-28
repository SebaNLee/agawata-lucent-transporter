import * as THREE from "three";

import { HALF_D, HALF_W, HEIGHT } from "../../../hangar/config.js";
import type { CraneRig } from "../../../crane/crane.js";
import { createCamera } from "../camera.js";
import type { CameraMode } from "../types.js";

const OFFSET = new THREE.Vector3(6, 4.5, 8.5);
const LOOK_DOWN = new THREE.Vector3(0, -0.8, 0);
const FOLLOW_SPEED = 4.5;
const MARGIN = 1.5;

export function createCraneFollowCamera(crane: CraneRig): CameraMode {
  const camera = createCamera([6, 8, 8], 55, 0.1, 4000);
  const hook = new THREE.Vector3();
  const target = new THREE.Vector3();
  const desired = new THREE.Vector3();
  let initialized = false;

  const update = (dt: number): void => {
    crane.hook.getWorldPosition(hook);
    target.copy(hook).add(LOOK_DOWN);

    desired.copy(hook).add(OFFSET);
    desired.x = THREE.MathUtils.clamp(desired.x, -HALF_W + MARGIN, HALF_W - MARGIN);
    desired.y = THREE.MathUtils.clamp(desired.y, 1.8, HEIGHT - MARGIN);
    desired.z = THREE.MathUtils.clamp(desired.z, -HALF_D + MARGIN, HALF_D - MARGIN);

    if (initialized) {
      camera.position.lerp(desired, 1 - Math.exp(-dt * FOLLOW_SPEED));
    } else {
      camera.position.copy(desired);
      initialized = true;
    }

    camera.lookAt(target);
  };

  return {
    id: "crane",
    camera,
    enter: () => {
      initialized = false;
    },
    update,
  };
}
