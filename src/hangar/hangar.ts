import * as THREE from "three";

import { CEILING_LIGHTS, HEIGHT } from "./config.js";
import { buildShell } from "./shell.js";
import { buildHangarLights, type HangarLighting } from "./lights.js";
import { buildPlatform } from "./platform.js";
import { markShadows } from "../scene/shadows.js";

export interface Hangar {
  readonly root: THREE.Group;
  readonly lighting: HangarLighting;
}

export function buildHangar(ship?: THREE.Object3D): Hangar {
  const root = new THREE.Group();
  root.name = "hangar";
  const lighting = buildHangarLights(HEIGHT, CEILING_LIGHTS);
  root.add(buildShell(), buildPlatform(), lighting.root);

  if (ship !== undefined) {
    root.add(ship);
  }

  markShadows(root);

  return { root, lighting };
}
