import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

import { createCamera } from "../camera.js";
import type { CameraMode } from "../types.js";

export function createHangarOrbitCamera(domElement: HTMLElement): CameraMode {
  const camera = createCamera([0, 9, -17], 65);
  const controls = new OrbitControls(camera, domElement);
  controls.target.set(0, 4, 2);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = 8;
  controls.maxDistance = 60;
  controls.update();

  return { id: "hangar", camera, controls };
}
