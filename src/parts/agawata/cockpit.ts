import * as THREE from "three";
import { glassCanopyPrimary, bodyWhitePrimary } from "../agawata.js";

/**
 * Silueta frontal del visor (técnica "P maciza": contorno cerrado sin
 * agujeros). Rectángulo de laterales rectos, esquinas redondeadas y borde
 * inferior con curva hacia abajo al centro. k expande el contorno.
 */
function glassOutline(k = 1): THREE.Shape {
  const w = 0.95 * k; // semiancho
  const top = 2.7;
  const bs = 1.35; // borde inferior en los laterales
  const bc = 1.12; // borde inferior al centro (curva hacia abajo)
  const rt = 0.35;
  const rb = 0.25;
  const s = new THREE.Shape();
  s.moveTo(-w + rb, bs);
  s.quadraticCurveTo(0, bc - 0.12, w - rb, bs);
  s.absarc(w - rb, bs + rb, rb, -Math.PI / 2, 0, false);
  s.lineTo(w, top - rt);
  s.absarc(w - rt, top - rt, rt, 0, Math.PI / 2, false);
  s.lineTo(-w + rt, top);
  s.absarc(-w + rt, top - rt, rt, Math.PI / 2, Math.PI, false);
  s.lineTo(-w, bs + rb);
  s.absarc(-w + rb, bs + rb, rb, Math.PI, Math.PI * 1.5, false);
  s.closePath();
  return s;
}

/** Cabina de proa: visor extruido de su silueta + marco + morro bajo. */
export function buildCockpit(): THREE.Group {
  const g = new THREE.Group();
  g.name = "cockpit";

  // Vidrio: silueta frontal extruida hacia atrás, fondo enterrado en el morro.
  const glassGeo = new THREE.ExtrudeGeometry(glassOutline(1), {
    depth: 1.1,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 1,
  });
  const glass = new THREE.Mesh(glassGeo, glassCanopyPrimary);
  glass.position.set(0, 0, 2.6);
  g.add(glass);

  // Marco: misma silueta expandida (~1.1 sobre su centro), fina y detrás del
  // frente del vidrio: asoma como borde perimetral blanco.
  const frameGeo = new THREE.ExtrudeGeometry(glassOutline(1), {
    depth: 0.25,
    bevelEnabled: false,
  });
  frameGeo.scale(1.1, 1.1, 1);
  frameGeo.translate(0, 1.9 * (1 - 1.1), 0);
  const frame = new THREE.Mesh(frameGeo, bodyWhitePrimary);
  frame.position.set(0, 0, 3.3);
  g.add(frame);

  return g;
}
