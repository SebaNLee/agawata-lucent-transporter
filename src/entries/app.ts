import * as THREE from "three";

import { createAssemblyDirector } from "../assembly/director.js";
import { createSpawnPad, isOnSpawnPad, placeOnPad } from "../assembly/spawnPad.js";
import { buildCrane } from "../crane/crane.js";
import { createCollisionDetector, type CollisionTarget } from "../flight/collisions.js";
import { createFlightController } from "../flight/controls.js";
import { createLaunchSequence } from "../flight/launch.js";
import { HALF_D, HALF_W, WALL } from "../hangar/config.js";
import { captureHangarEnvironment } from "../hangar/environment.js";
import { buildExterior } from "../hangar/exterior/index.js";
import { buildHangar } from "../hangar/hangar.js";
import { PLATFORM, PLATFORM_TOP } from "../hangar/platform.js";
import { createCraneFollowCamera } from "../scene/cameras/modes/craneFollow.js";
import { createShipFollowCamera } from "../scene/cameras/modes/shipFollow.js";
import { createWalkCamera as createWalkCamera } from "../scene/cameras/modes/walk.js";
import { createHangarOrbitCamera } from "../scene/cameras/modes/hangarOrbit.js";
import { createPilotCamera } from "../scene/cameras/modes/pilot.js";
import { createShipOrbitCamera } from "../scene/cameras/modes/shipOrbit.js";
import { createCameraRig } from "../scene/cameras/rig.js";
import { CAMERA_MODE_INFO } from "../scene/cameras/types.js";
import { addSceneLights, createRenderer, createScene } from "../scene/setup.js";
import { markShadows } from "../scene/shadows.js";
import { createDashboardAnimator } from "../ships/agawata/fuselage/dashboard/index.js";
import { createLandingGearAnimator } from "../ships/agawata/fuselage/landingGear.js";
import {
  AGAWATA_VARIANTS,
  buildAgawataDetached,
  seatAgawata,
  type AgawataBuildOptions,
} from "../ships/agawata/ship.js";
import { createShipConfigStore } from "../ships/config.js";
import type { EngineParams, WeaponParams, WingParams } from "../ships/core/params.js";
import * as shipSurfaces from "../ships/materials/surfaces.js";
import { addFrameCorners } from "../ui/dom.js";
import { createShipPanel, type CameraOption, type ShipPanelState } from "../ui/shipPanel.js";
import "../ui/styles.css";

type AppPhase = "assembly" | "construction" | "flight";
type FlightPhase = "ready" | "launching" | "flying" | "crashed";

let appPhase: AppPhase = "assembly";
let flightPhase: FlightPhase = "ready";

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

const scene = createScene();
addSceneLights(scene);

const exterior = buildExterior();
scene.add(exterior.root);

const assembly = buildAgawataDetached();
const ship = assembly.root;
seatAgawata(ship, PLATFORM_TOP);
const landingGear = createLandingGearAnimator(ship);

const restPosition = ship.position.clone();
const restQuaternion = ship.quaternion.clone();
const shipWorldPosition = new THREE.Vector3();
let shipRadius = 5;
let crashTarget: CollisionTarget | null = null;

const flight = createFlightController({
  ship,
  domElement: renderer.domElement,
  onLockChange: () => syncFlightHint(),
});

const launch = createLaunchSequence({
  ship,
  gear: landingGear,
  restPosition,
  restQuaternion,
  onPhaseChange: () => syncFlightHint(),
  onComplete: (handoff) => beginFlying(handoff.speed),
});

const crane = buildCrane();
const partsGroup = new THREE.Group();
partsGroup.name = "agawata-parts";
const spawnPad = createSpawnPad();

for (const part of assembly.parts) {
  partsGroup.add(part.object);
  placeOnPad(part.object);
}

const hangar = buildHangar(ship);
hangar.root.add(crane.root, partsGroup, spawnPad.root);
scene.add(hangar.root);
scene.updateMatrixWorld(true);

const floor = hangar.root.getObjectByName("hangarFloor");
if (floor === undefined) {
  throw new Error("Missing hangarFloor");
}

