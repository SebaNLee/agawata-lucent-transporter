import * as THREE from "three";
import { ConvexGeometry } from "three/examples/jsm/geometries/ConvexGeometry.js";

// Utilidades de "chapa plegada": sólidos con los bordes cortados a 45°.
//
// No se esculpen las caras a mano: se toma la envolvente convexa de la primitiva
// con las esquinas cortadas por planos a 45°. Eso deja caras planas, biseles de
// 45° sobre todas las aristas y triángulos en las esquinas, que es exactamente
// el look buscado para las columnas y vigas del hangar.

/**
 * Caja rectangular con los 12 bordes biselados a 45°.
 * Resultado: 6 caras + 12 biseles + 8 triángulos de esquina.
 */
export function chamferedBox(width: number, height: number, depth: number, chamfer = 0.3): THREE.BufferGeometry {
  const hx = width / 2;
  const hy = height / 2;
  const hz = depth / 2;
  const c = Math.min(chamfer, hx * 0.98, hy * 0.98, hz * 0.98);

  if (c <= 1e-4) {
    return new THREE.BoxGeometry(width, height, depth);
  }

  const points: THREE.Vector3[] = [];
  for (const sx of [1, -1]) {
    for (const sy of [1, -1]) {
      for (const sz of [1, -1]) {
        // cada esquina se reemplaza por 3 puntos, uno por eje desplazado
        points.push(
          new THREE.Vector3(sx * (hx - c), sy * hy, sz * hz),
          new THREE.Vector3(sx * hx, sy * (hy - c), sz * hz),
          new THREE.Vector3(sx * hx, sy * hy, sz * (hz - c)),
        );
      }
    }
  }

  return new ConvexGeometry(points);
}
