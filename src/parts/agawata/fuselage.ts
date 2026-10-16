import * as THREE from "three";
import { ConvexGeometry } from "three/examples/jsm/geometries/ConvexGeometry.js";
import { bellyDark, hullWhite } from "../agawata.js";

export function buildFuselage(): THREE.Group {
  const g = new THREE.Group();
  g.name = "fuselage";

  const NOSE_LEN = 1.6;
  const NOSE_MID_LEN = 1.1;
  const FRONT_LEN = 0.8;
  const BACK_LEN = 0.8;
  const TAIL_LEN = 1.7;

  const toV3 = (pts: Array<Array<number>>, z: number): Array<THREE.Vector3> =>
    pts.map(([x, y]) => new THREE.Vector3(x, y, z));

  // main anchor point for fuselage is "front" (from front to back: "nose", "front", "back", "tail")
  // notation:  <F front | N nose | B back | T tail><ringNumber><pointNumber>

  // front
  const F00 = [0, 1.1];
  const F01 = [1, 1.1];
  const F02 = [1.5, 0.7];
  const F03 = [1.3, -1.1];
  const F04 = [0, -1.1];
  const frontRing0 = [
    F00,
    F01,
    F02,
    F03,
    F04,
    [-F03[0], F03[1]],
    [-F02[0], F02[1]],
    [-F01[0], F01[1]],
  ];
  const F20 = [0, 1.2];
  const F21 = [1, 1.2];
  const F22 = [1.5, 0.8];
  const F23 = [1.3, -1.2];
  const F24 = [0, -1.2];
  const frontRing1 = [
    F20,
    F21,
    F22,
    F23,
    F24,
    [-F23[0], F23[1]],
    [-F22[0], F22[1]],
    [-F21[0], F21[1]],
  ];
  const frontGeo = new ConvexGeometry([
    ...toV3(frontRing0, -FRONT_LEN / 2),
    ...toV3(frontRing1, FRONT_LEN / 2),
  ]);
  const frontMesh = new THREE.Mesh(frontGeo, hullWhite);
  frontMesh.position.set(0, 1.95, 1.0);
  g.add(frontMesh);

  // nose
  const N00 = [0, 1.2];
  const N01 = [0.9, 1.2];
  const N02 = [1.4, 0.9];
  const N03 = [1.3, -1];
  const N04 = [0, -1];
  const noseRing0 = [
    N00,
    N01,
    N02,
    N03,
    N04,
    [-N03[0], N03[1]],
    [-N02[0], N02[1]],
    [-N01[0], N01[1]],
  ];
  const N10 = [0, 0.95];
  const N11 = [0.9, 0.95];
  const N12 = [1.5, 0.5];
  const N13 = [1.1, -1];
  const N14 = [0, -1];
  const noseRing1 = [
    N10,
    N11,
    N12,
    N13,
    N14,
    [-N13[0], N13[1]],
    [-N12[0], N12[1]],
    [-N11[0], N11[1]],
  ];
  const N20 = [0, 0.1];
  const N21 = [1, 0.1];
  const noseRing2 = [N20, N21, [-N21[0], N21[1]]];
  const noseGeo = new ConvexGeometry([
    ...toV3(noseRing0, 0),
    ...toV3(noseRing1, NOSE_MID_LEN),
    ...toV3(noseRing2, NOSE_LEN),
  ]);
  const noseMesh = new THREE.Mesh(noseGeo, hullWhite);
  noseMesh.position.set(0, -0.2, FRONT_LEN / 2);
  frontMesh.add(noseMesh);

  // back
  const B00 = [0, 1.05];
  const B01 = [1, 1.05];
  const B02 = [1.2, 0.8];
  const B03 = [1.2, -0.8];
  const B04 = [0, -0.8];
  const backRing0 = [
    B00,
    B01,
    B02,
    B03,
    B04,
    [-B03[0], B03[1]],
    [-B02[0], B02[1]],
    [-B01[0], B01[1]],
  ];
  const B20 = [0, 1];
  const B21 = [1, 1];
  const B22 = [1.5, 0.7];
  const B23 = [1.3, -1.1];
  const B24 = [0, -1.1];
  const backRing1 = [
    B20,
    B21,
    B22,
    B23,
    B24,
    [-B23[0], B23[1]],
    [-B22[0], B22[1]],
    [-B21[0], B21[1]],
  ];
  const backGeo = new ConvexGeometry([
    ...toV3(backRing0, -BACK_LEN / 2),
    ...toV3(backRing1, BACK_LEN / 2),
  ]);
  const backMesh = new THREE.Mesh(backGeo, hullWhite);
  backMesh.position.set(0, 0, -(FRONT_LEN / 2 + BACK_LEN / 2));
  frontMesh.add(backMesh);

  // tail
  const T00 = [0, 0.4];
  const T01 = [0.9, 0.4];
  const T02 = [0.9, -0.5];
  const T03 = [1.1, -0.5];
  const tailRing0 = [T00, T01, T02, T03, [-T02[0], T02[1]], [-T01[0], T01[1]]];
  const T20 = [0, 0.95];
  const T21 = [0.9, 0.95];
  const T22 = [0.9, -0.5];
  const T23 = [0, -0.5];
  const tailRing1 = [T20, T21, T22, T23, [-T22[0], T22[1]], [-T21[0], T21[1]]];
  const tailGeo = new ConvexGeometry([
    ...toV3(tailRing0, -TAIL_LEN / 2),
    ...toV3(tailRing1, TAIL_LEN / 2),
  ]);
  const tailMesh = new THREE.Mesh(tailGeo, hullWhite);
  tailMesh.position.set(0, 0, -(BACK_LEN / 2 + TAIL_LEN / 2));
  backMesh.add(tailMesh);

  // TODO modularizar tren de aterrizaje
  // Quilla oscura baja (2.0 × 0.5): hija de frontMesh, debajo.
  const keelMesh = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.5, 3.5), bellyDark);
  keelMesh.position.set(0, -1.0, -0.9);
  frontMesh.add(keelMesh);

  return g;
}
