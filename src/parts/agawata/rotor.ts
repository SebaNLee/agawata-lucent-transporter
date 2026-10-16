import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { ductDark, engineMetal, fanGlow, hullGrey } from "../agawata.js";

/** Rotor: conducto de pared gruesa (domina la silueta) + fan + pilón macizo. */
export function buildRotor(side: 1 | -1): THREE.Group {
  const g = new THREE.Group();
  g.name = side > 0 ? "rotorR" : "rotorL";
  const cx = side * 3.7;
  const cy = 3.15;
  const cz = -0.3;

  // Conducto: pared gruesa oscura, el elemento dominante de la silueta.
  const ductGeo = new THREE.CylinderGeometry(1.7, 1.6, 1.05, 36, 1, true);
  const duct = new THREE.Mesh(ductGeo, ductDark);
  duct.position.set(cx, cy, cz);
  g.add(duct);

  // Labio superior.
  const lipTopGeo = new THREE.TorusGeometry(1.68, 0.16, 14, 48);
  lipTopGeo.rotateX(Math.PI / 2);
  const lipTop = new THREE.Mesh(lipTopGeo, engineMetal);
  lipTop.position.set(cx, cy + 0.52, cz);
  g.add(lipTop);

  // Labio inferior.
  const lipBotGeo = new THREE.TorusGeometry(1.58, 0.14, 14, 48);
  lipBotGeo.rotateX(Math.PI / 2);
  const lipBot = new THREE.Mesh(lipBotGeo, hullGrey);
  lipBot.position.set(cx, cy - 0.52, cz);
  g.add(lipBot);

  // Disco del fan.
  const discGeo = new THREE.CircleGeometry(1.45, 36);
  discGeo.rotateX(-Math.PI / 2);
  const disc = new THREE.Mesh(discGeo, fanGlow);
  disc.position.set(cx, cy - 0.1, cz);
  g.add(disc);

  // Buje: anillo + esfera.
  const hubRingGeo = new THREE.TorusGeometry(0.6, 0.08, 10, 28);
  hubRingGeo.rotateX(Math.PI / 2);
  const hubRing = new THREE.Mesh(hubRingGeo, engineMetal);
  hubRing.position.set(cx, cy - 0.1, cz);
  g.add(hubRing);
  const hub = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 16, 12),
    engineMetal,
  );
  hub.position.set(cx, cy - 0.1, cz);
  g.add(hub);

  // Pilón macizo ala→conducto (solapa con ambos, sin patas finas).
  const pylon = new THREE.Mesh(
    new RoundedBoxGeometry(1.0, 0.9, 2.4, 2, 0.1),
    hullGrey,
  );
  pylon.position.set(cx, 2.35, cz);
  g.add(pylon);
  return g;
}
