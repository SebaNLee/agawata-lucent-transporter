import * as THREE from "three";
import {
  bodyBellyDark,
  bodyGreyPrimary,
  bodyGreySecondary,
  engineIntakeBlack,
  engineMetalSecondary,
} from "../agawata.js";

/**
 * Tren de aterrizaje triciclo: quilla ventral + 3 patas con ruedas.
 * Ejes nave: proa +Z, Y arriba. Coordenadas en espacio nave (grupo a origen).
 * Cada pata cuelga de un pivot en la panza de la quilla para permitir
 * retracción futura (rotar el pivot pliega la pata).
 */

function buildWheel(radius: number, width: number): THREE.Group {
  const g = new THREE.Group();
  g.name = "wheel";

  // Cubierta: eje en X (rueda en plano YZ, rueda proa-popa).
  const tireGeo = new THREE.CylinderGeometry(radius, radius, width, 24);
  tireGeo.rotateZ(Math.PI / 2);
  const tire = new THREE.Mesh(tireGeo, engineIntakeBlack);
  g.add(tire);

  // Maza central.
  const hubGeo = new THREE.CylinderGeometry(radius * 0.45, radius * 0.45, width + 0.02, 16);
  hubGeo.rotateZ(Math.PI / 2);
  const hub = new THREE.Mesh(hubGeo, engineMetalSecondary);
  g.add(hub);

  return g;
}

function buildLeg(name: string, wheelRadius: number, wheelWidth: number): THREE.Group {
  const pivot = new THREE.Group();
  pivot.name = name;

  // Soporte superior + perno de articulación visible.
  const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.3), bodyGreyPrimary);
  bracket.position.set(0, -0.06, 0);
  pivot.add(bracket);

  const pinGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.26, 12);
  pinGeo.rotateZ(Math.PI / 2);
  const pin = new THREE.Mesh(pinGeo, engineMetalSecondary);
  pin.position.set(0, -0.12, 0);
  pivot.add(pin);

  // Strut: del perno (y≈-0.12) al eje de rueda (y=-strutLen).
  // El pivot está en la panza (y=0.7 mundo); el eje queda a wheelRadius
  // del suelo (y=0) para que la rueda apoye.
  const axleY = -(0.7 - wheelRadius);
  const strutTop = -0.12;
  const strutLen = strutTop - axleY;
  const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, strutLen, 12), engineMetalSecondary);
  strut.position.set(0, (strutTop + axleY) / 2, 0);
  pivot.add(strut);

  // Horquilla inferior.
  const fork = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.16), bodyGreySecondary);
  fork.position.set(0, axleY + 0.05, 0);
  pivot.add(fork);

  const wheel = buildWheel(wheelRadius, wheelWidth);
  wheel.position.set(0, axleY, 0);
  pivot.add(wheel);

  return pivot;
}

export function buildLanding(): THREE.Group {
  const g = new THREE.Group();
  g.name = "landing";

  // Quilla oscura baja (2.0 × 0.5 × 3.5). Antes hija de frontMesh en
  // fuselage.ts; mundo = (0, 1.95-1.0, 1.0-0.9) = (0, 0.95, 0.1).
  const keelMesh = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.5, 3.5), bodyBellyDark);
  keelMesh.position.set(0, 0.95, 0.1);
  g.add(keelMesh);

  // Panza de la quilla en y = 0.7. Tres pivots:
  // proa bajo el morro, principales bajo la popa de la quilla.
  const legNose = buildLeg("legNose", 0.14, 0.1);
  legNose.position.set(0, 0.7, 1.5);
  g.add(legNose);

  const legL = buildLeg("legL", 0.16, 0.12);
  legL.position.set(-0.7, 0.7, -1.0);
  g.add(legL);

  const legR = buildLeg("legR", 0.16, 0.12);
  legR.position.set(0.7, 0.7, -1.0);
  g.add(legR);

  return g;
}
