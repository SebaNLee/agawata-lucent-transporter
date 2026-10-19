import * as THREE from "three";
import { ConvexGeometry } from "three/examples/jsm/geometries/ConvexGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { hullWhitePrimary } from "../../materials/palette.js";
import { TURBINE_AXIS_Y, TURBINE_AXIS_Z, TURBINE_RADIUS, TURBINE_TILT_DEG } from "./turbine.js";

export const WING_TILT_DEG = TURBINE_TILT_DEG; // TODO en agawata.ts
export const WING_UNDER_Y = 2; // TODO en agawata.ts
const PLATE_DEPTH = 0.16; // TODO en agawata.ts
export const ROTOR_X = 3.5; // TODO en agawata.ts
export const ROTOR_Z = -1; // TODO en agawata.ts
export const ROTOR_MOUNT_Y = WING_UNDER_Y + PLATE_DEPTH / 2; // TODO en agawata.ts
const TIP_X = 4.8;
const TIP_HINGE_Y = 2.1;
const TIP_TILT_DEG = -8;
const TH = (WING_TILT_DEG * Math.PI) / 180;
const AXIS_X = new THREE.Vector3(1, 0, 0);
const REF_Z = 0.35;

function wingTiltPosition(): THREE.Vector3 {
  const n = new THREE.Vector3(0, Math.cos(TH), Math.sin(TH));
  const axisPoint = new THREE.Vector3(0, TURBINE_AXIS_Y, TURBINE_AXIS_Z);
  const planeOffset = axisPoint.dot(n) + TURBINE_RADIUS;
  const refLocal = new THREE.Vector3(0, WING_UNDER_Y, REF_Z);
  const refTarget = new THREE.Vector3(0, (planeOffset - REF_Z * n.z) / n.y, REF_Z);
  return refTarget.sub(refLocal.applyAxisAngle(AXIS_X, TH));
}

export function wingRotorMount(): { y: number; z: number } {
  const p = new THREE.Vector3(ROTOR_X, ROTOR_MOUNT_Y, ROTOR_Z).applyAxisAngle(AXIS_X, TH).add(wingTiltPosition());
  return { y: p.y, z: p.z };
}

export function buildWing(side: 1 | -1): THREE.Group {
  const g = new THREE.Group();
  g.name = side > 0 ? "wingR" : "wingL";

  const tilt = new THREE.Group();
  tilt.name = "tilt";
  tilt.rotation.x = TH;
  tilt.position.copy(wingTiltPosition());
  g.add(tilt);

  const toV3 = (ring: Array<Array<number>>, x: number): Array<THREE.Vector3> =>
    ring.map(([z, y]) => new THREE.Vector3(x, y, z)); // TODO modularizar

  const buildWingMain = (): THREE.BufferGeometry => {
    const M0 = [
      [-0.8, 2.05],
      [-1, 2.05],
      [3.2, 2.05],
      [3.3, 2.05],
      [3.2, 1.95],
    ];
    const M1 = [
      [-1, 2],
      [-1, 2.1],
      [3.2, 2.1],
      [3.3, 2],
      [3.2, 1.9],
    ];
    const M2 = [
      [-0.45, 2],
      [-0.45, 2.1],
      [3.2, 2.1],
      [3.3, 2],
      [3.2, 1.9],
    ];
    const M3 = [
      [-0.09, 2],
      [-0.09, 2.1],
      [2.8, 2.1],
      [2.9, 2],
      [2.8, 1.9],
    ];
    const M4 = [
      [0.04, 2],
      [0.04, 2.1],
      [2.35, 2.1],
      [2.4, 2],
      [2.35, 1.8],
    ];
    const M5 = [
      [-0.09, 2],
      [-0.09, 2.1],
      [2.35, 2.1],
      [2.4, 2],
      [2.1, 1.8],
    ];
    const M6 = [
      [-0.45, 2],
      [-0.45, 2.1],
      [2.35, 2.1],
      [2.4, 2],
      [2.1, 1.75],
    ];
    const M7 = [
      [-1, 2],
      [-1, 2.1],
      [2.35, 2.1],
      [2.4, 2],
      [2.1, 1.75],
    ];
    const M8 = [
      [-0.8, 2],
      [-1, 2.1],
      [2.35, 2.1],
      [2.4, 2],
      [2.1, 1.75],
    ];
    return mergeGeometries(
      [
        new ConvexGeometry([...toV3(M0, 2.1), ...toV3(M1, 2.15)]),
        new ConvexGeometry([...toV3(M1, 2.15), ...toV3(M2, 2.6)]),
        new ConvexGeometry([...toV3(M2, 2.6), ...toV3(M3, 3)]),
        new ConvexGeometry([...toV3(M3, 3), ...toV3(M4, 3.5)]),
        new ConvexGeometry([...toV3(M4, 3.5), ...toV3(M5, 4)]),
        new ConvexGeometry([...toV3(M5, 4), ...toV3(M6, 4.4)]),
        new ConvexGeometry([...toV3(M6, 4.4), ...toV3(M7, 4.55)]),
        new ConvexGeometry([...toV3(M7, 4.55), ...toV3(M8, 4.8)]),
      ],
      false,
    )!;
  };

  const buildWingTip = (): THREE.BufferGeometry => {
    const T0 = [
      [-0.8, -0.1],
      [-1, 0],
      [2.35, 0],
      [2.4, -0.1],
      [2.1, -0.35],
    ];
    const T1 = [
      [-0.8, -0.1],
      [-1, 0],
      [1.85, 0],
      [1.9, -0.1],
      [1.6, -0.35],
    ];
    const T2 = [
      [-0.8, -0.1],
      [-1, -0.05],
      [0.65, -0.05],
      [0.7, -0.15],
      [0.4, -0.3],
    ];
    return mergeGeometries(
      [
        new ConvexGeometry([...toV3(T0, 0), ...toV3(T1, 0.7)]),
        new ConvexGeometry([...toV3(T1, 0.7), ...toV3(T2, 1.65)]),
      ],
      false,
    )!;
  };

  const tipTilt = new THREE.Group();
  tipTilt.name = "tipTilt";
  tipTilt.position.set(TIP_X, TIP_HINGE_Y, 0);
  tipTilt.rotation.z = (TIP_TILT_DEG * Math.PI) / 180;
  tilt.add(tipTilt);

  tilt.add(new THREE.Mesh(buildWingMain(), hullWhitePrimary));
  tipTilt.add(new THREE.Mesh(buildWingTip(), hullWhitePrimary));

  if (side < 0) g.scale.x = -1;
  return g;
}
