import * as THREE from "three";

import { HALF_D, HALF_W, WALL } from "../hangar/config.js";
import { buildExterior } from "../hangar/exterior/index.js";
import { buildHangar } from "../hangar/hangar.js";
import { PLATFORM } from "../hangar/platform.js";
import { createShipFollowCamera } from "../scene/cameras/modes/shipFollow.js";
import { createWalkCamera as createWalkCamera } from "../scene/cameras/modes/walk.js";
import { createHangarOrbitCamera } from "../scene/cameras/modes/hangarOrbit.js";
import { createPilotCamera } from "../scene/cameras/modes/pilot.js";
import { createShipOrbitCamera } from "../scene/cameras/modes/shipOrbit.js";
import { createCameraRig } from "../scene/cameras/rig.js";
import { CAMERA_MODE_INFO } from "../scene/cameras/types.js";
import { addSceneLights, createRenderer, createScene } from "../scene/setup.js";
import { buildAgawata } from "../ships/agawata/ship.js";
import { getTechnicalView } from "../ships/materials/technicalView.js";

function requireElement(id: string): HTMLElement {
  const element = document.getElementById(id);

  if (element === null) {
    throw new Error(`Missing HTML element${id}`);
  }

  return element;
}

const app = requireElement("app");
app.innerHTML = "";

const renderer = createRenderer(app);
renderer.shadowMap.autoUpdate = false;

const scene = createScene();
addSceneLights(scene);

scene.add(buildExterior());

const ship = buildAgawata();
scene.add(buildHangar(ship));
scene.updateMatrixWorld(true);

renderer.shadowMap.needsUpdate = true;

getTechnicalView(ship).restore(); // TODO debug
// getTechnicalView(ship).apply(); // TODO debug

const BOUND_PADDING = 0.25;
const walkBounds = {
  minX: -(HALF_W - WALL - BOUND_PADDING),
  maxX: HALF_W - WALL - BOUND_PADDING,
  minZ: -(HALF_D - WALL - BOUND_PADDING),
  maxZ: HALF_D - WALL - BOUND_PADDING,
};
const platformRadius = PLATFORM.baseRadius + BOUND_PADDING;

const cameraRig = createCameraRig(renderer, [
  createHangarOrbitCamera(renderer.domElement),
  createShipOrbitCamera(renderer.domElement, ship),
  createPilotCamera(ship),
  createShipFollowCamera(ship),
  // createCraneFollowCamera(),
  createWalkCamera(renderer.domElement, {
    bounds: walkBounds,
    blocked: (x, z) => Math.hypot(x, z) < platformRadius,
  }),
]);

const walkHint = requireElement("walk-hint");

function updateWalkHint(): void {
  const isWalkActive = cameraRig.active.id === "walk";
  walkHint.hidden = !(isWalkActive && document.pointerLockElement !== renderer.domElement);
}

cameraRig.onChange(updateWalkHint);
updateWalkHint();

const shortcuts = new Map(CAMERA_MODE_INFO.map(({ id, shortcut }) => [`Digit${shortcut}`, id]));
window.addEventListener("keydown", (event) => {
  if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) {
    return;
  }

  const target = event.target;
  if (target instanceof HTMLElement && target.matches("input, select, textarea, [contenteditable='true']")) {
    return;
  }

  const cameraId = shortcuts.get(event.code);
  if (cameraId === undefined) {
    return;
  }

  event.preventDefault();
  cameraRig.switchTo(cameraId);
});

renderer.domElement.addEventListener("click", () => {
  if (cameraRig.active.id === "walk") {
    cameraRig.active.lock?.();
  }
});
document.addEventListener("pointerlockchange", updateWalkHint);

window.addEventListener("resize", () => {
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(window.innerWidth, window.innerHeight);
  cameraRig.resize();
});

const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 1 / 60); // max 60FPS
  cameraRig.update(dt);
  renderer.render(scene, cameraRig.active.camera);
});
