import * as THREE from "three";

import {
  accentOrange,
  hullWhitePrimary,
  hullWhiteSecondary,
  intakeBlack,
  metalSecondary,
} from "../../materials/surfaces.js";
import { SHIP_GLOW_LIGHTS, glowExhaustPurple, glowRotorCyan, makeGlowLight } from "../../materials/glow.js";
import { DEFAULT_ENGINE_PARAMS, type EngineParams } from "../../core/params.js";
import type { PartVariant, Side } from "../../core/types.js";
import { ENGINE_MOUNT_Y, ENGINE_MOUNT_Z, ENGINE_SCALE, ENGINE_TILT_ANGLE_DEG } from "../wings/config.js";

const CONTACT_X = 1.25;
const STANDOFF = 1.5;
const CENTER_X = CONTACT_X + STANDOFF;
const BASE_WIDTH = 0.81 * ENGINE_SCALE;
const BASE_HEIGHT = 1.1 * ENGINE_SCALE;
const LENGTH = 2.1 * ENGINE_SCALE;

export function buildEngineBeta(side: Side, params: EngineParams = DEFAULT_ENGINE_PARAMS): THREE.Group {
  const group = new THREE.Group();
  group.name = side > 0 ? "engineR" : "engineL";

  const radiusFactor = THREE.MathUtils.clamp(params.radius ?? DEFAULT_ENGINE_PARAMS.radius, 0.6, 1.6);
  const lengthFactor = THREE.MathUtils.clamp(params.length ?? DEFAULT_ENGINE_PARAMS.length, 0.6, 1.6);
  const width = BASE_WIDTH * radiusFactor;
  const height = BASE_HEIGHT * radiusFactor;
  const length = LENGTH * lengthFactor;

  const y = ENGINE_MOUNT_Y;
  const z = ENGINE_MOUNT_Z;

  // El borde exterior queda fijo para no invadir el ala/rotor; el ancho crece
  // hacia el fuselaje y el puente se recalcula.
  const outerX = side * (CENTER_X + BASE_WIDTH / 2);
  const x = outerX - side * (width / 2);
  const innerX = x - side * (width / 2);
  const hullX = side * (CONTACT_X + 0.1);
  const bridgeLength = Math.abs(innerX - hullX) + 0.15;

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

  const front = z + length / 2;
  const rear = z - length / 2;

  // main engine
  makeBox("engineBetaShell", [width, height, length], [x, y, z], hullWhitePrimary);

  // turbine front
  makeBox("engineBetaIntake", [width * 0.8, height * 0.8, 0.1], [x, y, front], intakeBlack);
  makeBox("engineBetaIntakeGlow", [width * 0.5, height * 0.5, 0.05], [x, y, front + 0.05], glowRotorCyan);

  // central ring
  makeBox("engineBetaMidBand", [width * 1.01, height * 1.01, 0.05], [x, y, z + 0.1 * lengthFactor], accentOrange);

  // turbine back
  makeBox("engineBetaRearRing", [width * 0.9, height * 0.9, 0.05], [x, y, rear], metalSecondary);
  makeBox("engineBetaRearDuct", [width * 0.7, height * 0.7, 0.1], [x, y, rear], intakeBlack);
  makeBox(
    "engineBetaRearGlow",
    [width * 0.4, height * 0.4, 0.05],
    [x, y, rear - 0.05 * lengthFactor],
    glowExhaustPurple,
  );

  // bridge
  makeBox("engineBetaBridge", [bridgeLength, 0.5, 0.6], [(hullX + innerX) / 2, y, z], hullWhiteSecondary);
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
  build: (params, context) => buildEngineBeta(context.side, params),
};