const environment = captureHangarEnvironment(renderer, scene, {
  position: new THREE.Vector3(0, 1, 0),
  hide: [ship, crane.root, partsGroup, spawnPad.root, floor],
  excludeNames: ["sun", "sunCore", "sunGlow", "hangar-lights"],
  resolution: 256,
});

scene.environment = environment;
scene.environmentIntensity = 0.25;

for (const material of Object.values(shipSurfaces)) {
  if (material instanceof THREE.MeshStandardMaterial) {
    material.envMap = environment;
    material.needsUpdate = true;
  }
}

if (!(floor instanceof THREE.Mesh) || !(floor.material instanceof THREE.MeshStandardMaterial)) {
  throw new Error("Invalid hangarFloor material");
}

floor.material.envMap = environment;
floor.material.envMapIntensity = 0.25;
floor.material.needsUpdate = true;

const ceiling = hangar.root.getObjectByName("hangarCeiling");
if (ceiling instanceof THREE.Mesh && ceiling.material instanceof THREE.MeshStandardMaterial) {
  ceiling.material.envMap = environment;
  ceiling.material.envMapIntensity = 0.25;
  ceiling.material.needsUpdate = true;
}

const planetNode = exterior.root.getObjectByName("planet");
const sunCoreNode = exterior.root.getObjectByName("sunCore");
const hangarShellNode = hangar.root.getObjectByName("shell");

if (planetNode === undefined || sunCoreNode === undefined || hangarShellNode === undefined) {
  throw new Error("Missing collision target");
}

const collisions = createCollisionDetector({
  planet: planetNode,
  sunCore: sunCoreNode,
  hangarShell: hangarShellNode,
});

const dashboard = createDashboardAnimator(ship, {
  hangar: hangar.root,
  planet: exterior.root.getObjectByName("planet"),
  sun: exterior.root.getObjectByName("sun"),
});

markShadows(crane.root);
markShadows(partsGroup);
markShadows(spawnPad.root, { cast: false });

const BOUND_PADDING = 0.25;
const walkBounds = {
  minX: -(HALF_W - WALL - BOUND_PADDING),
  maxX: HALF_W - WALL - BOUND_PADDING,
  minZ: -(HALF_D - WALL - BOUND_PADDING),
  maxZ: HALF_D - WALL - BOUND_PADDING,
};
const platformRadius = PLATFORM.baseRadius + BOUND_PADDING;

const shipOrbit = createShipOrbitCamera(renderer.domElement);
const craneCamera = createCraneFollowCamera(crane);
const shipFollowCamera = createShipFollowCamera(ship, {
  getSpeed: () => {
    if (flightPhase === "launching") {
      return launch.speed;
    }

    return flightPhase === "flying" ? flight.speed : 0;
  },
});
const assemblyStatus = requireElement("assembly-status");
addFrameCorners(requireElement("assembly-hud"));
let lastStatus = "";

function refreshAssemblyHud(): void {
  const sequence = director.sequence;
  const label = sequence.state === "running" ? "RUNNING" : sequence.state === "paused" ? "PAUSED" : "COMPLETE";
  const text = `${label} · ${sequence.mounted}/${sequence.total} parts`;

  if (text !== lastStatus) {
    assemblyStatus.textContent = text;
    lastStatus = text;
  }
}

const cameraRig = createCameraRig(renderer, [
  createHangarOrbitCamera(renderer.domElement),
  shipOrbit,
  craneCamera,
  createPilotCamera(ship),
  shipFollowCamera,
  createWalkCamera(renderer.domElement, {
    bounds: walkBounds,
    blocked: (x, z) => Math.hypot(x, z) < platformRadius || isOnSpawnPad(x, z, 0.35),
  }),
]);

const cameraOptions: readonly CameraOption[] = CAMERA_MODE_INFO.map(({ id, label, shortcut }) => ({
  id,
  label,
  shortcut,
  enabled: true,
}));

const configStore = createShipConfigStore(AGAWATA_VARIANTS);
let previewFrame: number | undefined;
let pendingPreview: AgawataBuildOptions | undefined;

