import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

import { createCamera } from "../camera.js";
import { frameObject } from "../frame.js";
import type { CameraMode } from "../types.js";

export function createShipOrbitCamera(domElement: HTMLElement, ship: THREE.Object3D): CameraMode {
  const camera = createCamera([8, 5, -8], 50, 0.05, 4000);
  const controls = new OrbitControls(camera, domElement);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = 3;
  controls.maxDistance = 16;
  controls.minPolarAngle = 0.2;
  controls.maxPolarAngle = Math.PI * 0.47;

  frameObject(camera, controls, ship, { padding: 1.45, far: 4000 });

  return { id: "ship", camera, controls };
}
