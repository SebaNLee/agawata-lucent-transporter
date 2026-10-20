import * as THREE from "three";

import { createCamera } from "../camera.js";
import type { CameraMode } from "../types.js";

export function createPilotCamera(ship: THREE.Object3D): CameraMode {
  const mount = ship.getObjectByName("pilotCameraMount");
  if (mount === undefined) {
    throw new Error("createPilotCamera error");
  }

  const camera = createCamera([0, 0, 0], 72, 0.05, 4000);
  camera.rotation.x = -0.06;
  mount.add(camera);

  return { id: "pilot", camera };
}
