import * as THREE from "three";
import { ConvexGeometry } from "three/examples/jsm/geometries/ConvexGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { hullWhitePrimary } from "../../materials/surfaces.js";
import type { PartVariant, Side } from "../../core/types.js";
import type { WingParams } from "../../core/params.js";
import { pointsAtX } from "../../geometry/points.js";
import { buildWeaponAlphaCannon } from "../weapons/weaponAlpha.js";
import { buildRotor } from "./rotor.js";
import { WING_TILT_RAD, engineAlphaTiltPosition } from "./configs.js";

const TIP_X = 4.8;
const TIP_HINGE_Y = 2.1;
const TIP_TILT_DEG = -8;

// Puntos de montaje de armas: M8 en el ala principal y T2 en la punta móvil.
const WING_WEAPON_MOUNTS = [{ id: "M8", x: 4.8, y: 2, z: 2.4 }] as const;
const TIP_WEAPON_MOUNTS = [{ id: "T2", x: 1.65, y: -0.15, z: 0.7 }] as const;

function buildWeapons(
  name: string,
  mounts: ReadonlyArray<{ id: string; x: number; y: number; z: number }>,
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  for (const mount of mounts) {
    const weapon = buildWeaponAlphaCannon();
    weapon.name = `weapon${mount.id}`;
    weapon.position.set(mount.x, mount.y, mount.z);
    g.add(weapon);
  }

  return g;
}

function buildWingGeometry(side: Side): THREE.Group {
  const g = new THREE.Group();

  const tilt = new THREE.Group();
  tilt.name = "tilt";
  tilt.rotation.x = WING_TILT_RAD;
  tilt.position.copy(engineAlphaTiltPosition());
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

  tilt.add(new THREE.Mesh(buildWingMain(), hullWhitePrimary), buildWeapons("wingWeapons", WING_WEAPON_MOUNTS));
  tipTilt.add(new THREE.Mesh(buildWingTip(), hullWhitePrimary), buildWeapons("tipWeapons", TIP_WEAPON_MOUNTS));

  if (side < 0) g.scale.x = -1;
  return g;
}

export function buildWingAlpha(side: Side): THREE.Group {
  const g = new THREE.Group();
  g.name = side > 0 ? "wingR" : "wingL";

  const wing = buildWingGeometry(side);
  wing.name = "wingSurface";
  g.add(wing, buildRotor(side));

  return g;
}

export const wingAlpha: PartVariant<WingParams> = {
  build: (_params, context) => buildWingAlpha(context.side),
};