function cancelPreview(): void {
  if (previewFrame !== undefined) {
    cancelAnimationFrame(previewFrame);
    previewFrame = undefined;
  }
  pendingPreview = undefined;
}

function schedulePreview(options: AgawataBuildOptions): void {
  pendingPreview = options;

  if (previewFrame !== undefined) {
    return;
  }

  previewFrame = requestAnimationFrame(() => {
    previewFrame = undefined;
    const next = pendingPreview;
    pendingPreview = undefined;

    if (next !== undefined && appPhase === "assembly") {
      director.preview(next);
    }
  });
}

const director = createAssemblyDirector({
  crane,
  ship,
  partsGroup,
  pad: spawnPad,
  initial: assembly,
  onStateChange: (state) => {
    if (state === "running" && appPhase === "assembly") {
      appPhase = "construction";
    }

    refreshPhaseHud();
    syncPanel();

    if (state === "complete" && appPhase === "construction") {
      enterFlightReady();
    }
  },
  onPartMounted: () => {
    refreshAssemblyHud();
  },
});

const uiPanel = requireElement("ui");
const panel = createShipPanel(uiPanel, {
  onVariantChange: (family, variantId) => configStore.setVariant(family, variantId),
  onParamChange: (family, key, value) => configStore.setParam(family, key, value),
  onGenerate: () => {
    cancelPreview();

    const config = configStore.get();
    appPhase = "construction";
    director.generate({
      wing: config.wing,
      engine: config.engine,
      weapon: config.weapon,
      wingParams: configStore.getParams("wing") as WingParams,
      engineParams: configStore.getParams("engine") as EngineParams,
      weaponParams: configStore.getParams("weapon") as WeaponParams,
    });
    configStore.markApplied();
    refreshPhaseHud();
    renderer.compile(scene, cameraRig.active.camera);
  },
  onPauseToggle: () => {
    if (director.sequence.state === "running") {
      director.pause();
    } else if (director.sequence.state === "paused") {
      director.resume();
    }
  },
  onComplete: () => director.complete(),
  onLaunch: () => enterFlightReady(),
  onRestart: () => {
    appPhase = "construction";
    director.restart();
    refreshPhaseHud();
  },
  onCameraChange: (id) => {
    cameraRig.switchTo(id);
  },
  onToggleInteriorLights: () => {
    hangar.lighting.toggle();
    syncPanel();
  },
});

function buildPanelState(): ShipPanelState {
  const config = configStore.get();

  return {
    status: director.sequence.state,
    camera: cameraRig.active.id,
    cameras: cameraOptions,
    dirty: configStore.isDirty(),
    interiorLights: hangar.lighting.enabled,
    config: { wing: config.wing, engine: config.engine, weapon: config.weapon },
    params: {
      wing: configStore.getParams("wing"),
      engine: configStore.getParams("engine"),
      weapon: configStore.getParams("weapon"),
    },
  };
}

function syncPanel(): void {
  panel.update(buildPanelState());
}

function buildConfigOptions() {
  const config = configStore.get();
  return {
    wing: config.wing,
    engine: config.engine,
    weapon: config.weapon,
    wingParams: configStore.getParams("wing") as WingParams,
    engineParams: configStore.getParams("engine") as EngineParams,
    weaponParams: configStore.getParams("weapon") as WeaponParams,
  };
}

configStore.subscribe(() => {
  syncPanel();

  if (appPhase !== "assembly") {
    return;
  }

  schedulePreview(buildConfigOptions());
});

const assemblyHud = requireElement("assembly-hud");
const assemblyHudTitle = assemblyHud.querySelector("strong");
const assemblySubtitle = requireElement("assembly-subtitle");
const assemblyControls = requireElement("assembly-controls");

let chromeHidden = false;

function toggleHUDVisibility(): void {
  const visible = !chromeHidden && appPhase !== "flight";
  uiPanel.hidden = !visible;
  assemblyHud.hidden = !visible;
}

function refreshPhaseHud(): void {
  const isAssembly = appPhase === "assembly";

  if (assemblyHudTitle !== null) {
    assemblyHudTitle.textContent = appPhase.toUpperCase();
  }

  assemblySubtitle.hidden = !isAssembly;
  assemblyStatus.hidden = isAssembly;
  assemblyControls.hidden = isAssembly;
  refreshAssemblyHud();
}

