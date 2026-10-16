import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { engineMetal, hullWhite, intakeCap } from "../agawata.js";

/** Sponson lateral: pod caja a todo lo largo + toma frontal + tobera. */
export function buildSponson(side: 1 | -1): THREE.Group {
  const g = new THREE.Group();
  g.name = side > 0 ? "sponsonR" : "sponsonL";
  const x = side * 2.45;
  const y = 1.35;

  // Pod caja a todo lo largo, pegado al casco.
  const pod = new THREE.Mesh(
    new RoundedBoxGeometry(1.35, 1.35, 5.4, 3, 0.18),
    hullWhite,
  );
  pod.position.set(x, y, -0.2);
  g.add(pod);

  // Toma frontal: labio + fondo oscuro.
  const lip = new THREE.Mesh(
    new THREE.TorusGeometry(0.55, 0.12, 12, 28),
    engineMetal,
  );
  lip.position.set(x, y, 2.52);
  g.add(lip);
  const intake = new THREE.Mesh(new THREE.CircleGeometry(0.55, 28), intakeCap);
  intake.position.set(x, y, 2.5);
  g.add(intake);

  // Tobera de popa: cilindro corto + fondo oscuro.
  const nozzleGeo = new THREE.CylinderGeometry(0.5, 0.6, 0.6, 24, 1, true);
  nozzleGeo.rotateX(Math.PI / 2);
  const nozzle = new THREE.Mesh(nozzleGeo, engineMetal);
  nozzle.position.set(x, y, -3.05);
  g.add(nozzle);
  const cap = new THREE.Mesh(new THREE.CircleGeometry(0.5, 24), intakeCap);
  cap.position.set(x, y, -3.08);
  cap.rotation.y = Math.PI;
  g.add(cap);
  return g;
}
