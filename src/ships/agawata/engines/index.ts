import * as THREE from "three";

import type { MountFrame, PartVariant, Side } from "../../core/types.js";
import type { EngineParams } from "../../core/params.js";
import { mergeStaticMeshes } from "../../geometry/merge.js";
import { ensureObjectUVs } from "../../geometry/uv.js";
import { engineAlpha } from "./engineAlpha.js";
import { engineBeta } from "./engineBeta.js";
import { ENGINE_CENTER_X, ENGINE_MOUNT_Y, ENGINE_MOUNT_Z, ENGINE_TILT_RAD, ENGINE_TURBINE_RADIUS } from "./config.js";

export const ENGINE_VARIANTS = {
  alpha: engineAlpha,
  beta: engineBeta,
} as const;

export type EngineId = keyof typeof ENGINE_VARIANTS;

export const ENGINE_IDS = Object.keys(ENGINE_VARIANTS) as EngineId[];

export type EngineVariant<P> = PartVariant<P>;

export type { EngineParams } from "../../core/params.js";

export function buildEngine(id: EngineId, params: EngineParams): THREE.Object3D {
  const object = ENGINE_VARIANTS[id].build(params);
  ensureObjectUVs(object);
  mergeStaticMeshes(object);
  return object;
}

export const ENGINE_ORIGIN = new THREE.Vector3(ENGINE_CENTER_X, ENGINE_MOUNT_Y, ENGINE_MOUNT_Z);

export const ENGINE_LAYOUT = {
  mountY: ENGINE_MOUNT_Y,
  mountZ: ENGINE_MOUNT_Z,
  turbineRadius: ENGINE_TURBINE_RADIUS,
} as const;

export function engineMount(side: Side): MountFrame {
  const py = ENGINE_MOUNT_Y * Math.cos(ENGINE_TILT_RAD) - ENGINE_MOUNT_Z * Math.sin(ENGINE_TILT_RAD);
  const pz = ENGINE_MOUNT_Y * Math.sin(ENGINE_TILT_RAD) + ENGINE_MOUNT_Z * Math.cos(ENGINE_TILT_RAD);

  const full = new THREE.Matrix4();

  if (side < 0) {
    full.multiply(new THREE.Matrix4().makeScale(-1, 1, 1));
  }

  full.multiply(new THREE.Matrix4().makeTranslation(0, ENGINE_MOUNT_Y - py, ENGINE_MOUNT_Z - pz));
  full.multiply(new THREE.Matrix4().makeRotationX(ENGINE_TILT_RAD));

  return {
    slot: ENGINE_ORIGIN.clone().applyMatrix4(full),
    fit: full.clone().setPosition(0, 0, 0),
    origin: ENGINE_ORIGIN.clone(),
  };
}
