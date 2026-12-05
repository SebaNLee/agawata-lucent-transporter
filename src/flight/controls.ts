import * as THREE from "three";

const MAX_SPEED = 90;
const ACCELERATION = 45;
const BRAKING = 65;
const ROLL_RATE = 1.8;
const MOUSE_SENSITIVITY = 0.0022;

const X_AXIS = new THREE.Vector3(1, 0, 0);
const Y_AXIS = new THREE.Vector3(0, 1, 0);
const Z_AXIS = new THREE.Vector3(0, 0, 1);

const MOVEMENT_KEYS = new Set(["KeyW", "KeyA", "KeyS", "KeyD"]);

export interface FlightControllerOptions {
  readonly ship: THREE.Object3D;
  readonly domElement: HTMLElement;
  readonly onLockChange?: (locked: boolean) => void;
  readonly maxSpeed?: number;
}

export interface FlightController {
  readonly enabled: boolean;
  readonly isLocked: boolean;
  readonly speed: number;
  enable(initialSpeed?: number): void;
  disable(): void;
  reset(): void;
  update(dt: number): void;
  lock(): void;
  unlock(): void;
}

function isEditable(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && target.matches("input, select, textarea, button, [contenteditable='true']");
}

export function createFlightController(options: FlightControllerOptions): FlightController {
  const { ship, domElement, onLockChange } = options;
  const maxSpeed = options.maxSpeed ?? MAX_SPEED;
  const keys = new Set<string>();
  const forward = new THREE.Vector3();
  const yawRotation = new THREE.Quaternion();
  const pitchRotation = new THREE.Quaternion();
  const rollRotation = new THREE.Quaternion();

  let enabled = false;
  let speed = 0;
  let pendingYaw = 0;
  let pendingPitch = 0;

  const isLocked = (): boolean => document.pointerLockElement === domElement;

  const clearKeys = (): void => {
    keys.clear();
  };

  const onKeyDown = (event: KeyboardEvent): void => {
    if (!enabled || !MOVEMENT_KEYS.has(event.code) || isEditable(event.target)) {
      return;
    }

    event.preventDefault();
    keys.add(event.code);
  };

  const onKeyUp = (event: KeyboardEvent): void => {
    keys.delete(event.code);
  };

  const onMouseMove = (event: MouseEvent): void => {
    if (!enabled || !isLocked()) {
      return;
    }

    pendingYaw -= event.movementX * MOUSE_SENSITIVITY;
    pendingPitch += event.movementY * MOUSE_SENSITIVITY;
  };

  const onPointerLockChange = (): void => {
    if (!isLocked()) {
      clearKeys();
    }

    onLockChange?.(isLocked());
  };

  const onBlur = (): void => {
    clearKeys();
  };

  const addListeners = (): void => {
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("blur", onBlur);
    document.addEventListener("pointerlockchange", onPointerLockChange);
  };

  const removeListeners = (): void => {
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("keyup", onKeyUp);
    window.removeEventListener("mousemove", onMouseMove);
    window.removeEventListener("blur", onBlur);
    document.removeEventListener("pointerlockchange", onPointerLockChange);
  };

  return {
    get enabled() {
      return enabled;
    },
    get isLocked() {
      return isLocked();
    },
    get speed() {
      return speed;
    },
    enable(initialSpeed = 0) {
      if (enabled) {
        speed = THREE.MathUtils.clamp(initialSpeed, 0, maxSpeed);
        return;
      }

      enabled = true;
      speed = THREE.MathUtils.clamp(initialSpeed, 0, maxSpeed);
      addListeners();
      onLockChange?.(isLocked());
    },
    disable() {
      if (!enabled) {
        return;
      }

      enabled = false;
      removeListeners();
      clearKeys();
      pendingYaw = 0;
      pendingPitch = 0;

      if (isLocked()) {
        document.exitPointerLock();
      }

      onLockChange?.(false);
    },
    reset() {
      speed = 0;
      pendingYaw = 0;
      pendingPitch = 0;
      clearKeys();
    },
    update(dt) {
      if (!enabled) {
        return;
      }

      const step = Math.min(dt, 0.1);
      const throttle = (keys.has("KeyW") ? 1 : 0) - (keys.has("KeyS") ? 1 : 0);

      if (throttle > 0) {
        speed = Math.min(maxSpeed, speed + ACCELERATION * step);
      } else if (throttle < 0) {
        speed = Math.max(0, speed - BRAKING * step);
      }

      const rollInput = (keys.has("KeyD") ? 1 : 0) - (keys.has("KeyA") ? 1 : 0);

      yawRotation.setFromAxisAngle(Y_AXIS, pendingYaw);
      pitchRotation.setFromAxisAngle(X_AXIS, pendingPitch);
      rollRotation.setFromAxisAngle(Z_AXIS, rollInput * ROLL_RATE * step);

      ship.quaternion.multiply(yawRotation).multiply(pitchRotation).multiply(rollRotation).normalize();

      pendingYaw = 0;
      pendingPitch = 0;

      forward.set(0, 0, 1).applyQuaternion(ship.quaternion);
      ship.position.addScaledVector(forward, speed * step);
    },
    lock() {
      if (isLocked()) {
        return;
      }

      try {
        const result: unknown = domElement.requestPointerLock();

        if (result instanceof Promise) {
          void result.catch(() => undefined);
        }
      } catch {
        // if user does not interact, browser rejects pointer lock
      }
    },
    unlock() {
      if (isLocked()) {
        document.exitPointerLock();
      }
    },
  };
}
