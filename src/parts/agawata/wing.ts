import * as THREE from "three";
import { hullWhite } from "../agawata.js";

/** Ala delta: raíz cuerda 5.4, punta cuerda 3.0. La punta queda por fuera del fan. */
export function buildWing(side: 1 | -1): THREE.Group {
  const g = new THREE.Group();
  g.name = side > 0 ? "wingR" : "wingL";
  const r = 1.8;
  const t = 5.8;
  const outline: Array<[number, number]> =
    side > 0
      ? [
          [r, 2.4],
          [t, 1.2],
          [t, -1.8],
          [r, -3.0],
        ]
      : [
          [-r, 2.4],
          [-r, -3.0],
          [-t, -1.8],
          [-t, 1.2],
        ];

  // Losa horizontal a partir de su planta XZ, sin espejar.
  const shape = new THREE.Shape();
  shape.moveTo(outline[0][0], -outline[0][1]);
  for (let i = 1; i < outline.length; i++) {
    shape.lineTo(outline[i][0], -outline[i][1]);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.18,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 1,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, 1.95, 0);
  g.add(new THREE.Mesh(geo, hullWhite));
  return g;
}
