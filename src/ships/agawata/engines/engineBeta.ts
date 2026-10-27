import * as THREE from "three";

import {
  accentOrange,
  hullWhitePrimary,
  hullWhiteSecondary,
  intakeBlack,
  metalSecondary,
} from "../../materials/surfaces.js";
import { SHIP_GLOW_LIGHTS, glowExhaustPurple, glowRotorCyan, makeGlowLight } from "../../materials/glow.js";
import type { EngineParams } from "../../core/params.js";
import type { PartVariant, Side } from "../../core/types.js";
import { ENGINE_MOUNT_Y, ENGINE_MOUNT_Z, ENGINE_SCALE, ENGINE_TILT_ANGLE_DEG } from "../wings/config.js";

const CONTACT_X = 1.25;
const STANDOFF = 1.5;
const CENTER_X = CONTACT_X + STANDOFF;
const WIDTH = 0.81 * ENGINE_SCALE;
const HEIGHT = 1.1 * ENGINE_SCALE;
const LENGTH = 2.1 * ENGINE_SCALE;

export function buildEngineBeta(side: Side): THREE.Group {
  const group = new THREE.Group();
  group.name = side > 0 ? "engineR" : "engineL";

  const x = side * CENTER_X;
  const y = ENGINE_MOUNT_Y;
  const z = ENGINE_MOUNT_Z;

  const th = THREE.MathUtils.degToRad(ENGINE_TILT_ANGLE_DEG);
  const tilt = new THREE.Group();
  tilt.name = "tilt";
  tilt.rotation.x = th;
  const py = y * Math.cos(th) - z * Math.sin(th);
  const pz = y * Math.sin(th) + z * Math.cos(th);
  tilt.position.set(0, y - py, z - pz);
  group.add(tilt);

  const makeBox = (
    name: string,
    size: readonly [number, number, number],
    position: readonly [number, number, number],
    material: THREE.Material,
  ): void => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
    mesh.name = name;
    mesh.position.set(...position);
    tilt.add(mesh);
  };

  const front = z + LENGTH / 2;
  const rear = z - LENGTH / 2;

  // main engine
  makeBox("engineBetaShell", [WIDTH, HEIGHT, LENGTH], [x, y, z], hullWhitePrimary);

  // turbine front
  makeBox("engineBetaIntake", [WIDTH * 0.8, HEIGHT * 0.8, 0.1], [x, y, front], intakeBlack);
  makeBox("engineBetaIntakeGlow", [WIDTH * 0.5, HEIGHT * 0.5, 0.05], [x, y, front + 0.05], glowRotorCyan);

  // central ring
  makeBox("engineBetaMidBand", [WIDTH * 1.01, HEIGHT * 1.01, 0.05], [x, y, z + 0.1], accentOrange);

  // turbine back
  makeBox("engineBetaRearRing", [WIDTH * 0.9, HEIGHT * 0.9, 0.05], [x, y, rear], metalSecondary);
  makeBox("engineBetaRearDuct", [WIDTH * 0.7, HEIGHT * 0.7, 0.1], [x, y, rear], intakeBlack);
  makeBox("engineBetaRearGlow", [WIDTH * 0.4, HEIGHT * 0.4, 0.05], [x, y, rear - 0.05], glowExhaustPurple);

  // bridge
  const hullX = side * (CONTACT_X + 0.1);
  const innerX = side * (CENTER_X - WIDTH / 2);
  makeBox(
    "engineBetaBridge",
    [Math.abs(innerX - hullX) + 0.15, 0.5, 0.6],
    [(hullX + innerX) / 2, y, z],
    hullWhiteSecondary,
  );
  makeBox("engineBetaBridgeIntake", [0.1, 0.55, 0.65], [hullX, y, z], intakeBlack);
  makeBox("engineBetaBridgeBand", [0.06, 0.5, 0.65], [side * 1.5, y, z], accentOrange);
  makeBox("engineBetaBridgeCollar", [0.05, 0.6, 0.7], [innerX, y, z], metalSecondary);

  // turbine glow
  const frontLight = makeGlowLight("engineGlowFront", SHIP_GLOW_LIGHTS.engineFront);
  frontLight.position.set(x, y, front + 0.2);
  tilt.add(frontLight);

  const rearLight = makeGlowLight("engineGlowRear", SHIP_GLOW_LIGHTS.engineRear);
  rearLight.position.set(x, y, rear - 0.15);
  tilt.add(rearLight);

  return group;
}

export const engineBeta: PartVariant<EngineParams> = {
  build: (_params, context) => buildEngineBeta(context.side),
};