director.complete();
refreshPhaseHud();
toggleHUDVisibility();
syncPanel();
renderer.compile(scene, cameraRig.active.camera);

const walkHint = requireElement("walk-hint");
const walkCard = walkHint.querySelector<HTMLElement>(".card");

if (walkCard !== null) {
  addFrameCorners(walkCard);
}

const flightHint = requireElement("flight-hint");
const flightCard = flightHint.querySelector<HTMLElement>(".card");
if (flightCard !== null) {
  addFrameCorners(flightCard);
}

const flightTitle = requireElement("flight-title");
const flightSubtitle = requireElement("flight-subtitle");
const flightControls = requireElement("flight-controls");

function crashLabel(target: CollisionTarget | null): string {
  if (target === "planet") {
    return "You hit the planet, good job :thumbsup:";
  }

  if (target === "sun") {
    return "I mean... ok";
  }

  if (target === "hangar") {
    return "Yeah, burn the boats they said (landing not implemented)";
  }

  return "You hit something";
}

function syncFlightHint(): void {
  if (appPhase !== "flight") {
    flightHint.hidden = true;
    return;
  }

  flightHint.hidden = false;
  flightHint.classList.toggle("is-flying", flightPhase === "flying");
  flightHint.classList.toggle("is-crashed", flightPhase === "crashed");

  if (flightPhase === "ready") {
    flightTitle.textContent = "FLIGHT READY";
    flightSubtitle.textContent = "Space to launch";
    flightControls.textContent = "Esc to go back";
    return;
  }

  if (flightPhase === "launching") {
    flightTitle.textContent = "LAUNCHING";
    flightSubtitle.textContent = "Ignition sequence";
    flightControls.textContent = "Esc to abort";
    return;
  }

  if (flightPhase === "crashed") {
    flightTitle.textContent = "SKILL ISSUE";
    flightSubtitle.textContent = crashLabel(crashTarget);
    flightControls.textContent = "Esc to go back";
    return;
  }

  flightTitle.textContent = "FLIGHT";
  flightSubtitle.textContent = "W/S throttle · A/D roll · Mouse steer";
  flightControls.textContent = flight.isLocked ? "C camera · Esc to land" : "Click to capture mouse · Esc to land";
}

function resetShipToPad(): void {
  flight.disable();
  flight.reset();
  launch.reset();
  crashTarget = null;
  ship.position.copy(restPosition);
  ship.quaternion.copy(restQuaternion);
  ship.updateMatrixWorld(true);
  landingGear.extend();
}

function enterFlightReady(): void {
  if (appPhase === "flight" && flightPhase === "ready") {
    return;
  }

  resetShipToPad();
  appPhase = "flight";
  flightPhase = "ready";
  refreshPhaseHud();
  cameraRig.switchTo("chase");
  shipFollowCamera.snap();
  toggleHUDVisibility();
  syncFlightHint();
}

function startLaunch(): void {
  if (appPhase !== "flight" || flightPhase !== "ready") {
    return;
  }

  flightPhase = "launching";
  flight.disable();
  flight.reset();
  cameraRig.switchTo("chase");
  shipFollowCamera.snap();
  launch.start();
  flight.lock();
  syncFlightHint();
}

function beginFlying(initialSpeed: number): void {
  if (appPhase !== "flight") {
    return;
  }

  const bounds = new THREE.Box3().setFromObject(ship);
  const sphere = bounds.getBoundingSphere(new THREE.Sphere());
  shipRadius = Number.isFinite(sphere.radius) && sphere.radius > 0 ? sphere.radius : 5;

  flightPhase = "flying";
  flight.enable(initialSpeed);
  syncFlightHint();
}

function handleCrash(target: CollisionTarget): void {
  if (appPhase !== "flight" || flightPhase !== "flying") {
    return;
  }

  flightPhase = "crashed";
  crashTarget = target;
  flight.disable();
  flight.reset();
  syncFlightHint();
}

