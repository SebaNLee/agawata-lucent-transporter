import * as THREE from "three";

import { buildPlanet, createPlanetRotation } from "./planet.js";
import { buildRunway } from "./runway.js";
import { buildStars } from "./stars.js";
import { buildSun } from "./sun.js";

export interface Exterior {
  readonly root: THREE.Group;
  update(dt: number): void;
}

export function buildExterior(): Exterior {
  const root = new THREE.Group();
  root.name = "exterior";

  const planet = buildPlanet();
  const planetRotation = createPlanetRotation(planet);

  root.add(planet, buildSun(), buildStars(), buildRunway());

  return {
    root,
    update: (dt) => planetRotation.update(dt),
  };
}
