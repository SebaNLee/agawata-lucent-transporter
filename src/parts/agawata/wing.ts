import * as THREE from "three";
import { bodyGreyPrimary, bodyWhiteSecondary, glowMarkerAmber } from "../agawata.js";

// Rotor (referencia de acople): cx=±3.7, cz=-1.8, radio exterior ~1.01 (ducto a 1/3×1.7).
// El ala termina en la línea del centro del rotor (z=-1.8) con una media
// caña frontal R=1.06: el rotor entra por la parte trasera del ala.
const ROTOR_X = 3.7;
const ROTOR_Z = -1.8;
const SLOT_R = 1.06;

type XZ = [number, number];

/** Muestrea un arco en planta XZ: ángulos mundo 0=E, 90°=proa(+Z). */
function arcXZ(cx: number, cz: number, r: number, a0: number, a1: number, n: number): XZ[] {
  const pts: XZ[] = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    pts.push([cx + r * Math.cos(a), cz + r * Math.sin(a)]);
  }
  return pts;
}

/** Extruye una planta XZ como losa horizontal (convención shapeY=-z). */
function slabFromOutline(outline: XZ[], yBase: number, depth: number, bevel: number): THREE.BufferGeometry {
  // Asegura CCW en plano shape (x, -z) para paredes con normales hacia afuera.
  let pts = outline;
  let area = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x0, z0] = pts[i];
    const [x1, z1] = pts[(i + 1) % pts.length];
    area += x0 * -z1 - x1 * -z0;
  }
  if (area < 0) pts = [...pts].reverse();

  const shape = new THREE.Shape();
  shape.moveTo(pts[0][0], -pts[0][1]);
  for (let i = 1; i < pts.length; i++) shape.lineTo(pts[i][0], -pts[i][1]);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    steps: 1,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, yBase, 0);
  return geo;
}

/**
 * Ala en tres placas: principal (planta con media caña en el borde de fuga)
 * + bisel de ataque con droop de ~5° + puntera con diedro negativo de 8°
 * (puntas hacia abajo) a partir de x=4.9. El rotor queda embutido en
 * la muesca trasera, con la mitad delantera rodeada y la popa expuesta.
 * Se construye el lado derecho y se espeja con scale.x=-1 para el izquierdo.
 */
export function buildWing(side: 1 | -1): THREE.Group {
  const g = new THREE.Group();
  g.name = side > 0 ? "wingR" : "wingL";

  // Tilt general del conjunto ala+rotor: 6° morro abajo sobre el eje
  // paralelo a X que pasa por el centro del rotor (y=2.51, z=-1.8).
  // El rotor usa el mismo eje: el movimiento es rígido y la muesca
  // sigue concéntrica con el ducto.
  const TILT_DEG = 6;
  const PIVOT_Y = 2.51;
  const PIVOT_Z = -1.8;
  const th = (TILT_DEG * Math.PI) / 180;
  const tilt = new THREE.Group();
  tilt.name = "tilt";
  tilt.rotation.x = th;
  tilt.position.set(
    0,
    PIVOT_Y - (PIVOT_Y * Math.cos(th) - PIVOT_Z * Math.sin(th)),
    PIVOT_Z - (PIVOT_Y * Math.sin(th) + PIVOT_Z * Math.cos(th)),
  );
  g.add(tilt);

  const LE_SLOPE = (1.3 - 2.5) / (5.9 - 1.5);
  const leAt = (x: number): number => 2.5 + (x - 1.5) * LE_SLOPE;
  const BREAK_X = 4.9;

  // Media caña frontal: 0°(E)→180°(W) por proa, ápice en (3.7, -0.74).
  const arcFront = arcXZ(ROTOR_X, ROTOR_Z, SLOT_R, 0, Math.PI, 24);
  const E: XZ = [ROTOR_X + SLOT_R, ROTOR_Z];
  const W: XZ = [ROTOR_X - SLOT_R, ROTOR_Z];

  // Placa principal (panel interno): morro + faldones hasta la línea del
  // rotor + muesca. Llega a x=5.0 para solapar 0.1 con la puntera.
  const mainOutline: XZ[] = [[1.5, 2.5], [5.0, leAt(5.0)], [5.0, -1.8], E, ...arcFront.slice(1, -1), W, [1.5, -1.8]];
  const mainGeo = slabFromOutline(mainOutline, 1.95, 0.16, 0.035);
  tilt.add(new THREE.Mesh(mainGeo, bodyWhiteSecondary));

  // Puntera: placa aparte con diedro negativo (cae ~0.14 en la punta).
  const tipOutline: XZ[] = [
    [BREAK_X, leAt(BREAK_X)],
    [5.9, 1.3],
    [5.9, -1.8],
    [BREAK_X, -1.8],
  ];
  const tipGeo = slabFromOutline(tipOutline, 1.95, 0.16, 0.035);
  tipGeo.translate(-BREAK_X, -2.03, 0);
  tipGeo.rotateZ((-8 * Math.PI) / 180);
  tipGeo.translate(BREAK_X, 2.03, 0);
  tilt.add(new THREE.Mesh(tipGeo, bodyWhiteSecondary));

  // Placa de bisel: banda del borde de ataque (solo panel interno, termina
  // en el quiebre) con droop de 5° articulado en su borde trasero.
  const bevelOutline: XZ[] = [
    [1.5, 2.5],
    [BREAK_X, leAt(BREAK_X)],
    [BREAK_X, leAt(BREAK_X) - 0.35],
    [1.5, 2.15],
  ];
  const bevelGeo = slabFromOutline(bevelOutline, 1.96, 0.2, 0.03);
  {
    const pos = bevelGeo.getAttribute("position");
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const zLE = leAt(x);
      const hinge = zLE - 0.35;
      const over = Math.max(0, z - hinge);
      pos.setY(i, pos.getY(i) - over * Math.tan((5 * Math.PI) / 180));
    }
    pos.needsUpdate = true;
    bevelGeo.computeVertexNormals();
  }
  tilt.add(new THREE.Mesh(bevelGeo, bodyGreyPrimary));

  // Tacos de anclaje sobre el paño interno + luz de puntera (baja con el diedro).
  const tackGeo = new THREE.BoxGeometry(0.3, 0.08, 0.12);
  for (const [tx, tz] of [
    [2.2, 1.6],
    [4.2, 1.2],
  ] as Array<[number, number]>) {
    const tack = new THREE.Mesh(tackGeo, bodyGreyPrimary);
    tack.position.set(tx, 2.16, tz);
    tack.rotation.y = -0.27;
    tilt.add(tack);
  }
  const tipLight = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), glowMarkerAmber);
  tipLight.position.set(5.69, 2.07, 0.15);
  tilt.add(tipLight);

  if (side < 0) g.scale.x = -1;
  return g;
}
