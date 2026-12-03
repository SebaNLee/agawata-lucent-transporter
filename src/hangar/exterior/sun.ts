import * as THREE from "three";

import { EXTERIOR } from "./planet.js";

export function buildSun(): THREE.Mesh {
  const direction = new THREE.Vector3(...EXTERIOR.sun).normalize();
  const position = new THREE.Vector3(...EXTERIOR.planetPosition).addScaledVector(direction, EXTERIOR.sunDistance);

  const geometry = new THREE.SphereGeometry(EXTERIOR.sunRadius, 32, 16);
  const material = new THREE.MeshBasicMaterial({
    color: EXTERIOR.sunColor,
    toneMapped: false,
  });

  const sun = new THREE.Mesh(geometry, material);
  sun.name = "sun";
  sun.position.copy(position);
  return sun;
}
