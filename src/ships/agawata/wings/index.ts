import * as THREE from "three";

import type { MountFrame, Side } from "../../core/types.js";
import type { WingParams } from "../../core/params.js";
import { mergeStaticMeshes } from "../../geometry/merge.js";
import { ensureObjectUVs } from "../../geometry/uv.js";
import { buildWingDecals } from "../../materials/decals.js";
import { wingAlpha } from "./wingAlpha.js";
import { wingBeta } from "./wingBeta.js";
import { wingCharlie } from "./wingCharlie.js";
import {
  WING_ASSEMBLY_SCALE,
  WING_BASE_Y,
  WING_REFERENCE_Z,
  WING_ROOT_X,
  WING_SCALE_ANCHOR_X,
  WING_SCALE_ANCHOR_Z,
  WING_TILT_RAD,
} from "./config.js";
import { WING_HARDPOINT_NODE } from "./types.js";

export const WING_VARIANTS = {
  alpha: wingAlpha,
  beta: wingBeta,
  charlie: wingCharlie,
} as const;

export type WingId = keyof typeof WING_VARIANTS;

export const WING_IDS = Object.keys(WING_VARIANTS) as WingId[];

export type { WingParams } from "../../core/params.js";
export type { WingVariant } from "./types.js";
export { WING_HARDPOINT_NODE } from "./types.js";

export function buildWing(id: WingId, params: WingParams): THREE.Group {
  const geometry = new THREE.Group();
  geometry.name = "wingGeometry";

  geometry.add(WING_VARIANTS[id].build(params));
  geometry.add(buildWingDecals(geometry));

  const hardpoints = new THREE.Group();
  hardpoints.name = WING_HARDPOINT_NODE;
  geometry.add(hardpoints);

  ensureObjectUVs(geometry);
  mergeStaticMeshes(geometry);
  return geometry;
}

export interface WingPlaneReference {
  readonly mountY: number;
  readonly mountZ: number;
  readonly turbineRadius: number;
}

export const WING_ORIGIN = new THREE.Vector3(WING_ROOT_X, WING_BASE_Y, WING_REFERENCE_Z);

const TILT_AXIS = new THREE.Vector3(1, 0, 0);

function tiltPosition(engine: WingPlaneReference): THREE.Vector3 {
  const tiltNormal = new THREE.Vector3(0, Math.cos(WING_TILT_RAD), Math.sin(WING_TILT_RAD));
  const engineAxisPoint = new THREE.Vector3(0, engine.mountY, engine.mountZ);
  const motorToPlaneDistance = engineAxisPoint.dot(tiltNormal) + engine.turbineRadius;
  const wingReferenceLocal = new THREE.Vector3(0, WING_BASE_Y, WING_REFERENCE_Z);
  const wingReferenceTarget = new THREE.Vector3(
    0,
    (motorToPlaneDistance - WING_REFERENCE_Z * tiltNormal.z) / tiltNormal.y,
    WING_REFERENCE_Z,
  );
  return wingReferenceTarget.sub(wingReferenceLocal.applyAxisAngle(TILT_AXIS, WING_TILT_RAD));
}

function wingMountMatrix(side: Side, engine: WingPlaneReference): THREE.Matrix4 {
  const full = new THREE.Matrix4();

  if (side < 0) {
    full.multiply(new THREE.Matrix4().makeScale(-1, 1, 1));
  }

  const tilt = tiltPosition(engine);
  full.multiply(new THREE.Matrix4().makeTranslation(tilt.x, tilt.y, tilt.z));
  full.multiply(new THREE.Matrix4().makeRotationX(WING_TILT_RAD));
  full.multiply(new THREE.Matrix4().makeTranslation(WING_SCALE_ANCHOR_X, 0, WING_SCALE_ANCHOR_Z));
  full.multiply(new THREE.Matrix4().makeScale(WING_ASSEMBLY_SCALE, 1, WING_ASSEMBLY_SCALE));
  full.multiply(new THREE.Matrix4().makeTranslation(-WING_SCALE_ANCHOR_X, 0, -WING_SCALE_ANCHOR_Z));

  return full;
}

export function wingMount(side: Side, engine: WingPlaneReference): MountFrame {
  const full = wingMountMatrix(side, engine);

  return {
    slot: WING_ORIGIN.clone().applyMatrix4(full),
    fit: full.clone().setPosition(0, 0, 0),
    origin: WING_ORIGIN.clone(),
  };
}
