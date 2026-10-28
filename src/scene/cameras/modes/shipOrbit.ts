import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

import { createCamera } from "../camera.js";
import type { CameraMode } from "../types.js";

export function createShipOrbitCamera(domElement: HTMLElement): CameraMode {
  const camera = createCamera([9, 8, 11], 50, 0.05);
  const controls = new OrbitControls(camera, domElement);
  controls.target.set(0, 1.84, -0.45);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = 3;
  controls.maxDistance = 16;
  controls.minPolarAngle = 0.2;
  controls.maxPolarAngle = Math.PI * 0.47;
  controls.update();

  return { id: "ship", camera, controls };
}
