import * as THREE from "three";

import { buildPlanet } from "./planet.js";
import { buildRunway } from "./runway.js";
import { buildStars } from "./stars.js";
import { buildSun } from "./sun.js";

export function buildExterior(): THREE.Group {
  const group = new THREE.Group();
  group.name = "exterior";
  group.add(buildPlanet(), buildSun(), buildStars(), buildRunway());

  return group;
}
