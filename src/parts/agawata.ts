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

// Paleta Agawata — muestreada de referencia (casco blanco satinado a la luz
// fría de plataforma, grises laterales en sombra, ductos rotor metal oscuro,
// labios pulidos, interiores negros mate, aro naranja, glow cian + ámbar).
// Pintura casco: metalness bajo, roughness medio (satinado, reflejo difuso).
// Metales motor: metalness alto, roughness bajo (reflejo especular nítido).
// Oscuros mate: roughness alto, metalness bajo/nulo (sin reflejo).

export const bodyWhitePrimary = new THREE.MeshStandardMaterial({
  color: 0xe8eef2,
  roughness: 0.45,
  metalness: 0.15,
});
export const bodyWhiteSecondary = new THREE.MeshStandardMaterial({
  color: 0xcfd6dc,
  roughness: 0.55,
  metalness: 0.2,
});
export const bodyGreyPrimary = new THREE.MeshStandardMaterial({
  color: 0x9aa3ab,
  roughness: 0.6,
  metalness: 0.35,
});
export const bodyGreySecondary = new THREE.MeshStandardMaterial({
  color: 0x6e767e,
  roughness: 0.65,
  metalness: 0.4,
});
export const bodyBellyDark = new THREE.MeshStandardMaterial({
  color: 0x2a2e33,
  roughness: 0.8,
  metalness: 0.2,
});
export const engineMetalPrimary = new THREE.MeshStandardMaterial({
  color: 0xb8bec5,
  roughness: 0.28,
  metalness: 0.9,
});
export const engineMetalSecondary = new THREE.MeshStandardMaterial({
  color: 0x6b7076,
  roughness: 0.38,
  metalness: 0.85,
});
export const engineDuctPrimary = new THREE.MeshStandardMaterial({
  color: 0x3a4046,
  roughness: 0.5,
  metalness: 0.6,
  side: THREE.DoubleSide,
});
export const engineDuctSecondary = new THREE.MeshStandardMaterial({
  color: 0x24282d,
  roughness: 0.6,
  metalness: 0.5,
  side: THREE.DoubleSide,
});
export const engineIntakeBlack = new THREE.MeshStandardMaterial({
  color: 0x0a0c0e,
  roughness: 0.95,
  metalness: 0.0,
});
export const engineAccentOrange = new THREE.MeshStandardMaterial({
  color: 0xc95a1f,
  roughness: 0.5,
  metalness: 0.3,
  emissive: 0x903300,
  emissiveIntensity: 0.6,
});
export const glassCanopyPrimary = new THREE.MeshStandardMaterial({
  color: 0x0b0e12,
  roughness: 0.12,
  metalness: 0.9,
});
export const glowFanCyan = new THREE.MeshStandardMaterial({
  color: 0x99ddff,
  emissive: 0x55bbee,
  emissiveIntensity: 1.6,
  transparent: true,
  opacity: 0.55,
  side: THREE.DoubleSide,
});
export const glowMarkerAmber = new THREE.MeshStandardMaterial({
  color: 0xffcc44,
  emissive: 0xffaa00,
  emissiveIntensity: 2.2,
});
export const glowNavGreen = new THREE.MeshStandardMaterial({
  color: 0x44ff77,
  emissive: 0x00dd44,
  emissiveIntensity: 2.0,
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
