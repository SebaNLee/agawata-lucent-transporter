import * as THREE from "three";

import { HANGAR_COLORS } from "./colors.js";
import { buildRunway } from "./runway.js";
import { buildStars } from "./stars.js";

export const EXTERIOR = {
  planetRadius: 300,
  planetPosition: [-300, -150, 1150] as const,
  sun: [-0.4, 0.35, -1] as const,
  alpha: 0.75,
  segments: [96, 64] as const,
} as const;

function buildPlanet(): THREE.Mesh {
  const geometry = new THREE.SphereGeometry(EXTERIOR.planetRadius, EXTERIOR.segments[0], EXTERIOR.segments[1]);
  const normals = geometry.getAttribute("normal");
  const colors = new Float32Array(normals.count * 3);

  const sun = new THREE.Vector3(...EXTERIOR.sun).normalize();
  const lit = new THREE.Color(HANGAR_COLORS.planetLit);
  const dark = new THREE.Color(HANGAR_COLORS.planetDark);
  const normal = new THREE.Vector3();
  const color = new THREE.Color();

  for (let i = 0; i < normals.count; i++) {
    normal.fromBufferAttribute(normals, i);
    const facing = Math.max(0, normal.dot(sun));
    color.copy(dark).lerp(lit, facing ** EXTERIOR.alpha);
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }

  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const planet = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true }));
  planet.name = "planet";
  planet.position.set(...EXTERIOR.planetPosition);
  return planet;
}

export function buildExterior(): THREE.Group {
  const group = new THREE.Group();
  group.name = "exterior";
  group.add(buildPlanet(), buildStars(), buildRunway());
  return group;
}
