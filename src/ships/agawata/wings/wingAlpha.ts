import * as THREE from "three";
import { ConvexGeometry } from "three/examples/jsm/geometries/ConvexGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { hullWhitePrimary } from "../../materials/surfaces.js";
import type { PartVariant, Side } from "../../core/types.js";
import type { WingParams } from "../../core/params.js";
import { pointsAtX } from "../../geometry/points.js";
import { buildRotor } from "./rotor.js";
import { WING_TILT_RAD, ROTOR_X, ROTOR_MOUNT_Y, ROTOR_Z, tiltPosition } from "./config.js";
import { PLANFORM_SCALE_ANCHOR, WING_TOP_Y, applyPlanformScale } from "./planform.js";

const TIP_X = 4.8;
const TIP_HINGE_Y = 2.1;
const TIP_TILT_DEG = -8;

function buildWingGeometry(): THREE.Group {
  const g = new THREE.Group();

  const tilt = new THREE.Group();
  tilt.name = "tilt";
  tilt.rotation.x = WING_TILT_RAD;
  tilt.position.copy(tiltPosition());
  g.add(tilt);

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
        new ConvexGeometry([...pointsAtX(M0, 2.1), ...pointsAtX(M1, 2.15)]),
        new ConvexGeometry([...pointsAtX(M1, 2.15), ...pointsAtX(M2, 2.6)]),
        new ConvexGeometry([...pointsAtX(M2, 2.6), ...pointsAtX(M3, 3)]),
        new ConvexGeometry([...pointsAtX(M3, 3), ...pointsAtX(M4, 3.5)]),
        new ConvexGeometry([...pointsAtX(M4, 3.5), ...pointsAtX(M5, 4)]),
        new ConvexGeometry([...pointsAtX(M5, 4), ...pointsAtX(M6, 4.4)]),
        new ConvexGeometry([...pointsAtX(M6, 4.4), ...pointsAtX(M7, 4.55)]),
        new ConvexGeometry([...pointsAtX(M7, 4.55), ...pointsAtX(M8, 4.8)]),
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
        new ConvexGeometry([...pointsAtX(T0, 0), ...pointsAtX(T1, 0.7)]),
        new ConvexGeometry([...pointsAtX(T1, 0.7), ...pointsAtX(T2, 1.65)]),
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

  return g;
}

export function buildWingAlpha(side: Side): THREE.Group {
  const g = new THREE.Group();
  g.name = side > 0 ? "wingR" : "wingL";

  const wing = buildWingGeometry();
  wing.name = "wingSurface";

  const tiltPos = tiltPosition();
  const rotorMount = new THREE.Vector3(ROTOR_X, ROTOR_MOUNT_Y, ROTOR_Z)
    .applyAxisAngle(new THREE.Vector3(1, 0, 0), WING_TILT_RAD)
    .add(tiltPos);

  const rotor = buildRotor(1, { y: rotorMount.y, z: rotorMount.z });
  rotor.name = side > 0 ? "rotorR" : "rotorL";

  const planform = new THREE.Group();
  planform.name = "wingPlanform";
  planform.add(wing, rotor);

  const anchor = new THREE.Vector3(PLANFORM_SCALE_ANCHOR[0], WING_TOP_Y, PLANFORM_SCALE_ANCHOR[1])
    .applyAxisAngle(new THREE.Vector3(1, 0, 0), WING_TILT_RAD)
    .add(tiltPos);
  applyPlanformScale(planform, anchor.x, anchor.z);

  const mirror = new THREE.Group();
  mirror.name = "wingMirror";
  if (side < 0) {
    mirror.scale.x = -1;
  }
  mirror.add(planform);
  g.add(mirror);

  return g;
}

export const wingAlpha: PartVariant<WingParams> = {
  weaponMountPoints: [
    { node: "tilt", position: [4.8, 2, 2.4] },
    { node: "tipTilt", position: [1.65, -0.15, 0.7] },
  ],
  build: (_params, context) => buildWingAlpha(context.side),
};
