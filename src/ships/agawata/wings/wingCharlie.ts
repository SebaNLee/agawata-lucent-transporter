import * as THREE from "three";

import { hullWhitePrimary } from "../../materials/surfaces.js";
import { DEFAULT_WING_PARAMS, type WingParams } from "../../core/params.js";
import { scaleWingX, wingWidthFactor } from "./config.js";
import { WING_HARDPOINT_NODE, type WingSurfaceBuilder, type WingVariant } from "./types.js";

const WING_TOP_Y = 2.1;
const PLATE_THICKNESS = 0.2;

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
  const bow = (curvature - DEFAULT_WING_PARAMS.curvature) * 0.5;
  const x = (value: number): number => scaleWingX(value, factor);

  const start = { x: 2.1, z: -0.2 };
  const end = { x: 6.43, z: 0.65 };
  const zAt = (value: number): number => start.z + ((value - start.x) / (end.x - start.x)) * (end.z - start.z);

  const shape = new THREE.Shape();

  shape.moveTo(x(start.x), start.z);
  shape.bezierCurveTo(x(3.4), zAt(3.4) + bow, x(5.2), zAt(5.2) + bow, x(end.x), end.z);
  shape.lineTo(x(4.8), 2.4);
  shape.lineTo(x(2.6), 3.3);
  shape.lineTo(x(2.1), 3.3);
  shape.closePath();

  return shape;
}

function buildWingSurface(params: WingParams): THREE.Group {
  const g = new THREE.Group();
  g.name = "wingSurface";

  const thickness = THREE.MathUtils.clamp(params.thickness ?? PLATE_THICKNESS, 0.04, 0.4);
  const plate = buildWingPlate(buildShape(params), hullWhitePrimary, thickness);
  plate.name = "wingCharliePlate";
  g.add(plate);

  return g;
}

const buildSurface: WingSurfaceBuilder<WingParams> = (params) => buildWingSurface(params);

export const wingCharlie: WingVariant<WingParams> = {
  weaponMountPoints: (params) => {
    const factor = wingWidthFactor(params.width);

    return [
      { node: WING_HARDPOINT_NODE, position: [scaleWingX(4.0, factor), WING_TOP_Y, 2.0] },
      { node: WING_HARDPOINT_NODE, position: [scaleWingX(5.2, factor), WING_TOP_Y, 1.2] },
    ];
  },
  build: buildSurface,
};
