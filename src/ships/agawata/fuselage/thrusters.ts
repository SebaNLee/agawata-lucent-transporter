import * as THREE from "three";
import { ConvexGeometry } from "three/examples/jsm/geometries/ConvexGeometry.js";

import { SHIP_GLOW_LIGHTS, glowThrusterPurpleStrong, makeGlowLight } from "../../materials/glow.js";
import { ductPrimary, hullGreyPrimary, metalPrimary, metalSecondary } from "../../materials/surfaces.js";
import { pointsAtZ } from "../../geometry/points.js";

function buildThrusterCone(): THREE.Group {
  const t = new THREE.Group();
  t.name = "thruster";

  const THRUSTER_HEIGHT = 0.35;
  const R1 = 0.25;
  const R2 = 0.1;
  const FLUTES = 16;
  const FLUTES_DEPTH = 0.01;

  // flutes
  const flutesGeo = new THREE.CylinderGeometry(R2, R1, THRUSTER_HEIGHT, FLUTES * 2, 8, true);
  flutesGeo.translate(0, THRUSTER_HEIGHT / 2, 0);
  const p = flutesGeo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    const r = Math.hypot(x, z);
    if (r < 1e-6) continue;
    const a = Math.atan2(z, x);
    const nr = r + FLUTES_DEPTH * Math.cos(FLUTES * a);
    p.setX(i, Math.cos(a) * nr);
    p.setZ(i, Math.sin(a) * nr);
  }
  const flutes = flutesGeo.toNonIndexed();
  flutes.computeVertexNormals();
  t.add(new THREE.Mesh(flutes, metalSecondary));

  // flutes top cover
  const flutesTopCover = R2 + FLUTES_DEPTH;
  t.add(
    new THREE.Mesh(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(flutesTopCover, THRUSTER_HEIGHT),
          new THREE.Vector2(flutesTopCover * 0.5, THRUSTER_HEIGHT / 2),
          new THREE.Vector2(0, THRUSTER_HEIGHT / 2),
        ],
        32,
      ),
      ductPrimary,
    ),
  );

  // exhaust glow
  const exhaustGlowPts: Array<[number, number]> = [
    [0.0, THRUSTER_HEIGHT / 2],
    [flutesTopCover * 0.5, THRUSTER_HEIGHT / 2],
  ];
  const exhaustGlow = new THREE.Mesh(
    new THREE.LatheGeometry(
      exhaustGlowPts.map(([r, y]) => new THREE.Vector2(r, y)),
      32,
    ),
    glowThrusterPurpleStrong,
  );
  exhaustGlow.name = "exhaustGlow";
  t.add(exhaustGlow);

  // mini thrusters glow
  const thrusterGlow = makeGlowLight("thrusterGlow", SHIP_GLOW_LIGHTS.miniThruster);
  thrusterGlow.position.set(0, THRUSTER_HEIGHT / 2 - 0.02, 0);
  t.add(thrusterGlow);

  // flutes base
  const flutesBase = new THREE.Mesh(
    new THREE.CylinderGeometry(R1 + FLUTES_DEPTH, R1 + FLUTES_DEPTH, 0.15, 32, 1, true),
    metalPrimary,
  );
  t.add(flutesBase);

  return t;
}

export function buildMiniThrusters(): THREE.Group {
  const g = new THREE.Group();
  g.name = "miniThrusters";

  // thrusters base
  const M00 = [0, 1.6];
  const M01 = [0.4, 1.6];
  const M02 = [0.4, 1];
  const M03 = [0.4, 1];
  const M04 = [0, 1];
  const mountRing0 = [M00, M01, M02, M03, M04, [-M03[0], M03[1]], [-M02[0], M02[1]], [-M01[0], M01[1]]];
  const M10 = [0, 1.75];
  const M11 = [0.45, 1.7];
  const M12 = [0.5, 1.4];
  const M13 = [0.45, 0.7];
  const M14 = [0, 0.7];
  const mountRing1 = [M10, M11, M12, M13, M14, [-M13[0], M13[1]], [-M12[0], M12[1]], [-M11[0], M11[1]]];
  const M20 = [0, 1.85];
  const M21 = [0.45, 1.85];
  const M22 = [0.45, 1.3];
  const M23 = [0.45, 1.3];
  const M24 = [0, 1.3];
  const mountRing2 = [M20, M21, M22, M23, M24, [-M23[0], M23[1]], [-M22[0], M22[1]], [-M21[0], M21[1]]];
  const mountGeo = new ConvexGeometry([
    ...pointsAtZ(mountRing0, -1.9),
    ...pointsAtZ(mountRing1, -2.2),
    ...pointsAtZ(mountRing2, -2.6),
  ]);
  const mount = new THREE.Mesh(mountGeo, hullGreyPrimary);
  mount.name = "thrustersBase";
  g.add(mount);

  // engines
  const thrusterTop = buildThrusterCone();
  thrusterTop.position.set(0, 1.4, -2.6);
  thrusterTop.rotation.x = (-90 * Math.PI) / 180;
  g.add(thrusterTop);
  const thrusterBottom = buildThrusterCone();
  thrusterBottom.position.set(0, 0.9, -2.4);
  thrusterBottom.rotation.x = (-125 * Math.PI) / 180;
  g.add(thrusterBottom);

  return g;
}
