import * as THREE from "three";
import { ConvexGeometry } from "three/examples/jsm/geometries/ConvexGeometry.js";
import {
  bodyBlackPrimary,
  bodyGreyPrimary,
  bodyGreySecondary,
  engineDuctPrimary,
  engineMetalSecondary,
} from "../agawata.js";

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
  const tailBellyPrimary = new THREE.Mesh(tailBellyPrimaryGeo, bodyGreySecondary);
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
  const tailBellySecondary = new THREE.Mesh(tailBellySecondaryGeo, bodyBlackPrimary);
  tailBellySecondary.name = "tailBellySecondary";
  g.add(tailBellySecondary);

  // tail belly tip primary
  const tailBellyPrimaryTip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.4, 0.4, 0.1, 24, 1, false, Math.PI / 2, Math.PI),
    bodyGreySecondary,
  );
  tailBellyPrimaryTip.name = "tailBellyPrimaryTip";
  tailBellyPrimaryTip.position.set(0, 2.25, -4.2);
  g.add(tailBellyPrimaryTip);

  // tail belly tip secondary
  const tailBellySecondaryTip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.35, 0.35, 0.025, 24, 1, false, Math.PI / 2, Math.PI),
    bodyBlackPrimary,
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
  const fuselageBelly = new THREE.Mesh(fuselageBellyGeo, bodyBlackPrimary);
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
  const fuselageTailBelly = new THREE.Mesh(geo, bodyBlackPrimary);
  fuselageTailBelly.name = "fuselageTailBelly";
  g.add(fuselageTailBelly);

  return g;
}

// Pie de aterrizaje plegable: un "rectángulo desarmado" —una placa plana que
// apoya en el piso (plano de contacto) y un palo que la conecta con la panza—
// abierto 90° sobre una bisagra, pensado para animarlo y que vuelva a cerrarse
// en el rectángulo.
const FOOT_TOP_Y = 0.66; // unión con la panza (local y=0); el plato pisa en y=0
const FOOT_X = 0.5; // bajo la panza, no en los costados
const FOOT_Z = 1.0; // tramo ancho/bajo de la panza

const FOOT_W = 0.34; // ancho del plato/palo (X)
const FOOT_L = 0.6; // largo del plato (Z)
const FOOT_PLATE_T = 0.06; // espesor del plato
const FOOT_BAR_T = 0.08; // espesor del palo (Z, al plegarse)

/**
 * Pie local: placa de contacto en el piso + palo vertical en el medio del
 * plato, unidos por una bisagra de eje X. El contacto queda centrado bajo el
 * palo (sin voladizo).
 */
function buildFoot(): THREE.Group {
  const f = new THREE.Group();
  f.name = "landingFoot";

  const H = FOOT_TOP_Y; // altura: y=0 (panza) a -H (piso)

  // Plato de contacto (apoya en el piso).
  const plate = new THREE.Mesh(new THREE.BoxGeometry(FOOT_W, FOOT_PLATE_T, FOOT_L), bodyGreySecondary);
  plate.position.set(0, -H + FOOT_PLATE_T / 2, 0);
  f.add(plate);

  // Palo: baja al medio del plato y llega a la panza.
  const barH = H - FOOT_PLATE_T;
  const bar = new THREE.Mesh(new THREE.BoxGeometry(FOOT_W, barH, FOOT_BAR_T), bodyGreySecondary);
  bar.position.set(0, -H + FOOT_PLATE_T + barH / 2, 0);
  f.add(bar);

  // Bisagra del pliegue (eje X), centrada en el plato/palo.
  const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, FOOT_W + 0.03, 16), bodyGreySecondary);
  hinge.rotation.z = Math.PI / 2;
  hinge.position.set(0, -H + FOOT_PLATE_T, 0);
  f.add(hinge);

  // Detalle: 2 pernos sobre el plato, cerca del frente.
  for (const x of [-0.1, 0.1]) {
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.02, 12), bodyGreySecondary);
    bolt.position.set(x, -H + FOOT_PLATE_T + 0.01, -FOOT_L / 2 + 0.09);
    f.add(bolt);
  }

  return f;
}

/**
 * Los 2 pies-ancla, simétricos, colgando del fondo de la panza del body
 * (bellyFuselage), bien adentro. Bajan de la panza hasta el piso.
 */
function buildLandingGear(): THREE.Group {
  const g = new THREE.Group();
  g.name = "landingFeet";
  for (const side of [-1, 1]) {
    const foot = buildFoot();
    foot.position.set(FOOT_X * side, FOOT_TOP_Y, FOOT_Z);
    g.add(foot);
  }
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
  t.add(new THREE.Mesh(flutes, engineMetalSecondary));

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
      engineDuctPrimary,
    ),
  );

  // flutes base
  const flutesBase = new THREE.Mesh(
    new THREE.CylinderGeometry(R1 + FLUTES_DEPTH, R1 + FLUTES_DEPTH, 0.15, 32, 1, true),
    bodyGreyPrimary,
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
  const mount = new THREE.Mesh(mountGeo, bodyGreyPrimary);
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
