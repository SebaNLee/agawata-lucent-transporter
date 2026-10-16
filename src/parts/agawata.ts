import * as THREE from "three";

// Agawata's Lucent Transporter (No Man's Sky) — rediseño de masas grandes.
// Referencias: casco central ancho y chato con cubierta plana, morro romo con
// visor envolvente, 2 sponsons laterales caja, 2 alas delta finas, 2 fans
// horizontales elevados dominantes, quilla ventral + dagas colgando.
// Ejes: proa +Z, popa -Z, Y arriba. X babor(-)/estribor(+).
//
// Este módulo es el principal: define los globals (materiales) y ensambla
// las partes de ./agawata/. Cada parte construye su geometría de forma
// local y explícita, sin helpers compartidos.

export const hullWhite = new THREE.MeshStandardMaterial({
  color: 0xdfe3e6,
  roughness: 0.55,
  metalness: 0.2,
});
export const hullGrey = new THREE.MeshStandardMaterial({
  color: 0x9aa0a6,
  roughness: 0.6,
  metalness: 0.3,
});
export const bellyDark = new THREE.MeshStandardMaterial({
  color: 0x2a2e33,
  roughness: 0.8,
  metalness: 0.2,
});
export const canopyMat = new THREE.MeshStandardMaterial({
  color: 0x0b0e12,
  roughness: 0.15,
  metalness: 0.7,
});
export const engineMetal = new THREE.MeshStandardMaterial({
  color: 0x6b7076,
  roughness: 0.35,
  metalness: 0.8,
});
export const ductDark = new THREE.MeshStandardMaterial({
  color: 0x3a4046,
  roughness: 0.5,
  metalness: 0.6,
  side: THREE.DoubleSide,
});
export const intakeCap = new THREE.MeshStandardMaterial({
  color: 0x0a0c0e,
  roughness: 0.95,
});
export const fanGlow = new THREE.MeshStandardMaterial({
  color: 0x99ddff,
  emissive: 0x55bbee,
  emissiveIntensity: 1.6,
  transparent: true,
  opacity: 0.55,
  side: THREE.DoubleSide,
});

import { buildFuselage } from "./agawata/fuselage.js";
import { buildLanding } from "./agawata/landing.js";
import { buildCockpit } from "./agawata/cockpit.js";
import { buildSponson } from "./agawata/sponson.js";
import { buildWing } from "./agawata/wing.js";
import { buildRotor } from "./agawata/rotor.js";
import { buildTail } from "./agawata/tail.js";

export function buildAgawata(): THREE.Group {
  const ship = new THREE.Group();
  ship.name = "agawata-lucent-transporter";
  ship.add(buildFuselage());
  ship.add(buildLanding());
  ship.add(buildCockpit());
  for (const side of [1, -1] as const) {
    ship.add(buildSponson(side));
    ship.add(buildWing(side));
    ship.add(buildRotor(side));
  }
  ship.add(buildTail());
  return ship;
}
