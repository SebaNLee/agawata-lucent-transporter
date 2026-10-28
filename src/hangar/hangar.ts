import * as THREE from "three";

import { CEILING_LIGHTS, HEIGHT } from "./config.js";
import { buildShell } from "./shell.js";
import { buildHangarLights } from "./lights.js";
import { buildPlatform } from "./platform.js";
import { markShadows } from "../scene/shadows.js";

export function buildHangar(ship?: THREE.Object3D): THREE.Group {
  const group = new THREE.Group();
  group.name = "hangar";
  group.add(buildShell(), buildPlatform(), buildHangarLights(HEIGHT, CEILING_LIGHTS));

  if (ship !== undefined) {
    group.add(ship);
  }

  markShadows(group);

  return group;
}
