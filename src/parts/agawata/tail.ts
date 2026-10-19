import * as THREE from "three";
import { ConvexGeometry } from "three/examples/jsm/geometries/ConvexGeometry.js";
import {
  bodyBellyDark,
  bodyGreyPrimary,
  bodyWhitePrimary,
  bodyWhiteSecondary,
  engineDuctPrimary,
  engineDuctSecondary,
  engineIntakeBlack,
  engineMetalSecondary,
} from "../../materials/palette.js";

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
  const boomMesh = new THREE.Mesh(boomGeo, bodyWhitePrimary);
  g.add(boomMesh);

  // tail tip
  const tailTipGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.6, 24, 1, false, Math.PI / 2, Math.PI);
  const tailTipMesh = new THREE.Mesh(tailTipGeo, bodyWhitePrimary);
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
  const roofMesh = new THREE.Mesh(roofGeo, bodyGreyPrimary);
  g.add(roofMesh);

  // roof tip
  const roofTipGeo = new THREE.CylinderGeometry(0.4, 0.5, 0.1, 24, 1, false, Math.PI / 2, Math.PI);
  const roofTipMesh = new THREE.Mesh(roofTipGeo, bodyGreyPrimary);
  roofTipMesh.position.set(0, 2.95, -4.2);
  g.add(roofTipMesh);

  // dog-tag top antenna
  const TAG_W = 0.252;
  const TAG_L = 0.6;
  const TAG_H = 0.1;
  const tagShape = new THREE.Shape();
  tagShape.moveTo(-TAG_W, 0);
  tagShape.lineTo(-TAG_W, TAG_L);
  tagShape.absarc(0, TAG_L, TAG_W, Math.PI, 0, true);
  tagShape.lineTo(TAG_W, 0);
  tagShape.absarc(0, 0, TAG_W, 0, Math.PI, true);
  tagShape.closePath();
  const tagGeo = new THREE.ExtrudeGeometry(tagShape, {
    depth: TAG_H,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 1,
  });
  tagGeo.rotateX(-Math.PI / 2);
  const tagMesh = new THREE.Mesh(tagGeo, bodyWhiteSecondary);
  tagMesh.position.set(0, 2.95, -3.1);
  g.add(tagMesh);

  // dog-tag antennas and decor
  const TAG_TOP = 3.07;
  const antenna = (x: number, z: number, h: number): void => {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.05, 12), engineDuctSecondary);
    base.position.set(x, TAG_TOP + 0.06, z);
    g.add(base);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, h, 10), engineMetalSecondary);
    pole.position.set(x, TAG_TOP + 0.05 + h / 2, z);
    g.add(pole);
  };
  antenna(-0.13, -3, 0.3);
  antenna(-0.11, -3.1, 0.4);
  const flapShape = new THREE.Shape();
  flapShape.moveTo(-3.42, 3.07);
  flapShape.lineTo(-3.56, 3.07);
  flapShape.lineTo(-3.52, 3.2);
  flapShape.lineTo(-3.46, 3.2);
  flapShape.closePath();
  const flapGeo = new THREE.ExtrudeGeometry(flapShape, { depth: 0.03, bevelEnabled: false });
  flapGeo.rotateY(-Math.PI / 2);
  const flap = new THREE.Mesh(flapGeo, engineDuctPrimary);
  flap.position.set(0.15, 0, 0.3);
  g.add(flap);

  // vertical exhaust
  const exhaustGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.12, 0.0),
      new THREE.Vector2(0.12, 0.18),
      new THREE.Vector2(0.1, 0.18),
      new THREE.Vector2(0.1, 0.21),
      new THREE.Vector2(0.12, 0.21),
      new THREE.Vector2(0.12, 0.25),
      new THREE.Vector2(0, 0.25),
    ],
    24,
  );
  const exhaust = new THREE.Mesh(exhaustGeo, engineMetalSecondary);
  exhaust.position.set(0.2, 2.9, -4.55);
  g.add(exhaust);
  const exhaustCap = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.04, 20), engineIntakeBlack);
  exhaustCap.position.set(0.2, 3.17, -4.55);
  g.add(exhaustCap);

  // tip flaps
  const addFin = (pos: [number, number, number], ry: number, antenna = true): void => {
    const finGroup = new THREE.Group();
    finGroup.position.set(...pos);
    finGroup.rotation.y = ry;
    g.add(finGroup);
    const finShape = new THREE.Shape();
    finShape.moveTo(-0.19, 0.19);
    finShape.lineTo(0.19, 0.19);
    finShape.lineTo(0.19, -0.19);
    finShape.closePath();
    const finGeo = new THREE.ExtrudeGeometry(finShape, { depth: 0.05, bevelEnabled: false });
    finGeo.rotateY(-Math.PI / 2);
    finGeo.translate(0.025, 0, 0);
    const fin = new THREE.Mesh(finGeo, bodyBellyDark);
    finGroup.add(fin);
    const mastBase = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.1, 12), engineDuctSecondary);
    mastBase.position.set(0, 0.15, -0.15);
    finGroup.add(mastBase);
    if (antenna) {
      const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 8), engineMetalSecondary);
      antenna.position.set(0, 0.35, -0.15);
      finGroup.add(antenna);
    }
  };
  addFin([-0.45, 2.5, -4.75], (Math.PI * 2) / 7, false);
  addFin([-0.2, 2.5, -4.85], (Math.PI * 1) / 6, true);
  addFin([0.4, 2.5, -4.75], (-Math.PI * 1) / 5, false);

  // tail side Y fins
  const sideFinPointsSlab = (shape: THREE.Shape, yBase: number, t: number): THREE.BufferGeometry => {
    const geo = new THREE.ExtrudeGeometry(shape, { depth: t, bevelEnabled: false, curveSegments: 16 });
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, yBase, 0);
    return geo;
  };
  const sideFinRectSlab = (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    yBase: number,
    t: number,
  ): THREE.BufferGeometry =>
    sideFinPointsSlab(
      new THREE.Shape([
        new THREE.Vector2(x0, y0),
        new THREE.Vector2(x1, y0),
        new THREE.Vector2(x1, y1),
        new THREE.Vector2(x0, y1),
      ]),
      yBase,
      t,
    );
  const buildFinSide = (): THREE.Group => {
    const s = new THREE.Group();
    s.name = "tailFinR";

    s.add(new THREE.Mesh(sideFinRectSlab(0.45, 2.95, 0.95, 3.55, 2.5, 0.0533), bodyGreyPrimary));

    const up = new THREE.Mesh(sideFinRectSlab(0, 2.95, 0.25, 3.55, 0, 0.0533), bodyGreyPrimary);
    up.position.set(0.95, 2.5, 0);
    up.rotation.z = 0.69813;
    s.add(up);

    const upperFin = new THREE.Shape();
    upperFin.moveTo(0, 2.75);
    upperFin.lineTo(0.45, 3.25);
    upperFin.lineTo(0.45, 3.95);
    upperFin.lineTo(0, 3.75);
    upperFin.closePath();
    const upper = new THREE.Mesh(sideFinPointsSlab(upperFin, 0, 0.05), bodyWhiteSecondary);
    upper.position.set(1.14151, 2.6607, 0);
    upper.rotation.z = 1.22173;
    s.add(upper);

    const lowerFin = new THREE.Shape();
    lowerFin.moveTo(0, 2.75);
    lowerFin.lineTo(0.7, 3.55);
    lowerFin.lineTo(0.75, 4.15);
    lowerFin.lineTo(0, 3.75);
    lowerFin.closePath();
    const lower = new THREE.Mesh(sideFinPointsSlab(lowerFin, 0, 0.05), bodyWhiteSecondary);
    lower.position.set(1.09151, 2.6807, 0);
    lower.rotation.z = -1.0472;
    s.add(lower);

    return s;
  };
  const finR = buildFinSide();
  g.add(finR);
  const finL = finR.clone();
  finL.name = "tailFinL";
  finL.scale.x = -1;
  g.add(finL);

  return g;
}
