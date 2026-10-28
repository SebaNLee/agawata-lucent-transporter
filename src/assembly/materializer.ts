import * as THREE from "three";

import type { AgawataPart } from "../ships/agawata/ship.js";
import type { SpawnPad } from "./spawnPad.js";

export const MATERIALIZE_DURATION = 1.8;

const GHOST_OPACITY = 0.55;

const ghostMaterial = new THREE.MeshBasicMaterial({
  name: "materialize-ghost",
  color: 0x73e7ff,
  transparent: true,
  opacity: 0,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
  side: THREE.DoubleSide,
  toneMapped: false,
});

interface MeshState {
  readonly mesh: THREE.Mesh;
  readonly material: THREE.Material | THREE.Material[];
  readonly visible: boolean;
  readonly castShadow: boolean;
  readonly receiveShadow: boolean;
}

interface LightState {
  readonly light: THREE.PointLight;
  readonly intensity: number;
}

interface PartState {
  readonly part: AgawataPart;
  readonly meshes: MeshState[];
  readonly lights: LightState[];
}

export interface MaterializerOptions {
  readonly parts: ReadonlyArray<AgawataPart>;
  readonly pad: SpawnPad;
}

export interface Materializer {
  readonly activePart: AgawataPart | null;
  spawn(part: AgawataPart): void;
  update(dt: number): void;
  reset(): void;
  revealAll(): void;
}

export function createMaterializer({ parts, pad }: MaterializerOptions): Materializer {
  const states = parts.map((part): PartState => {
    const meshes: MeshState[] = [];
    const lights: LightState[] = [];

    part.object.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        meshes.push({
          mesh: object,
          material: object.material,
          visible: object.visible,
          castShadow: object.castShadow,
          receiveShadow: object.receiveShadow,
        });
      } else if (object instanceof THREE.PointLight) {
        lights.push({ light: object, intensity: object.intensity });
      }
    });

    return {
      part,
      meshes,
      lights,
    };
  });

  const byPart = new Map(states.map((state) => [state.part, state]));
  let active: PartState | null = null;
  let elapsed = 0;

  const restore = (state: PartState, visible: boolean): void => {
    for (const { mesh, material, visible: wasVisible, castShadow, receiveShadow } of state.meshes) {
      mesh.material = material;
      mesh.visible = visible && wasVisible;
      mesh.castShadow = castShadow;
      mesh.receiveShadow = receiveShadow;
    }
  };

  const setLights = (state: PartState, factor: number): void => {
    for (const { light, intensity } of state.lights) {
      light.intensity = intensity * factor;
    }
  };

  const complete = (state: PartState): void => {
    restore(state, true);
    setLights(state, 1);
    active = null;
  };

  const hideAll = (): void => {
    for (const state of states) {
      restore(state, false);

      for (const { mesh } of state.meshes) {
        mesh.castShadow = false;
        mesh.receiveShadow = false;
      }

      setLights(state, 0);
    }
  };

  return {
    get activePart() {
      return active?.part ?? null;
    },
    spawn(part) {
      const state = byPart.get(part);
      if (state === undefined) {
        return;
      }

      if (active !== null && active !== state) {
        complete(active);
      }

      active = state;
      elapsed = 0;
      ghostMaterial.opacity = 0;

      for (const { mesh, visible } of state.meshes) {
        mesh.material = ghostMaterial;
        mesh.visible = visible;
        mesh.castShadow = false;
        mesh.receiveShadow = false;
      }

      setLights(state, 0);
    },
    update(dt) {
      pad.update(dt);

      if (active === null) {
        return;
      }

      elapsed = Math.min(elapsed + dt, MATERIALIZE_DURATION);
      const progress = elapsed / MATERIALIZE_DURATION;
      const level = progress * progress * (3 - 2 * progress);

      ghostMaterial.opacity = GHOST_OPACITY * level;
      setLights(active, level);

      if (progress >= 1) {
        complete(active);
      }
    },
    reset() {
      active = null;
      elapsed = 0;
      ghostMaterial.opacity = 0;
      hideAll();
      pad.reset();
    },
    revealAll() {
      active = null;
      elapsed = 0;
      ghostMaterial.opacity = 0;

      for (const state of states) {
        restore(state, true);
        setLights(state, 1);
      }

      pad.reset();
    },
  };
}
