import * as THREE from "three";
import { ConvexGeometry } from "three/examples/jsm/geometries/ConvexGeometry.js";

import { hullBlackPrimary, hullGreySecondary } from "../../materials/surfaces.js";
import { pointsAtZ } from "../../geometry/points.js";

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
    ...pointsAtZ(tailBellyPrimaryRing0, -1.9),
    ...pointsAtZ(tailBellyPrimaryRing1, -4.2),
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
    ...pointsAtZ(tailBellySecondaryRing0, -1.9),
    ...pointsAtZ(tailBellySecondaryRing1, -4.2),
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
  const FRONT_BELLY_Z = 2.5;
  const fuselageBellyGeo = new ConvexGeometry([
    ...pointsAtZ(fuselageBellyRing0, FRONT_BELLY_Z),
    ...pointsAtZ(fuselageBellyRing1, 1.4),
    ...pointsAtZ(fuselageBellyRing2, 0.6),
    ...pointsAtZ(fuselageBellyRing3, -0.2),
    ...pointsAtZ(fuselageBellyRing4, -0.5),
  ]);
  const fuselageBelly = new THREE.Mesh(fuselageBellyGeo, hullBlackPrimary);
  fuselageBelly.name = "fuselageBelly";
  g.add(fuselageBelly);

  // Contactos frontales: labio inferior del ring de z=2.5 (F02 y su espejo).
  const bellyContactRight = new THREE.Object3D();
  bellyContactRight.name = "bellyContactR";
  bellyContactRight.position.set(F02[0], F02[1], FRONT_BELLY_Z);
  g.add(bellyContactRight);

  const bellyContactLeft = new THREE.Object3D();
  bellyContactLeft.name = "bellyContactL";
  bellyContactLeft.position.set(-F02[0], F02[1], FRONT_BELLY_Z);
  g.add(bellyContactLeft);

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
    ...pointsAtZ(baseRing0, -1.9),
    ...pointsAtZ(baseRing1, -1.33),
    ...pointsAtZ(baseRing2, -0.77),
    ...pointsAtZ(baseRing3, -0.2),
  ]);
  const fuselageTailBelly = new THREE.Mesh(geo, hullBlackPrimary);
  fuselageTailBelly.name = "fuselageTailBelly";
  g.add(fuselageTailBelly);

  return g;
}

export function buildBelly(): THREE.Group {
  const g = new THREE.Group();
  g.name = "belly";
  g.add(buildFuselageBelly());
  g.add(buildTailBelly());
  return g;
}
