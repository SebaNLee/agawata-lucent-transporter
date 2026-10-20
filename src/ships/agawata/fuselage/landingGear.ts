import * as THREE from "three";

import { hullGreySecondary } from "../../materials/surfaces.js";

function buildLandingLeg(): THREE.Group {
  const leg = new THREE.Group();
  leg.name = "landingLeg";

  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.76, 0.05), hullGreySecondary);
  bar.position.y = 0.38;
  leg.add(bar);

  return leg;
}

export function buildLandingGear(): THREE.Group {
  const g = new THREE.Group();
  g.name = "landingGear";

  const legRight = buildLandingLeg();
  legRight.position.set(0.75, 0.5, -0.77); // K22
  legRight.rotation.x = (245 * Math.PI) / 180; // TODO animación
  g.add(legRight);

  const legLeft = buildLandingLeg();
  legLeft.position.set(-0.75, 0.5, -0.77); // K22
  legLeft.rotation.x = (245 * Math.PI) / 180; // TODO animación
  g.add(legLeft);

  return g;
}
