import * as THREE from "three";

import type { CameraMode, CameraModeId } from "./types.js";

export interface CameraRig {
  modes: ReadonlyArray<CameraMode>;
  active: CameraMode;
  switchTo(id: CameraModeId): CameraMode | undefined;
  update(dt: number): void;
  resize(): void;
  onChange(listener: (mode: CameraMode) => void): () => void;
}

export function createCameraRig(renderer: THREE.WebGLRenderer, modes: ReadonlyArray<CameraMode>): CameraRig {
  if (modes.length === 0) {
    throw new Error("Should have at least 1 camera");
  }

  const byId = new Map(modes.map((mode) => [mode.id, mode]));
  let active = modes[0];
  const listeners = new Set<(mode: CameraMode) => void>();

  const notify = (): void => {
    for (const listener of listeners) {
      listener(active);
    }
  };

  for (const mode of modes) {
    if (mode.controls !== undefined) {
      mode.controls.enabled = mode === active;
    }
  }
  active.enter?.();

  return {
    modes,
    get active() {
      return active;
    },
    switchTo(id) {
      const next = byId.get(id);
      if (next === undefined || next === active) {
        return next;
      }

      active.exit?.();
      if (active.controls !== undefined) {
        active.controls.enabled = false;
      }

      active = next;
      if (active.controls !== undefined) {
        active.controls.enabled = true;
      }
      active.enter?.();
      notify();
      return active;
    },
    update(dt) {
      active.update?.(dt);
      active.controls?.update();
    },
    resize() {
      const size = renderer.getSize(new THREE.Vector2());
      const aspect = size.y > 0 ? size.x / size.y : 1;

      for (const mode of modes) {
        mode.camera.aspect = aspect;
        mode.camera.updateProjectionMatrix();
      }
    },
    onChange(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
