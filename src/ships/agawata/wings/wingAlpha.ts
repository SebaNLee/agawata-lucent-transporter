import * as THREE from "three";
import { ConvexGeometry } from "three/examples/jsm/geometries/ConvexGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { hullWhitePrimary } from "../../materials/surfaces.js";
import { DEFAULT_WING_PARAMS, type WingParams } from "../../core/params.js";
import { pointsAtX } from "../../geometry/points.js";
import { buildRotor } from "./rotor.js";
import { ROTOR_X, scaleWingX, wingWidthFactor } from "./config.js";
import { WING_HARDPOINT_NODE, type WingSurfaceBuilder, type WingVariant } from "./types.js";

const TIP_X = 4.8;
const TIP_HINGE_Y = 2.1;
const TIP_TILT_DEG = -8;

type SectionPoint = readonly [z: number, y: number];
type Section = ReadonlyArray<SectionPoint>;

const MAIN_SECTIONS: ReadonlyArray<Section> = [
  [
    [-0.8, 2.05],
    [-1, 2.05],
    [3.2, 2.05],
    [3.3, 2.05],
    [3.2, 1.95],
  ],
  [
    [-1, 2],
    [-1, 2.1],
    [3.2, 2.1],
    [3.3, 2],
    [3.2, 1.9],
  ],
  [
    [-0.45, 2],
    [-0.45, 2.1],
    [3.2, 2.1],
    [3.3, 2],
    [3.2, 1.9],
  ],
  [
    [-0.09, 2],
    [-0.09, 2.1],
    [2.8, 2.1],
    [2.9, 2],
    [2.8, 1.9],
  ],
  [
    [0.04, 2],
    [0.04, 2.1],
    [2.35, 2.1],
    [2.4, 2],
    [2.35, 1.8],
  ],
  [
    [-0.09, 2],
    [-0.09, 2.1],
    [2.35, 2.1],
    [2.4, 2],
    [2.1, 1.8],
  ],
  [
    [-0.45, 2],
    [-0.45, 2.1],
    [2.35, 2.1],
    [2.4, 2],
    [2.1, 1.75],
  ],
  [
    [-1, 2],
    [-1, 2.1],
    [2.35, 2.1],
    [2.4, 2],
    [2.1, 1.75],
  ],
  [
    [-0.8, 2],
    [-1, 2.1],
    [2.35, 2.1],
    [2.4, 2],
    [2.1, 1.75],
  ],
];

const MAIN_SECTION_X: ReadonlyArray<number> = [2.1, 2.15, 2.6, 3, 3.5, 4, 4.4, 4.55, 4.8];

const TIP_SECTIONS: ReadonlyArray<Section> = [
  [
    [-0.8, -0.1],
    [-1, 0],
    [2.35, 0],
    [2.4, -0.1],
    [2.1, -0.35],
  ],
  [
    [-0.8, -0.1],
    [-1, 0],
    [1.85, 0],
    [1.9, -0.1],
    [1.6, -0.35],
  ],
  [
    [-0.8, -0.1],
    [-1, -0.05],
    [0.65, -0.05],
    [0.7, -0.15],
    [0.4, -0.3],
  ],
];

const TIP_SECTION_X: ReadonlyArray<number> = [0, 0.7, 1.65];

function transformSection(section: Section, t: number, curvature: number, thicknessFactor: number): SectionPoint[] {
  const ys = section.map(([, y]) => y);
  const mid = (Math.min(...ys) + Math.max(...ys)) / 2;
  const bow = (curvature - DEFAULT_WING_PARAMS.curvature) * 0.5 * Math.sin(Math.PI * t);

  return section.map(([z, y]) => [z < 0.1 ? z + bow : z, mid + (y - mid) * thicknessFactor]);
}

function buildWingMain(params: WingParams): THREE.BufferGeometry {
  const factor = wingWidthFactor(params.width);
  const curvature = THREE.MathUtils.clamp(params.curvature ?? DEFAULT_WING_PARAMS.curvature, 0, 1);
  const thicknessFactor = THREE.MathUtils.clamp(
    (params.thickness ?? DEFAULT_WING_PARAMS.thickness) / DEFAULT_WING_PARAMS.thickness,
    0.45,
    1.9,
  );

  const sections = MAIN_SECTIONS.map((section, index) =>
    transformSection(section, index / (MAIN_SECTIONS.length - 1), curvature, thicknessFactor),
  );
  const xs = MAIN_SECTION_X.map((x) => scaleWingX(x, factor));

  const geometries: THREE.BufferGeometry[] = [];
  for (let index = 0; index < sections.length - 1; index += 1) {
    geometries.push(
      new ConvexGeometry([...pointsAtX(sections[index], xs[index]), ...pointsAtX(sections[index + 1], xs[index + 1])]),
    );
  }

  return mergeGeometries(geometries, false)!;
}

function buildWingTip(params: WingParams): THREE.BufferGeometry {
  const factor = wingWidthFactor(params.width);
  const curvature = THREE.MathUtils.clamp(params.curvature ?? DEFAULT_WING_PARAMS.curvature, 0, 1);
  const thicknessFactor = THREE.MathUtils.clamp(
    (params.thickness ?? DEFAULT_WING_PARAMS.thickness) / DEFAULT_WING_PARAMS.thickness,
    0.45,
    1.9,
  );

  const sections = TIP_SECTIONS.map((section, index) =>
    transformSection(section, index / (TIP_SECTIONS.length - 1), curvature, thicknessFactor),
  );
  const xs = TIP_SECTION_X.map((x) => x * factor);

  const geometries: THREE.BufferGeometry[] = [];
  for (let index = 0; index < sections.length - 1; index += 1) {
    geometries.push(
      new ConvexGeometry([...pointsAtX(sections[index], xs[index]), ...pointsAtX(sections[index + 1], xs[index + 1])]),
    );
  }

  return mergeGeometries(geometries, false)!;
}

function buildWingSurface(params: WingParams): THREE.Group {
  const g = new THREE.Group();
  g.name = "wingSurface";

  const factor = wingWidthFactor(params.width);

  const tipTilt = new THREE.Group();
  tipTilt.name = "tipTilt";
  tipTilt.position.set(scaleWingX(TIP_X, factor), TIP_HINGE_Y, 0);
  tipTilt.rotation.z = (TIP_TILT_DEG * Math.PI) / 180;
  g.add(tipTilt);

  g.add(new THREE.Mesh(buildWingMain(params), hullWhitePrimary));
  tipTilt.add(new THREE.Mesh(buildWingTip(params), hullWhitePrimary));

  const rotor = buildRotor(scaleWingX(ROTOR_X, factor));
  g.add(rotor);

  return g;
}

const buildSurface: WingSurfaceBuilder<WingParams> = (params) => buildWingSurface(params);

export const wingAlpha: WingVariant<WingParams> = {
  weaponMountPoints: (params) => {
    const factor = wingWidthFactor(params.width);

    return [
      { node: WING_HARDPOINT_NODE, position: [scaleWingX(4.8, factor), 2, 2.4] },
      { node: "tipTilt", position: [1.65 * factor, -0.15, 0.7] },
    ];
  },
  build: buildSurface,
};
