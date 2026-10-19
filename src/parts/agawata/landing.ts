import * as THREE from "three";
import { ConvexGeometry } from "three/examples/jsm/geometries/ConvexGeometry.js";
import {
  hullBlackPrimary,
  hullGreyPrimary,
  hullGreySecondary,
  ductPrimary,
  metalSecondary,
  metalPrimary,
} from "../../materials/palette.js";
import { GLOW_LIGHTS, glowThrusterPurpleStrong, makeGlowLight } from "../../materials/glow.js";

const toV3 = (pts: ReadonlyArray<ReadonlyArray<number>>, z: number): THREE.Vector3[] =>
  pts.map(([x, y]) => new THREE.Vector3(x, y, z));

function buildTailBelly(): THREE.Group {
  const g = new THREE.Group();
  g.name = "tailBelly";

  // tail belly primary
  const G00 = [0, 1.6];
  const G01 = [0.4, 1.6];
  const G02 = [0.4, 1.5];
  const G03 = [0, 1.5];
  const tailBellyPrimaryRing0 = [G00, G01, G02, G03, [-G02[0], G02[1]], [-G01[0], G01[1]]];
  const G10 = [0, 2.3];
  const G11 = [0.4, 2.3];
  const G12 = [0.4, 2.2];
  const G13 = [0, 2.2];
  const tailBellyPrimaryRing1 = [G10, G11, G12, G13, [-G12[0], G12[1]], [-G11[0], G11[1]]];
  const tailBellyPrimaryGeo = new ConvexGeometry([
    ...toV3(tailBellyPrimaryRing0, -1.9),
    ...toV3(tailBellyPrimaryRing1, -4.2),
  ]);
  const tailBellyPrimary = new THREE.Mesh(tailBellyPrimaryGeo, hullGreySecondary);
  tailBellyPrimary.name = "tailBellyPrimary";
  g.add(tailBellyPrimary);

  // tail belly secondary
  const N00 = [0, 1.5];
  const N01 = [0.35, 1.5];
  const N02 = [0.35, 1.45];
  const N03 = [0, 1.45];
  const tailBellySecondaryRing0 = [N00, N01, N02, N03, [-N02[0], N02[1]], [-N01[0], N01[1]]];
  const N10 = [0, 2.2];
  const N11 = [0.35, 2.2];
  const N12 = [0.35, 2.175];
  const N13 = [0, 2.175];
  const tailBellySecondaryRing1 = [N10, N11, N12, N13, [-N12[0], N12[1]], [-N11[0], N11[1]]];
  const tailBellySecondaryGeo = new ConvexGeometry([
    ...toV3(tailBellySecondaryRing0, -1.9),
    ...toV3(tailBellySecondaryRing1, -4.2),
  ]);
  const tailBellySecondary = new THREE.Mesh(tailBellySecondaryGeo, hullBlackPrimary);
  tailBellySecondary.name = "tailBellySecondary";
  g.add(tailBellySecondary);

  // tail belly tip primary
  const tailBellyPrimaryTip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.4, 0.4, 0.1, 24, 1, false, Math.PI / 2, Math.PI),
    hullGreySecondary,
  );
  tailBellyPrimaryTip.name = "tailBellyPrimaryTip";
  tailBellyPrimaryTip.position.set(0, 2.25, -4.2);
  g.add(tailBellyPrimaryTip);

  // tail belly tip secondary
  const tailBellySecondaryTip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.35, 0.35, 0.025, 24, 1, false, Math.PI / 2, Math.PI),
    hullBlackPrimary,
  );
  tailBellySecondaryTip.name = "tailBellySecondaryTip";
  tailBellySecondaryTip.position.set(0, 2.1875, -4.2);
  g.add(tailBellySecondaryTip);

  return g;
}

