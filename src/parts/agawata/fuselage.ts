import * as THREE from "three";
import { ConvexGeometry } from "three/examples/jsm/geometries/ConvexGeometry.js";
import { bellyDark, hullWhite } from "../agawata.js";

/**
 * Casco por secciones: rectángulos en XY (ancho × alto) apilados a lo largo
 * de Z, de canto vivo. Tramos solapados 0.1 para no dejar gaps.
 */
export function buildFuselage(): THREE.Group {
  const g = new THREE.Group();
  g.name = "fuselage";

  const NOSE_LEN = 1.6;
  const NOSE_MID_LEN = 1.1;
  const FRONT_LEN = 1.9;
  const BACK_LEN = 1.9;
  const TAIL_LEN = 2.2;

  // TODO check
  // Ancla absoluta: mitad delantera del cuerpo medio (3.6 × 1.7).
  const frontMesh = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 1.7, FRONT_LEN),
    hullWhite,
  );
  frontMesh.position.set(0, 1.95, 1.0);
  g.add(frontMesh);

  const B0 = [0, 1.3];
  const B1 = [0.7, 1.3];
  const B2 = [1.2, 1.1];
  const B3 = [1.1, -1.2];
  const B4 = [0, -1.2];
  const noseBackLayer = [
    B0,
    B1,
    B2,
    B3,
    B4,
    [-B3[0], B3[1]],
    [-B2[0], B2[1]],
    [-B1[0], B1[1]],
  ];
  const M0 = [0, 1.1];
  const M1 = [0.7, 1.1];
  const M2 = [1.3, 0.7];
  const M3 = [0.9, -1.2];
  const M4 = [0, -1.2];
  const noseMidLayer = [
    M0,
    M1,
    M2,
    M3,
    M4,
    [-M3[0], M3[1]],
    [-M2[0], M2[1]],
    [-M1[0], M1[1]],
  ];
  const T0 = [0, 0.3];
  const T1 = [0.8, 0.3];
  const noseTipLayer = [T0, T1, [-T1[0], T1[1]]];
  const toV3 = (pts: Array<Array<number>>, z: number): Array<THREE.Vector3> =>
    pts.map(([x, y]) => new THREE.Vector3(x, y, z));
  const noseGeo = new ConvexGeometry([
    ...toV3(noseBackLayer, 0),
    ...toV3(noseMidLayer, NOSE_MID_LEN),
    ...toV3(noseTipLayer, NOSE_LEN),
  ]);
  const noseMesh = new THREE.Mesh(noseGeo, hullWhite);
  noseMesh.position.set(0, -0.15, FRONT_LEN / 2);
  frontMesh.add(noseMesh);

  // TODO check
  // Mitad trasera del cuerpo medio (3.6 × 1.7): hija de frontMesh, hacia -Z.
  const backMesh = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 1.7, BACK_LEN),
    hullWhite,
  );
  backMesh.position.set(0, 0, -(FRONT_LEN / 2 + BACK_LEN / 2));
  frontMesh.add(backMesh);

  // TODO check
  // Base ancha de popa (4.4 × 1.5): hija de backMesh, hacia -Z.
  const tailMesh = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 1.5, TAIL_LEN),
    hullWhite,
  );
  tailMesh.position.set(0, -0.1, -(BACK_LEN / 2 + TAIL_LEN / 2));
  backMesh.add(tailMesh);

  // TODO modularizar tren de aterrizaje
  // Quilla oscura baja (2.0 × 0.5): hija de frontMesh, debajo.
  const keelMesh = new THREE.Mesh(
    new THREE.BoxGeometry(2.0, 0.5, 3.5),
    bellyDark,
  );
  keelMesh.position.set(0, -1.0, -0.9);
  frontMesh.add(keelMesh);

  return g;
}
