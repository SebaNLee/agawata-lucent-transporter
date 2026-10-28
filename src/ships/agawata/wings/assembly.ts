import * as THREE from "three";

import type { Side } from "../../core/types.js";
import { WING_TILT_RAD, tiltPosition } from "./config.js";
import { WING_HARDPOINT_NODE, type WingSurfaceBuilder } from "./types.js";

/**
 * Tuning visual del ensamblado; no es un parámetro geométrico de la consigna.
 * Se aplica una sola vez en el frame del `tilt`, para las tres variantes.
 */
const WING_ASSEMBLY_SCALE = 1.05;
const WING_SCALE_ANCHOR_X = 2.1;
const WING_SCALE_ANCHOR_Z = -1;

export function buildWingAssembly<P>(buildSurface: WingSurfaceBuilder<P>, params: P, side: Side): THREE.Group {
  const root = new THREE.Group();
  root.name = side > 0 ? "wingR" : "wingL";

  const mirror = new THREE.Group();
  mirror.name = "wingMirror";
  mirror.scale.x = side;
  root.add(mirror);

  const tilt = new THREE.Group();
  tilt.name = "tilt";
  tilt.rotation.x = WING_TILT_RAD;
  tilt.position.copy(tiltPosition());
  mirror.add(tilt);

  const planform = new THREE.Group();
  planform.name = "wingPlanform";
  tilt.add(planform);

  const hardpoints = new THREE.Group();
  hardpoints.name = WING_HARDPOINT_NODE;
  planform.add(hardpoints);

  const surface = buildSurface(params, { side });
  if (surface.name === "") {
    surface.name = "wingSurface";
  }
  planform.add(surface);

  planform.scale.set(WING_ASSEMBLY_SCALE, 1, WING_ASSEMBLY_SCALE);
  planform.position.set(
    WING_SCALE_ANCHOR_X * (1 - WING_ASSEMBLY_SCALE),
    0,
    WING_SCALE_ANCHOR_Z * (1 - WING_ASSEMBLY_SCALE),
  );

  return root;
}
