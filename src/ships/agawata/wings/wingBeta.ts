import * as THREE from "three";

import { hullWhitePrimary } from "../../materials/surfaces.js";
import { DEFAULT_WING_PARAMS, WING_BASE_WIDTH, type WingParams } from "../../core/params.js";
import { buildWingAssembly } from "./assembly.js";
import { WING_HARDPOINT_NODE, type WingSurfaceBuilder, type WingVariant } from "./types.js";

const WING_TOP_Y = 2.1;
const WING_ROOT_X = 2.1;
const PLATE_THICKNESS = 0.2;
const WINGLET_Y = WING_TOP_Y + 0.28;

function wingWidthFactor(width: number | undefined = WING_BASE_WIDTH): number {
  return THREE.MathUtils.clamp(width / WING_BASE_WIDTH, 0.65, 1.45);
}

function scaleWingX(x: number, factor: number): number {
  return WING_ROOT_X + (x - WING_ROOT_X) * factor;
}

function buildWingPlate(shape: THREE.Shape, material: THREE.Material, thickness: number): THREE.Mesh {
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: false,
    curveSegments: 24,
  });
  geometry.rotateX(Math.PI / 2);
  geometry.translate(0, WING_TOP_Y, 0);

  return new THREE.Mesh(geometry, material);
}

function buildShape(params: WingParams): THREE.Shape {
  const factor = wingWidthFactor(params.width);
  const curvature = THREE.MathUtils.clamp(params.curvature ?? DEFAULT_WING_PARAMS.curvature, 0, 1);
  const bow = (curvature - DEFAULT_WING_PARAMS.curvature) * 0.6;
  const x = (value: number): number => scaleWingX(value, factor);

  const shape = new THREE.Shape();

  shape.moveTo(x(2.1), -1.0);
  shape.bezierCurveTo(x(3.4), -0.9 + bow, x(5.2), -0.9 + bow, x(6.43), -1.0);
  shape.lineTo(x(6.43), 0.65);
  shape.lineTo(x(4.8), 2.4);
  shape.lineTo(x(2.1), 2.8);
  shape.closePath();

  return shape;
}

function buildWinglet(params: WingParams): THREE.Group {
  const g = new THREE.Group();
  g.name = "wingBetaWinglet";

  const factor = wingWidthFactor(params.width);
  const x = scaleWingX(6.3, factor);

  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.55, 1.05), hullWhitePrimary);
  fin.name = "wingBetaWingletFin";
  fin.position.set(x, WINGLET_Y, -0.15);
  g.add(fin);

  return g;
}

function buildWingSurface(params: WingParams): THREE.Group {
  const g = new THREE.Group();
  g.name = "wingSurface";

  const thickness = THREE.MathUtils.clamp(params.thickness ?? PLATE_THICKNESS, 0.04, 0.4);
  const plate = buildWingPlate(buildShape(params), hullWhitePrimary, thickness);
  plate.name = "wingBetaPlate";
  g.add(plate, buildWinglet(params));

  return g;
}

const buildSurface: WingSurfaceBuilder<WingParams> = (params) => buildWingSurface(params);

export const wingBeta: WingVariant<WingParams> = {
  weaponMountPoints: (params) => {
    const factor = wingWidthFactor(params.width);

    return [
      { node: WING_HARDPOINT_NODE, position: [scaleWingX(4.0, factor), WING_TOP_Y, 1.1] },
      { node: WING_HARDPOINT_NODE, position: [scaleWingX(5.2, factor), WING_TOP_Y, 0.9] },
    ];
  },
  buildSurface,
  build: (params, context) => buildWingAssembly(buildSurface, params, context.side),
};
