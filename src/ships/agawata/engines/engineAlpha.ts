import * as THREE from "three";
import {
  hullGreyPrimary,
  hullGreySecondary,
  hullWhitePrimary,
  hullWhiteSecondary,
  accentOrange,
  intakeBlack,
  metalPrimary,
  metalSecondary,
  glassLens,
} from "../../materials/surfaces.js";
import type { PartVariant, Side } from "../../core/types.js";
import { DEFAULT_ENGINE_PARAMS, type EngineParams } from "../../core/params.js";
import { SHIP_GLOW_LIGHTS, glowExhaustPurple, glowRotorCyan, makeGlowLight } from "../../materials/glow.js";

import { ENGINE_SCALE, ENGINE_TILT_ANGLE_DEG, ENGINE_MOUNT_Y, ENGINE_MOUNT_Z } from "../wings/config.js";

export function buildEngineAlpha(side: Side, params: EngineParams = DEFAULT_ENGINE_PARAMS): THREE.Group {
  const g = new THREE.Group();
  g.name = side > 0 ? "engineR" : "engineL";

  const CONTACT_X = 1.25;

  const BITE = -0.1; // fuselage-bridge offset
  const STANDOFF = 1.5; // bridge-turbine offset

  // turbine coords
  const x = side * (CONTACT_X + STANDOFF);
  const y = ENGINE_MOUNT_Y;
  const cz = ENGINE_MOUNT_Z;
  const HULL_X = side * (CONTACT_X - BITE);
  const S = ENGINE_SCALE;

  // general tilt
  const TILT_DEG = ENGINE_TILT_ANGLE_DEG;
  const th = THREE.MathUtils.degToRad(TILT_DEG);
  const tilt = new THREE.Group();
  tilt.name = "tilt";
  tilt.rotation.x = th;

  // rotate turbine axis
  const py = y * Math.cos(th) - cz * Math.sin(th);
  const pz = y * Math.sin(th) + cz * Math.cos(th);
  tilt.position.set(0, y - py, cz - pz);
  g.add(tilt);

  const makeLatheX = (
    profile: Array<[number, number]>,
    segments: number,
    material: THREE.Material,
    yPos: number,
    zPos: number,
    xHull: number,
    hard = false,
  ): THREE.Mesh => {
    const rows = hard ? profile.flatMap((p, i) => (i > 0 && i < profile.length - 1 ? [p, p] : [p])) : profile;
    const pts = rows.map(([r, t]) => new THREE.Vector2(r, t));
    const geo = new THREE.LatheGeometry(pts, segments);
    geo.rotateZ(side > 0 ? -Math.PI / 2 : Math.PI / 2);
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(xHull, yPos, zPos);
    tilt.add(mesh);
    return mesh;
  };

  const radiusFactor = THREE.MathUtils.clamp(params.radius ?? DEFAULT_ENGINE_PARAMS.radius, 0.6, 1.6);
  const lengthFactor = THREE.MathUtils.clamp(params.length ?? DEFAULT_ENGINE_PARAMS.length, 0.6, 1.6);

  const makeLatheZ = (
    profile: Array<[number, number]>,
    segments: number,
    material: THREE.Material,
    hard = false,
  ): THREE.Mesh => {
    const rows = hard ? profile.flatMap((p, i) => (i > 0 && i < profile.length - 1 ? [p, p] : [p])) : profile;
    const pts = rows.map(([r, z]) => new THREE.Vector2(r * S * radiusFactor, z * S * lengthFactor));
    const geo = new THREE.LatheGeometry(pts, segments);
    geo.rotateX(Math.PI / 2);
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(x, y, cz);
    tilt.add(mesh);
    return mesh;
  };

  const makeRing = (r: number, z: number, dr: number, dz: number, sides: number): Array<[number, number]> => {
    const pts: Array<[number, number]> = [];
    for (let k = 0; k < sides; k++) {
      const a = (k / sides) * Math.PI * 2;
      pts.push([r + dr * Math.cos(a), z + dz * Math.sin(a)]);
    }
    pts.push(pts[0]);
    return pts;
  };

  // bridge
  makeLatheX(
    [
      [0.4, -0.1],
      [0.44, -0.1],
      [0.44, 0.15],
      [0.4, 0.15],
    ],
    36,
    hullWhiteSecondary,
    y,
    cz,
    HULL_X,
    true,
  );
  makeLatheX(
    [
      [0.4, 0.0],
      [0.4, 0.0],
      [0.4, 0.3],
      [0.25, 0.3],
    ],
    36,
    intakeBlack,
    y,
    cz,
    HULL_X,
    true,
  );
  makeLatheX(
    [
      [0.3, 0.2],
      [0.34, 0.2],
      [0.34, 0.4],
      [0.3, 0.4],
    ],
    36,
    hullGreyPrimary,
    y,
    cz,
    HULL_X,
    true,
  );
  makeLatheX(
    [
      [0.34, 0.39],
      [0.4, 0.39],
      [0.4, 0.4],
      [0.34, 0.4],
    ],
    36,
    accentOrange,
    y,
    cz,
    HULL_X,
    true,
  );
  makeLatheX(
    [
      [0.38, 0.4],
      [0.42, 0.4],
      [0.42, 0.65],
      [0.38, 0.65],
    ],
    36,
    hullWhiteSecondary,
    y,
    cz,
    HULL_X,
    true,
  );

  // turbine exterior
  makeLatheZ(
    [
      [0.44, -1.02],
      [0.58, -1.02],
      [0.58, -0.93],
      [0.69, -0.82],
      [0.69, 0.85],
      [0.6, 0.94],
      [0.6, 1.0],
      [0.49, 1.11],
      [0.46, 1.08],
      [0.43, 0.75],
    ],
    48,
    hullWhitePrimary,
    true,
  );

  // turbine front ring
  makeLatheZ(
    [
      [0.59, 0.95],
      [0.64, 0.95],
      [0.64, 0.99],
      [0.59, 0.99],
    ],
    48,
    hullGreySecondary,
    true,
  );

  // turbine front duct
  makeLatheZ(
    [
      [0.43, 0.75],
      [0.4164, 0.6],
      [0.41, 0.46],
    ],
    48,
    metalSecondary,
    false,
  );

  // turbine front duct decor pieces
  const tabGeo = new THREE.BoxGeometry(0.1, 0.035, 0.09);
  const TABS = 16;
  for (let i = 0; i < TABS; i++) {
    const a = (i / TABS) * Math.PI * 2;
    const tab = new THREE.Mesh(tabGeo, metalSecondary);
    tab.position.set(
      x + Math.cos(a) * 0.345 * radiusFactor,
      y + Math.sin(a) * 0.345 * radiusFactor,
      cz + 0.6 * lengthFactor,
    );
    tab.rotation.z = a;
    tilt.add(tab);
  }

  // turbine front duct ring
  makeLatheZ(makeRing(0.41, 0.56, 0.025, 0.035, 12), 36, metalSecondary, false);

  // turbine front duct
  makeLatheZ(
    [
      [0.41, 0.4],
      [0.0, 0.4],
    ],
    32,
    intakeBlack,
    false,
  );
  makeLatheZ(
    [
      [0.41, 0.46],
      [0.3, 0.46],
    ],
    32,
    metalSecondary,
    false,
  );
  makeLatheZ(
    [
      [0.3, 0.46],
      [0.0, 0.46],
    ],
    32,
    glowRotorCyan,
    false,
  );
  makeLatheZ(
    [
      [0.0, 0.46],
      [0.17, 0.49],
      [0.21, 0.54],
      [0.21, 0.78],
      [0.2, 0.83],
      [0.15, 0.86],
      [0.0, 0.875],
    ],
    24,
    glassLens,
    false,
  );

  // turbine back duct
  makeLatheZ(
    [
      [0.0, -0.78],
      [0.1, -0.78],
      [0.1, -0.8],
      [0.12, -1.13],
      [0.34, -1.1],
      [0.44, -1.02],
    ],
    36,
    intakeBlack,
    true,
  );
  makeLatheZ(
    [
      [0.0, -0.8],
      [0.1, -0.8],
    ],
    32,
    glowExhaustPurple,
    false,
  );

  // turbine back ring
  makeLatheZ(makeRing(0.14, -1.12, 0.025, 0.025, 14), 36, metalPrimary, false);

  // turbine glow
  const engineGlow = makeGlowLight("engineGlowFront", SHIP_GLOW_LIGHTS.engineFront);
  engineGlow.position.set(x, y, cz + 1.1 * lengthFactor);
  g.add(engineGlow);

  const exhaustGlow = makeGlowLight("engineGlowRear", SHIP_GLOW_LIGHTS.engineRear);
  exhaustGlow.position.set(x, y, cz - 0.8 * S * lengthFactor + 0.03);
  tilt.add(exhaustGlow);

  return g;
}

export const engineAlpha: PartVariant<EngineParams> = {
  build: (params, context) => buildEngineAlpha(context.side, params),
};
