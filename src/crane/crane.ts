import * as THREE from "three";

import { HALF_D, HANGAR, HEIGHT } from "../hangar/config.js";
import { HANGAR_COLORS } from "../hangar/materials/palette.js";

export interface CranePose {
  readonly bridgeZ: number;
  readonly trolleyX: number;
  readonly hookY: number;
  readonly jawOpen: number;
}

const CRANE = {
  railX: HANGAR.railX,
  bridgeY: HEIGHT - 0.9,
  bridgeHeight: 0.5,
  bridgeDepth: 0.7,
  trolleyY: HEIGHT - 1.45,
  trolleyHeight: 0.35,

  zMin: -(HALF_D - 2.5),
  zMax: HALF_D - 2.5,
  xMin: -4.2,
  xMax: 4.2,

  hookMinY: 0.15,
  hookMaxY: HEIGHT - 1.9,

  jawClosed: 0.09,
  jawOpen: 0.3,
} as const;

export const CRANE_PARK: CranePose = {
  bridgeZ: 0,
  trolleyX: 0,
  hookY: 9.5,
  jawOpen: 1,
};

const steel = new THREE.MeshStandardMaterial({
  color: HANGAR_COLORS.beam,
  metalness: 0.75,
  roughness: 0.4,
});

const dark = new THREE.MeshStandardMaterial({
  color: HANGAR_COLORS.floorPlate,
  metalness: 0.55,
  roughness: 0.65,
});

const cableMaterial = new THREE.MeshStandardMaterial({
  color: 0x0a0c0e,
  metalness: 0.2,
  roughness: 0.9,
});

function box(
  parent: THREE.Object3D,
  size: readonly [number, number, number],
  position: readonly [number, number, number],
  material: THREE.Material,
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(...position);
  parent.add(mesh);
  return mesh;
}

export interface CraneRig {
  readonly root: THREE.Group;
  readonly hook: THREE.Group;
  setPose(pose: CranePose): void;
}

export function buildCrane(): CraneRig {
  const root = new THREE.Group();
  root.name = "crane";

  const span = CRANE.railX * 2 + 0.9;
  box(root, [span, CRANE.bridgeHeight, CRANE.bridgeDepth], [0, CRANE.bridgeY, 0], steel);

  for (const side of [1, -1] as const) {
    box(root, [0.9, 0.35, 1.25], [side * CRANE.railX, CRANE.bridgeY + 0.2, 0], dark);
  }

  const trolley = new THREE.Group();
  trolley.name = "craneTrolley";
  trolley.position.y = CRANE.trolleyY;
  root.add(trolley);

  box(trolley, [0.9, CRANE.trolleyHeight, 1], [0, 0, 0], steel);
  box(trolley, [0.68, 0.28, 0.68], [0, 0.29, 0], dark);

  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1, 8), cableMaterial);
  cable.name = "hoistCable";
  trolley.add(cable);

  const hook = new THREE.Group();
  hook.name = "craneHook";
  trolley.add(hook);

  box(hook, [0.72, 0.72, 0.5], [0, 0.55, 0], steel);

  const jawL = box(hook, [0.07, 0.34, 0.18], [-CRANE.jawClosed, 0.08, 0], dark);
  const jawR = box(hook, [0.07, 0.34, 0.18], [CRANE.jawClosed, 0.08, 0], dark);

  const setPose = (pose: CranePose): void => {
    const bridgeZ = THREE.MathUtils.clamp(pose.bridgeZ, CRANE.zMin, CRANE.zMax);
    const trolleyX = THREE.MathUtils.clamp(pose.trolleyX, CRANE.xMin, CRANE.xMax);
    const hookY = THREE.MathUtils.clamp(pose.hookY, CRANE.hookMinY, CRANE.hookMaxY);
    const jawOpen = THREE.MathUtils.clamp(pose.jawOpen, 0, 1);

    root.position.z = bridgeZ;
    trolley.position.x = trolleyX;
    hook.position.y = hookY - CRANE.trolleyY;

    const jawX = THREE.MathUtils.lerp(CRANE.jawClosed, CRANE.jawOpen, jawOpen);
    jawL.position.x = -jawX;
    jawR.position.x = jawX;

    const cableTop = -CRANE.trolleyHeight / 2;
    const cableBottom = hook.position.y + 0.95;
    cable.visible = cableTop - cableBottom > 0.05;
    cable.scale.y = Math.max(cableTop - cableBottom, 0.001);
    cable.position.y = (cableTop + cableBottom) / 2;
  };

  setPose(CRANE_PARK);

  return { root, hook, setPose };
}
