import * as THREE from "three";

import { HANGAR_COLORS } from "../materials/palette.js";
import { getPlanetTexture } from "./planetTexture.js";

export const EXTERIOR = {
  planetRadius: 300,
  planetPosition: [-300, -150, 1150] as const,
  // Dirección desde el planeta hacia el sol. Se usa para el terminador.
  sun: [-0.4, 0.3, -1],
  alpha: 0.75,
  segments: [96, 64],
  sunDistance: 2500,
  sunRadius: 30,
  sunColor: 0xfff4d6,
  sunGlowScale: 170,
  sunGlowColor: 0xffe3ad,
  rotationPeriodSeconds: 350,
};

export interface PlanetRotation {
  update(dt: number): void;
}

export function createPlanetRotation(planet: THREE.Mesh): PlanetRotation {
  const material = planet.material;
  const map = material instanceof THREE.MeshBasicMaterial ? material.map : null;

  if (map === null) {
    return { update: () => {} };
  }

  return {
    update(dt) {
      map.offset.x = THREE.MathUtils.euclideanModulo(map.offset.x - dt / EXTERIOR.rotationPeriodSeconds, 1);
    },
  };
}

export function buildPlanet(): THREE.Mesh {
  const geometry = new THREE.SphereGeometry(EXTERIOR.planetRadius, EXTERIOR.segments[0], EXTERIOR.segments[1]);
  const normals = geometry.getAttribute("normal");
  const colors = new Float32Array(normals.count * 3);

  const sun = new THREE.Vector3(...EXTERIOR.sun).normalize();
  const lit = new THREE.Color(HANGAR_COLORS.planetLight);
  const dark = new THREE.Color(HANGAR_COLORS.planetDark);
  const normal = new THREE.Vector3();
  const color = new THREE.Color();

  for (let i = 0; i < normals.count; i++) {
    normal.fromBufferAttribute(normals, i);

    const intensity = Math.max(0, normal.dot(sun)) ** EXTERIOR.alpha;
    color.lerpColors(dark, lit, intensity);
    color.toArray(colors, i * 3);
  }

  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const planet = new THREE.Mesh(
    geometry,
    new THREE.MeshBasicMaterial({
      map: getPlanetTexture(),
      vertexColors: true,
    }),
  );
  planet.name = "planet";
  planet.position.set(...EXTERIOR.planetPosition);
  return planet;
}