function landAndReady(): void {
  if (appPhase !== "flight") {
    return;
  }

  flightPhase = "ready";
  resetShipToPad();
  cameraRig.switchTo("chase");
  shipFollowCamera.snap();
  syncFlightHint();
}

function returnToAssembly(): void {
  if (appPhase !== "flight") {
    return;
  }

  resetShipToPad();
  appPhase = "assembly";
  flightPhase = "ready";
  toggleHUDVisibility();
  refreshPhaseHud();
  cameraRig.switchTo("hangar");
  syncFlightHint();
}

function toggleFlightCamera(): void {
  const next = cameraRig.active.id === "chase" ? "pilot" : "chase";
  cameraRig.switchTo(next);
}

function updateWalkHint(): void {
  const isWalkActive = cameraRig.active.id === "walk";
  walkHint.hidden = !(isWalkActive && document.pointerLockElement !== renderer.domElement);
}

cameraRig.onChange(updateWalkHint);
cameraRig.onChange(syncPanel);
updateWalkHint();

const shortcuts = new Map(CAMERA_MODE_INFO.map(({ id, shortcut }) => [`Digit${shortcut}`, id]));

function cycleCamera(): void {
  const modes = cameraRig.modes;
  const index = modes.findIndex((mode) => mode.id === cameraRig.active.id);
  const next = modes[(index + 1) % modes.length];
  cameraRig.switchTo(next.id);
}

window.addEventListener("keydown", (event) => {
  if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) {
    return;
  }

  if (event.code === "F10") {
    event.preventDefault();
    if (appPhase !== "flight") {
      chromeHidden = !chromeHidden;
      toggleHUDVisibility();
    }
    return;
  }

  const target = event.target;
  if (target instanceof HTMLElement && target.matches("input, select, textarea, button, [contenteditable='true']")) {
    return;
  }

  if (event.code === "Escape") {
    if (appPhase === "flight") {
      event.preventDefault();
      if (flightPhase === "ready" || flightPhase === "crashed") {
        returnToAssembly();
      } else {
        landAndReady();
      }
      return;
    }
    if (!flightHint.hidden) {
      flightHint.hidden = true;
      return;
    }
    return;
  }

  if (event.code === "Space") {
    event.preventDefault();
    if (appPhase === "flight") {
      if (flightPhase === "ready") {
        startLaunch();
      }
      return;
    }
    director.toggle();
    return;
  }

  if (event.code === "KeyT") {
    event.preventDefault();
    landingGear.toggle();
    return;
  }

  if (event.code === "KeyR") {
    event.preventDefault();
    if (appPhase === "flight") {
      returnToAssembly();
      return;
    }
    appPhase = "construction";
    director.restart();
    return;
  }

  if (event.code === "KeyC") {
    event.preventDefault();
    if (appPhase === "flight") {
      toggleFlightCamera();
    } else {
      cycleCamera();
    }
    return;
  }

  const cameraId = shortcuts.get(event.code);
  if (cameraId === undefined) {
    return;
  }

  if (appPhase === "flight" && cameraId !== "pilot" && cameraId !== "chase") {
    return;
  }

  event.preventDefault();
  cameraRig.switchTo(cameraId);
});

renderer.domElement.addEventListener("click", () => {
  if (cameraRig.active.id === "walk") {
    cameraRig.active.lock?.();
    return;
  }

  if (appPhase === "flight" && flightPhase === "flying" && !flight.isLocked) {
    flight.lock();
  }
});
document.addEventListener("pointerlockchange", () => {
  updateWalkHint();
  syncFlightHint();
});

window.addEventListener("resize", () => {
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(window.innerWidth, window.innerHeight);
  cameraRig.resize();
});

const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 1 / 60); // max 60FPS
  director.update(dt);
  landingGear.update(dt);
  launch.update(dt);
  flight.update(dt);

  if (appPhase === "flight" && flightPhase === "flying") {
    ship.getWorldPosition(shipWorldPosition);
    const hit = collisions.check(shipWorldPosition, shipRadius);

    if (hit !== null) {
      handleCrash(hit);
    }
  }

  dashboard.update(dt);
  exterior.update(dt);
  cameraRig.update(dt);
  renderer.render(scene, cameraRig.active.camera);
});
