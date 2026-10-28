import * as THREE from "three";
import { ConvexGeometry } from "three/examples/jsm/geometries/ConvexGeometry.js";
import {
  hullGreySecondary,
  hullWhitePrimary,
  hullWhiteSecondary,
  ductSecondary,
  intakeBlack,
  metalSecondary,
  glassCanopyExterior,
  glassCanopyInterior,
  hullBellyDark,
} from "../../materials/surfaces.js";
import { emissivePanelWhite } from "../../materials/glow.js";
import { pointsAtZ } from "../../geometry/points.js";

const VISOR_HW = 0.47;
const VISOR_TOP = [2.75, 2.45, 2.2];
const VISOR_BOT = [0.9, 1.0, 1.4];
const VISOR_Z0 = 0;
const VISOR_Z1 = 0.85;
const VISOR_Z2 = 1.5;
const VISOR_POS_Z = 2.6;

export function buildCockpit(): THREE.Group {
  const g = new THREE.Group();
  g.name = "cockpit";

  // no main archon point
  // notation: <G glass><ringNumber><pointNumber>

  const G00 = [-VISOR_HW, VISOR_TOP[0]];
  const G01 = [VISOR_HW, VISOR_TOP[0]];
  const G02 = [VISOR_HW, VISOR_BOT[0]];
  const G03 = [-VISOR_HW, VISOR_BOT[0]];
  const glassRing0 = [G00, G01, G02, G03];
  const G10 = [-VISOR_HW, VISOR_TOP[1]];
  const G11 = [VISOR_HW, VISOR_TOP[1]];
  const G12 = [VISOR_HW, VISOR_BOT[1]];
  const G13 = [-VISOR_HW, VISOR_BOT[1]];
  const glassRing1 = [G10, G11, G12, G13];
  const G20 = [-VISOR_HW, VISOR_TOP[2]];
  const G21 = [VISOR_HW, VISOR_TOP[2]];
  const G22 = [VISOR_HW, VISOR_BOT[2]];
  const G23 = [-VISOR_HW, VISOR_BOT[2]];
  const glassRing2 = [G20, G21, G22, G23];
  const glassGeo = new ConvexGeometry([
    ...pointsAtZ(glassRing0, VISOR_Z0),
    ...pointsAtZ(glassRing1, VISOR_Z1),
    ...pointsAtZ(glassRing2, VISOR_Z2),
  ]);
  const glassExterior = new THREE.Mesh(glassGeo, glassCanopyExterior);
  glassExterior.position.set(0, 0, VISOR_POS_Z);
  glassExterior.renderOrder = 1;
  g.add(glassExterior);
  const glassInterior = new THREE.Mesh(glassGeo, glassCanopyInterior);
  glassInterior.position.set(0, 0, VISOR_POS_Z);
  glassInterior.renderOrder = 0;
  g.add(glassInterior);

  // dog-tag horizontal
  const TAG1_W = 0.08;
  const TAG1_L = 0.95;
  const TAG1_H = 0.6;
  const tag1Shape = new THREE.Shape();
  tag1Shape.moveTo(-TAG1_W, 0);
  tag1Shape.lineTo(-TAG1_W, TAG1_L);
  tag1Shape.absarc(0, TAG1_L, TAG1_W, Math.PI, 0, true);
  tag1Shape.lineTo(TAG1_W, 0);
  tag1Shape.absarc(0, 0, TAG1_W, 0, Math.PI, true);
  tag1Shape.closePath();
  const tag1Geo = new THREE.ExtrudeGeometry(tag1Shape, {
    depth: TAG1_H,
    bevelEnabled: false,
  });
  tag1Geo.rotateZ(Math.PI / 2);
  tag1Geo.translate(TAG1_L / 2, 0, 0);
  const tag1 = new THREE.Mesh(tag1Geo, hullWhiteSecondary);
  tag1.position.set(0, VISOR_TOP[0] - 0.04, VISOR_POS_Z - 0.5);
  g.add(tag1);

  // dog-tag vertical
  const TAG2_W = 0.15;
  const TAG2_L = 0.55;
  const TAG2_H = 0.4;
  const tag2Shape = new THREE.Shape();
  tag2Shape.moveTo(-TAG2_W, 0);
  tag2Shape.lineTo(-TAG2_W, TAG2_L);
  tag2Shape.absarc(0, TAG2_L, TAG2_W, Math.PI, 0, true);
  tag2Shape.lineTo(TAG2_W, 0);
  tag2Shape.absarc(0, 0, TAG2_W, 0, Math.PI, true);
  tag2Shape.closePath();
  const tag2Geo = new THREE.ExtrudeGeometry(tag2Shape, {
    depth: TAG2_H,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 1,
  });
  tag2Geo.rotateX(-Math.PI / 2);
  tag2Geo.rotateY(Math.PI);
  const tag2 = new THREE.Mesh(tag2Geo, hullWhiteSecondary);
  tag2.position.set(0, VISOR_TOP[0] - 0.3, VISOR_POS_Z - 0.3);
  g.add(tag2);

  // antenna
  const TAG2_TOP = tag2.position.y + TAG2_H;
  const antennaH = 0.3;
  const antennaBase = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.05, 12), ductSecondary);
  antennaBase.position.set(-0.09, TAG2_TOP + 0.06, tag2.position.z + 0.1);
  g.add(antennaBase);
  const antennaPole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, antennaH, 10), metalSecondary);
  antennaPole.position.set(-0.09, TAG2_TOP + 0.05 + antennaH / 2, tag2.position.z + 0.1);
  g.add(antennaPole);

  // exhaust
  const exhaustGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.12, 0.0),
      new THREE.Vector2(0.12, 0.18),
      new THREE.Vector2(0.1, 0.18),
      new THREE.Vector2(0.1, 0.21),
      new THREE.Vector2(0.12, 0.21),
      new THREE.Vector2(0.12, 0.25),
      new THREE.Vector2(0, 0.25),
    ],
    24,
  );
  const exhaust = new THREE.Mesh(exhaustGeo, metalSecondary);
  exhaust.position.set(0.15, TAG2_TOP - 0.1, tag2.position.z + 0.2);
  g.add(exhaust);
  const exhaustCap = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.04, 20), intakeBlack);
  exhaustCap.position.set(0.15, TAG2_TOP + 0.27 - 0.1, tag2.position.z + 0.2);
  g.add(exhaustCap);

  // glass support bars
  const bar = (a: Array<number>, b: Array<number>): THREE.Mesh => {
    const va = new THREE.Vector3(a[0], a[1], VISOR_POS_Z + a[2]);
    const vb = new THREE.Vector3(b[0], b[1], VISOR_POS_Z + b[2]);
    const dir = new THREE.Vector3().subVectors(vb, va);
    const geo = new THREE.CylinderGeometry(0.02, 0.02, dir.length(), 8);
    const mesh = new THREE.Mesh(geo, hullGreySecondary);
    mesh.position.copy(va).add(vb).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    return mesh;
  };
  const rings = [glassRing0, glassRing1, glassRing2];
  const ringZ = [VISOR_Z0, VISOR_Z1, VISOR_Z2];
  for (let r = 1; r < rings.length; r++) {
    for (let i = 0; i < 4; i++) {
      const a = rings[r][i];
      const b = rings[r][(i + 1) % 4];
      g.add(bar([a[0], a[1], ringZ[r]], [b[0], b[1], ringZ[r]]));
    }
  }
  for (let r = 0; r < rings.length - 1; r++) {
    for (let i = 0; i < 4; i++) {
      const a = rings[r][i];
      const b = rings[r + 1][i];
      g.add(bar([a[0], a[1], ringZ[r]], [b[0], b[1], ringZ[r + 1]]));
    }
  }
  const joint = (p: Array<number>): void => {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), hullGreySecondary);
    mesh.position.set(p[0], p[1], VISOR_POS_Z + p[2]);
    g.add(mesh);
  };
  for (let r = 1; r < rings.length; r++) {
    for (const p of rings[r]) {
      joint([p[0], p[1], ringZ[r]]);
    }
  }

  // side plates
  const plateGeo = (pts: Array<Array<number>>, depthX: number, offset: number): THREE.BufferGeometry => {
    const shape = new THREE.Shape();
    shape.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      shape.lineTo(pts[i][0], pts[i][1]);
    }
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: depthX, bevelEnabled: false });
    geo.rotateY(-Math.PI / 2);
    geo.translate(VISOR_HW + depthX + offset, 0, VISOR_POS_Z);
    return geo;
  };
  const SIDE_PLATE_TOP = [
    [-0.1, 0.9],
    [0.5, 1],
    [0.9, 1.3],
    [0.9, 1.85],
    [-0.1, 2.5],
  ];
  const SIDE_PLATE_MID = [
    [-0.1, 0.9],
    [0.9, 1],
    [1.2, 1.3],
    [1.2, 1.6],
    [-0.1, 2.1],
  ];
  const platesR = new THREE.Group();
  platesR.name = "visorPlatesR";
  platesR.add(new THREE.Mesh(plateGeo(SIDE_PLATE_TOP, 0.3, 0), hullWhiteSecondary));
  platesR.add(new THREE.Mesh(plateGeo(SIDE_PLATE_MID, 0.15, 0.01), hullWhitePrimary));
  g.add(platesR);
  const platesL = platesR.clone();
  platesL.name = "visorPlatesL";
  platesL.scale.x = -1;
  g.add(platesL);

  // cockpit interior dashboard
  const dashboard = new THREE.Group();
  dashboard.name = "dashboard";

  const DASH_W = 0.8;
  const DASH_H = 0.2;
  const DASH_D = 0.25;
  const dashBlock = new THREE.Mesh(new THREE.BoxGeometry(DASH_W, DASH_H, DASH_D), hullBellyDark);
  dashBlock.name = "dashboardBlock";
  dashBlock.position.set(0, 0, 0);
  dashboard.add(dashBlock);
  dashboard.position.set(0, 1.6, 3.4);
  dashboard.rotation.x = 0.12;
  g.add(dashboard);

  // emissive cockpit white decor
  const EMBEDED_Y = DASH_H / 2 + 0.005;
  const lines: Array<{ x: number; z: number; w: number }> = [
    { x: 0.15, z: -0.04, w: 0.4 },
    { x: 0.2, z: 0, w: 0.3 },
    { x: 0.2, z: 0.04, w: 0.3 },
    { x: -0.25, z: 0.04, w: 0.25 },
    { x: -0.22, z: 0.08, w: 0.3 },
  ];
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    const line = new THREE.Mesh(new THREE.BoxGeometry(l.w, 0.001, 0.0005), emissivePanelWhite);
    line.name = `dashboardLine${i}`;
    line.position.set(l.x, EMBEDED_Y, l.z);
    dashboard.add(line);
  }

  // cockpit camera mount
  const pilotCameraMount = new THREE.Object3D();
  pilotCameraMount.name = "pilotCameraMount";
  pilotCameraMount.position.set(0, 2, 3);
  pilotCameraMount.rotation.y = Math.PI;
  g.add(pilotCameraMount);

  return g;
}
