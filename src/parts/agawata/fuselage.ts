import * as THREE from "three";
import { bellyDark, engineMetal, hullWhite } from "../agawata.js";

/**
 * Casco por secciones: rectángulos en XY (ancho × alto) apilados a lo largo
 * de Z, de canto vivo. Tramos solapados 0.1 para no dejar gaps.
 */
export function buildFuselage(): THREE.Group {
  const g = new THREE.Group();
  g.name = "fuselage";

  // Base ancha de popa: 4.4 × 1.5, z -3.6…-1.5.
  const base = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.5, 2.2), hullWhite);
  base.position.set(0, 1.85, -2.55);
  g.add(base);

  // Cuerpo medio: 3.6 × 1.7, z -1.6…1.9.
  const body = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.7, 3.6), hullWhite);
  body.position.set(0, 1.95, 0.15);
  g.add(body);

  // Estrechamiento a proa: 2.6 × 1.4, z 1.8…3.7.
  const nose = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.4, 2.0), hullWhite);
  nose.position.set(0, 1.8, 2.75);
  g.add(nose);

  // Corona superior: 2.2 × 0.5, z -1.6…1.5.
  const crown = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.5, 3.2), hullWhite);
  crown.position.set(0, 3.0, -0.05);
  g.add(crown);

  // Tapa: 1.2 × 0.35, z -1.0…0.5.
  const cap = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.35, 1.6), hullWhite);
  cap.position.set(0, 3.4, -0.25);
  g.add(cap);

  // Mástil sobre la tapa.
  const mast = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, 0.8, 8),
    engineMetal,
  );
  mast.position.set(0, 3.9, -0.2);
  g.add(mast);

  // Quilla oscura baja: 2.0 × 0.5, z -1.6…1.8.
  const keel = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.5, 3.5), bellyDark);
  keel.position.set(0, 0.95, 0.1);
  g.add(keel);

  return g;
}
