import * as THREE from "three";
import { ConvexGeometry } from "three/examples/jsm/geometries/ConvexGeometry.js";
import { hullWhite } from "../agawata.js";

export function buildTail(): THREE.Group {
  const g = new THREE.Group();
  g.name = "tail";

  const toV3 = (pts: Array<Array<number>>, z: number): Array<THREE.Vector3> =>
    pts.map(([x, y]) => new THREE.Vector3(x, y, z));

  // no main archon point
  // notation: <T tail | R roof><ringNumber><pointNumber>

  // tail
  const T00 = [0, 2.6];
  const T01 = [0.55, 2.6];
  const T02 = [0.55, 1.1];
  const T03 = [0, 1.1];
  const boomRing0 = [T00, T01, T02, T03, [-T02[0], T02[1]], [-T01[0], T01[1]]];
  const T20 = [0, 2.9];
  const T21 = [0.55, 2.9];
  const T22 = [0.55, 2.3];
  const T23 = [0, 2.3];
  const boomRing1 = [T20, T21, T22, T23, [-T22[0], T22[1]], [-T21[0], T21[1]]];
  const boomGeo = new ConvexGeometry([...toV3(boomRing0, -0.35), ...toV3(boomRing1, -4.2)]);
  const boomMesh = new THREE.Mesh(boomGeo, hullWhite);
  g.add(boomMesh);

  // tail tip
  const tailTipGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.6, 24, 1, false, Math.PI / 2, Math.PI);
  const tailTipMesh = new THREE.Mesh(tailTipGeo, hullWhite);
  tailTipMesh.position.set(0, 2.6, -4.2);
  g.add(tailTipMesh);

  // roof
  const R00 = [0, 2.7];
  const R01 = [0.4, 2.7];
  const R02 = [0.5, 2.6];
  const R03 = [0, 2.6];
  const roofRing0 = [R00, R01, R02, R03, [-R02[0], R02[1]], [-R01[0], R01[1]]];
  const R10 = [0, 2.95];
  const R11 = [0.3, 2.95];
  const R12 = [0.4, 2.7];
  const R13 = [0, 2.7];
  const roofRing1 = [R10, R11, R12, R13, [-R12[0], R12[1]], [-R11[0], R11[1]]];
  const R20 = [0, 3];
  const R21 = [0.35, 3];
  const R22 = [0.45, 2.9];
  const R23 = [0, 2.9];
  const roofRing2 = [R20, R21, R22, R23, [-R22[0], R22[1]], [-R21[0], R21[1]]];
  const R30 = [0, 3];
  const R31 = [0.4, 3];
  const R32 = [0.5, 2.9];
  const R33 = [0, 2.9];
  const roofRing3 = [R30, R31, R32, R33, [-R32[0], R32[1]], [-R31[0], R31[1]]];
  const roofGeo = new ConvexGeometry([
    ...toV3(roofRing0, -0.4),
    ...toV3(roofRing1, -2.8),
    ...toV3(roofRing2, -3.4),
    ...toV3(roofRing3, -4.2),
  ]);
  const roofMesh = new THREE.Mesh(roofGeo, hullWhite);
  g.add(roofMesh);

  // roof tip
  const roofTipGeo = new THREE.CylinderGeometry(0.4, 0.5, 0.1, 24, 1, false, Math.PI / 2, Math.PI);
  const roofTipMesh = new THREE.Mesh(roofTipGeo, hullWhite);
  roofTipMesh.position.set(0, 2.95, -4.2);
  g.add(roofTipMesh);

  return g;
}