function buildFuselageBelly(): THREE.Group {
  const g = new THREE.Group();
  g.name = "fuselageBelly";

  // fuselage front (bask, nose, front) belly
  const F00 = [0, 0.8];
  const F01 = [1.0, 0.8];
  const F02 = [1.0, 0.7];
  const F03 = [0, 0.7];
  const fuselageBellyRing0 = [F00, F01, F02, F03, [-F02[0], F02[1]], [-F01[0], F01[1]]];
  const F10 = [0, 0.8];
  const F11 = [1.2, 0.8];
  const F12 = [1.2, 0.6];
  const F13 = [0, 0.6];
  const fuselageBellyRing1 = [F10, F11, F12, F13, [-F12[0], F12[1]], [-F11[0], F11[1]]];
  const F20 = [0, 0.9];
  const F21 = [1.2, 0.9];
  const F22 = [1.2, 0.5];
  const F23 = [0, 0.5];
  const fuselageBellyRing2 = [F20, F21, F22, F23, [-F22[0], F22[1]], [-F21[0], F21[1]]];
  const F30 = [0, 1.15];
  const F31 = [1.1, 1.15];
  const F32 = [1.1, 0.5];
  const F33 = [0, 0.5];
  const fuselageBellyRing3 = [F30, F31, F32, F33, [-F32[0], F32[1]], [-F31[0], F31[1]]];
  const F40 = [0, 1.15];
  const F41 = [0.8, 1.15];
  const F42 = [0.8, 0.5];
  const F43 = [0, 0.5];
  const fuselageBellyRing4 = [F40, F41, F42, F43, [-F42[0], F42[1]], [-F41[0], F41[1]]];
  const fuselageBellyGeo = new ConvexGeometry([
    ...toV3(fuselageBellyRing0, 2.5),
    ...toV3(fuselageBellyRing1, 1.4),
    ...toV3(fuselageBellyRing2, 0.6),
    ...toV3(fuselageBellyRing3, -0.2),
    ...toV3(fuselageBellyRing4, -0.5),
  ]);
  const fuselageBelly = new THREE.Mesh(fuselageBellyGeo, hullBlackPrimary);
  fuselageBelly.name = "fuselageBelly";
  g.add(fuselageBelly);

  // fuselage tail belly
  const K00 = [0, 1.45];
  const K01 = [0.8, 1.45];
  const K02 = [0.6, 0.85];
  const K03 = [0, 0.85];
  const baseRing0 = [K00, K01, K02, K03, [-K02[0], K02[1]], [-K01[0], K01[1]]];
  const K10 = [0, 1.5];
  const K11 = [0.9, 1.5];
  const K12 = [0.8, 0.7];
  const K13 = [0, 0.7];
  const baseRing1 = [K10, K11, K12, K13, [-K12[0], K12[1]], [-K11[0], K11[1]]];
  const K20 = [0, 1.5];
  const K21 = [0.85, 1.5];
  const K22 = [0.85, 0.5];
  const K23 = [0, 0.5];
  const baseRing2 = [K20, K21, K22, K23, [-K22[0], K22[1]], [-K21[0], K21[1]]];
  const K30 = [0, 1.5];
  const K31 = [0.8, 1.5];
  const K32 = [0.9, 1.15];
  const K33 = [0.8, 0.5];
  const K34 = [0, 0.5];
  const baseRing3 = [K30, K31, K32, K33, K34, [-K33[0], K33[1]], [-K32[0], K32[1]], [-K31[0], K31[1]]];
  const geo = new ConvexGeometry([
    ...toV3(baseRing0, -1.9),
    ...toV3(baseRing1, -1.33),
    ...toV3(baseRing2, -0.77),
    ...toV3(baseRing3, -0.2),
  ]);
  const fuselageTailBelly = new THREE.Mesh(geo, hullBlackPrimary);
  fuselageTailBelly.name = "fuselageTailBelly";
  g.add(fuselageTailBelly);

  return g;
}

function buildLandingLeg(): THREE.Group {
  const leg = new THREE.Group();
  leg.name = "landingLeg";

  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.76, 0.05), hullGreySecondary);
  bar.position.y = 0.38;
  leg.add(bar);

  return leg;
}

function buildLandingGear(): THREE.Group {
  const g = new THREE.Group();
  g.name = "landingGear";

  const legRight = buildLandingLeg();
  legRight.position.set(0.75, 0.5, -0.77); // K22
  legRight.rotation.x = (245 * Math.PI) / 180; // TODO animación
  g.add(legRight);

  const legLeft = buildLandingLeg();
  legLeft.position.set(-0.75, 0.5, -0.77); // K22
  legLeft.rotation.x = (245 * Math.PI) / 180; // TODO animación
  g.add(legLeft);

  return g;
}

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
  const thrusterGlow = makeGlowLight("thrusterGlow", GLOW_LIGHTS.miniThruster);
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

function buildMiniThrusters(): THREE.Group {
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
    ...toV3(mountRing0, -1.9),
    ...toV3(mountRing1, -2.2),
    ...toV3(mountRing2, -2.6),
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

export function buildLanding(): THREE.Group {
  const g = new THREE.Group();
  g.name = "landing";
  g.add(buildFuselageBelly());
  g.add(buildTailBelly());
  g.add(buildLandingGear());
  g.add(buildMiniThrusters());
  return g;
}
