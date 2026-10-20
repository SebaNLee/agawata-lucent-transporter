import * as THREE from "three";
import { PointerLockControls } from "three/examples/jsm/controls/PointerLockControls.js";

import { createCamera } from "../camera.js";
import type { CameraMode } from "../types.js";

const EYE_HEIGHT = 1.7;
const SPEED = 6;
const START = [0, EYE_HEIGHT, -16] as const;

const MOVEMENT_KEYS = new Set(["KeyW", "KeyA", "KeyS", "KeyD"]);

export interface WalkBounds {
  readonly minX: number;
  readonly maxX: number;
  readonly minZ: number;
  readonly maxZ: number;
}

export interface FirstPersonOptions {
  readonly bounds: WalkBounds;
  readonly blocked?: (x: number, z: number) => boolean;
}

export function createWalkCamera(domElement: HTMLElement, { bounds, blocked }: FirstPersonOptions): CameraMode {
  const camera = createCamera(START, 70, 0.05, 4000);
  const controls = new PointerLockControls(camera, domElement);
  controls.pointerSpeed = 0.8;
  controls.minPolarAngle = 0.1;
  controls.maxPolarAngle = Math.PI - 0.1;

  const keys = new Set<string>();
  const forward = new THREE.Vector3();
  const right = new THREE.Vector3();
  const movement = new THREE.Vector3();

  const isBlocked = (x: number, z: number): boolean =>
    x < bounds.minX || x > bounds.maxX || z < bounds.minZ || z > bounds.maxZ || (blocked?.(x, z) ?? false);

  const onKeyDown = (event: KeyboardEvent): void => {
    if (!controls.isLocked || !MOVEMENT_KEYS.has(event.code)) {
      return;
    }
    event.preventDefault();
    keys.add(event.code);
  };

  const onKeyUp = (event: KeyboardEvent): void => {
    keys.delete(event.code);
  };

  const update = (dt: number): void => {
    if (!controls.isLocked || keys.size === 0) {
      return;
    }

    camera.getWorldDirection(forward);
    forward.y = 0;
    if (forward.lengthSq() < 1e-6) {
      return;
    }
    forward.normalize();
    right.crossVectors(camera.up, forward).normalize();

    movement.set(0, 0, 0);
    if (keys.has("KeyW")) movement.add(forward);
    if (keys.has("KeyS")) movement.sub(forward);
    if (keys.has("KeyD")) movement.sub(right);
    if (keys.has("KeyA")) movement.add(right);

    if (movement.lengthSq() === 0) {
      return;
    }

    movement.normalize().multiplyScalar(SPEED * dt);

    const nextX = camera.position.x + movement.x;
    if (!isBlocked(nextX, camera.position.z)) {
      camera.position.x = nextX;
    }

    const nextZ = camera.position.z + movement.z;
    if (!isBlocked(camera.position.x, nextZ)) {
      camera.position.z = nextZ;
    }

    camera.position.y = EYE_HEIGHT;
  };

  return {
    id: "walk",
    camera,
    enter: () => {
      window.addEventListener("keydown", onKeyDown);
      window.addEventListener("keyup", onKeyUp);
    },
    exit: () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      keys.clear();
      controls.unlock();
    },
    update,
    lock: () => controls.lock(),
    unlock: () => controls.unlock(),
  };
}
