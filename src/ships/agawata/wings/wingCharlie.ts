import * as THREE from "three";

import { hullWhitePrimary, hullWhiteSecondary } from "../../materials/surfaces.js";
import { DEFAULT_WING_PARAMS, type WingParams } from "../../core/params.js";
import { buildSweptGeometry, sampleSweepFrame } from "../../geometry/sweep.js";
import { WING_BASE_Y, WING_REFERENCE_Z, scaleWingX, wingWidthFactor } from "./config.js";
import { WING_HARDPOINT_NODE, type WingSurfaceBuilder, type WingVariant } from "./types.js";

const BASE_ROOT_CHORD = 3.5;
const BASE_TIP_CHORD = 1.2;
const CHORD_SCALE = 1.2;
const ROOT_CHORD = BASE_ROOT_CHORD * CHORD_SCALE;
const TIP_CHORD = BASE_TIP_CHORD * CHORD_SCALE;
const PROFILE_SEGMENTS = 10;
const SWEEP_SEGMENTS = 28;
// Desplazamiento hacia atrás para que el ala cubra mejor los propulsores.
const WING_BACK_OFFSET = -0.2;
const HARDPOINT_STATIONS = [0.52, 0.74] as const;

function curvatureOf(params: WingParams): number {
  return THREE.MathUtils.clamp(params.curvature ?? DEFAULT_WING_PARAMS.curvature, 0, 1);
}

function thicknessOf(params: WingParams): number {
  return THREE.MathUtils.clamp(params.thickness ?? DEFAULT_WING_PARAMS.thickness, 0.04, 0.4);
}

function chordAt(t: number): number {
  return THREE.MathUtils.lerp(ROOT_CHORD, TIP_CHORD, t);
}

function charliePath(params: WingParams): THREE.CatmullRomCurve3 {
  const factor = wingWidthFactor(params.width);
  const curvature = curvatureOf(params);
  const bend = 0.45 + curvature * 1.55;
  const rise = 0.1 + curvature * 0.55;
  const rootY = WING_BASE_Y + 0.03;
  const rootZ = WING_REFERENCE_Z - (ROOT_CHORD - BASE_ROOT_CHORD) * 0.5 + WING_BACK_OFFSET;

  return new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(scaleWingX(2.1, factor), rootY, rootZ),
      new THREE.Vector3(scaleWingX(3.25, factor), rootY + rise * 0.2, rootZ - bend * 0.1),
      new THREE.Vector3(scaleWingX(4.45, factor), rootY + rise * 0.55, rootZ - bend * 0.45),
      new THREE.Vector3(scaleWingX(5.55, factor), rootY + rise * 0.95, rootZ - bend * 0.95),
      new THREE.Vector3(scaleWingX(6.45, factor), rootY + rise * 1.25, rootZ - bend * 1.45),
    ],
    false,
    "centripetal",
  );
}

function charlieSection(t: number, params: WingParams): Array<[number, number]> {
  const chord = chordAt(t);
  const curvature = curvatureOf(params);
  const thickness = THREE.MathUtils.lerp(thicknessOf(params), thicknessOf(params) * 0.35, t);
  const camber = (curvature - DEFAULT_WING_PARAMS.curvature) * chord * 0.08;
  const profileExponent = THREE.MathUtils.lerp(0.58, 0.8, t);
  const upper: Array<[number, number]> = [];
  const lower: Array<[number, number]> = [];

  for (let i = 0; i <= PROFILE_SEGMENTS; i += 1) {
    const s = i / PROFILE_SEGMENTS;
    const u = s * chord;
    const profile = Math.pow(Math.sin(Math.PI * s), profileExponent);
    const offset = camber * Math.sin(Math.PI * s);
    const half = thickness * 0.5 * profile;

    upper.push([u, offset + half]);
    lower.push([u, offset - half]);
  }

  const points: Array<[number, number]> = [[0, 0]];

  for (let i = 1; i <= PROFILE_SEGMENTS; i += 1) {
    points.push(lower[i]);
  }

  for (let i = PROFILE_SEGMENTS - 1; i >= 1; i -= 1) {
    points.push(upper[i]);
  }

  return points;
}

function buildWingSurface(params: WingParams): THREE.Group {
  const g = new THREE.Group();
  g.name = "wingSurface";

  const curve = charliePath(params);
  const surface = new THREE.Mesh(
    buildSweptGeometry({
      curve,
      segments: SWEEP_SEGMENTS,
      section: (t) => charlieSection(t, params),
    }),
    hullWhitePrimary,
  );
  surface.name = "wingCharlieSurface";
  g.add(surface);

  const spar = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.035, 6, false), hullWhiteSecondary);
  spar.name = "wingCharlieSpar";
  g.add(spar);

  return g;
}

const buildSurface: WingSurfaceBuilder<WingParams> = (params) => buildWingSurface(params);

export const wingCharlie: WingVariant<WingParams> = {
  weaponMountPoints: (params) => {
    const curve = charliePath(params);

    return HARDPOINT_STATIONS.map((t) => {
      const frame = sampleSweepFrame(curve, t);
      const chord = chordAt(t);
      const position = frame.center
        .clone()
        .addScaledVector(frame.chord, chord * 0.42)
        .addScaledVector(frame.normal, -0.16);

      return {
        node: WING_HARDPOINT_NODE,
        position: [position.x, position.y, position.z] as const,
      };
    });
  },
  build: buildSurface,
};
