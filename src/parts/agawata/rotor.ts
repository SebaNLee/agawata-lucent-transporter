import * as THREE from "three";
import { ductPrimary, ductSecondary, metalPrimary, metalSecondary } from "../../materials/palette.js";
import { GLOW_LIGHTS, glowRotorCyan, makeGlowLight } from "../../materials/glow.js";
import { ROTOR_X, WING_TILT_DEG, wingRotorMount } from "./wing.js";

export function buildRotor(side: 1 | -1): THREE.Group {
  const g = new THREE.Group();
  g.name = side > 0 ? "rotorR" : "rotorL";
  const cx = side * ROTOR_X;
  const ROTOR_SCALE = 0.75;
  const ROTOR_FLAT = 1.5;
  const mount = wingRotorMount();

  const fan = new THREE.Group();
  fan.name = "fan";
  fan.position.set(cx, mount.y, mount.z);
  fan.rotation.x = (WING_TILT_DEG * Math.PI) / 180;
  fan.scale.set(ROTOR_SCALE, ROTOR_SCALE / ROTOR_FLAT, ROTOR_SCALE);
  g.add(fan);

  // rotor glow
  for (const [name, yLocal] of [
    ["rotorGlowTop", 0.7],
    ["rotorGlowBottom", -0.7],
  ] as const) {
    const light = makeGlowLight(name, GLOW_LIGHTS.rotor);
    light.position.set(0, yLocal, 0);
    fan.add(light);
  }

  const makePointsLathe = (
    profile: Array<[number, number]>,
    segments: number,
    material: THREE.Material,
    target: THREE.Group = fan,
  ): THREE.Mesh => {
    const pts = profile.map(([r, y]) => new THREE.Vector2(r, y));
    const geo = new THREE.LatheGeometry(pts, segments);
    const mesh = new THREE.Mesh(geo, material);
    target.add(mesh);
    return mesh;
  };

  const makeShapeLathe = (
    sketch: THREE.Shape,
    segments: number,
    material: THREE.Material,
    hard = false,
    target: THREE.Group = fan,
  ): THREE.Mesh => {
    const pts = sketch.getPoints();
    const rows = hard ? pts.flatMap((p, i) => (i > 0 && i < pts.length - 1 ? [p, p] : [p])) : pts;
    const mesh = new THREE.Mesh(new THREE.LatheGeometry(rows, segments), material);
    target.add(mesh);
    return mesh;
  };

  const mirrorProfile = (profile: Array<[number, number]>): Array<[number, number]> =>
    profile.map(([r, y]): [number, number] => [r, -y]).reverse();

  // outer cover
  const COVER_TOP_Y = 0.65;
  const COVER_BOTTOM_Y = -0.65;
  const coverSketch = new THREE.Shape();
  coverSketch.moveTo(1.2, COVER_BOTTOM_Y);
  coverSketch.lineTo(1.3, COVER_BOTTOM_Y);
  coverSketch.lineTo(1.45, -0.5);
  coverSketch.lineTo(1.45, 0.5);
  coverSketch.lineTo(1.3, COVER_TOP_Y);
  coverSketch.lineTo(1.2, COVER_TOP_Y);
  coverSketch.closePath();
  makeShapeLathe(coverSketch, 48, ductPrimary, true);

  // outer blue ring
  makePointsLathe(
    [
      [1.43, -0.03],
      [1.47, -0.03],
      [1.47, 0.03],
      [1.43, 0.03],
      [1.43, -0.03],
    ],
    48,
    glowRotorCyan,
  );

  // inner decor
  const inner = new THREE.Group();
  inner.name = "rotorInner";
  fan.add(inner);

  // inner floor
  const FLOOR: Array<[number, number]> = [
    [1.1, 0.49],
    [0.3, 0.01],
  ];
  makePointsLathe(FLOOR, 48, ductSecondary, inner);
  makePointsLathe(mirrorProfile(FLOOR), 48, ductSecondary, inner);

  // central isle
  const hubSketch = new THREE.Shape();
  hubSketch.moveTo(0.0, 0.0);
  hubSketch.lineTo(0.5, 0.0);
  hubSketch.lineTo(0.3, 0.15);
  hubSketch.lineTo(0.2, 0.3);
  hubSketch.lineTo(0.2, 0.3);
  hubSketch.lineTo(0.1, 0.3);
  hubSketch.lineTo(0.05, 0.1);
  hubSketch.closePath();
  const hubMirrorSketch = new THREE.Shape(
    mirrorProfile(hubSketch.getPoints().map((p) => [p.x, p.y] as [number, number])).map(
      ([r, y]) => new THREE.Vector2(r, y),
    ),
  );
  makeShapeLathe(hubSketch, 32, metalPrimary, false, inner);
  makeShapeLathe(hubMirrorSketch, 32, metalPrimary, false, inner);

  // top ring
  const TOP_RING: Array<[number, number]> = [
    [1.1, 0.6],
    [1.2, 0.6],
    [1.2, 0.7],
    [1.1, 0.7],
  ];
  makePointsLathe(TOP_RING, 48, metalSecondary, inner);
  makePointsLathe(mirrorProfile(TOP_RING), 48, metalSecondary, inner);

  // top cover ring
  const TOP_COVER_RING: Array<[number, number]> = [
    [1.0, 0.4],
    [1.05, 0.6],
    [1.15, 0.7],
    [1.05, 0.5],
  ];
  makePointsLathe(TOP_COVER_RING, 48, metalSecondary, inner);
  makePointsLathe(mirrorProfile(TOP_COVER_RING), 48, metalSecondary, inner);

  // bottom ring
  const BOTTOM_RING: Array<[number, number]> = [
    [0.4, 0.09],
    [0.55, 0.09],
    [0.55, 0.1],
    [0.4, 0.1],
  ];
  makePointsLathe(BOTTOM_RING, 48, metalSecondary, inner);
  makePointsLathe(mirrorProfile(BOTTOM_RING), 48, metalSecondary, inner);

  // outer vertical decors
  const placeRadial = (
    mesh: THREE.Mesh,
    angle: number,
    radius: number,
    yLocal: number,
    off = 0,
    target: THREE.Group = fan,
  ): void => {
    mesh.position.set(
      Math.cos(angle) * radius - Math.sin(angle) * off,
      yLocal,
      Math.sin(angle) * radius + Math.cos(angle) * off,
    );
    mesh.rotation.y = -angle;
    target.add(mesh);
  };

  // inner fins
  const finGeo = new THREE.BoxGeometry(0.12, 0.3, 0.17);
  const FINS = 26;
  for (const s of [1, -1] as const) {
    for (let i = 0; i < FINS; i++) {
      const a = (i / FINS) * Math.PI * 2;
      placeRadial(new THREE.Mesh(finGeo, metalSecondary), a, 1.115, s * 0.45, 0, inner);
    }
  }

  // inner petals
  const petalGeo = new THREE.BoxGeometry(1.08, 0.025, 0.17);
  const PETALS = 26;
  const SLOPE = Math.atan2(0.49 - 0.01, 0.8);
  for (const s of [1, -1] as const) {
    for (let i = 0; i < PETALS; i++) {
      const a = (i / PETALS) * Math.PI * 2;
      const petal = new THREE.Mesh(petalGeo, metalSecondary);
      petal.position.set(Math.cos(a) * 0.7, s * 0.25, Math.sin(a) * 0.7);
      petal.rotation.set(0, -a, s * SLOPE);
      inner.add(petal);
    }
  }

  // outer clamps
  const CLAMPS = 10;
  const CLAMP_W = 0.13;
  const CLAMP_LIP = 0.08;
  const CLAMP_R_IN = 1.43;
  const CLAMP_R_OUT = 1.53;
  const CLAMP_FACE_Y = 0.5;
  const CLAMP_Y = COVER_TOP_Y + CLAMP_LIP;
  const clampHalf = [
    new THREE.Vector2(CLAMP_R_OUT, 0),
    new THREE.Vector2(CLAMP_R_OUT, CLAMP_FACE_Y),
    new THREE.Vector2(CLAMP_R_OUT + CLAMP_FACE_Y - CLAMP_Y, CLAMP_Y),
    new THREE.Vector2(CLAMP_R_IN + CLAMP_FACE_Y - CLAMP_Y, CLAMP_Y),
    new THREE.Vector2(CLAMP_R_IN, CLAMP_FACE_Y),
    new THREE.Vector2(CLAMP_R_IN, 0),
  ];
  const clampSketch = new THREE.Shape([
    ...clampHalf,
    ...clampHalf
      .slice(1, -1)
      .reverse()
      .map((p) => new THREE.Vector2(p.x, -p.y)),
  ]);
  const clampGeo = new THREE.ExtrudeGeometry(clampSketch, {
    depth: CLAMP_W,
    bevelEnabled: false,
  });
  clampGeo.translate(0, 0, -CLAMP_W / 2);
  for (let i = 0; i < CLAMPS; i++) {
    placeRadial(new THREE.Mesh(clampGeo, metalPrimary), (i / CLAMPS) * Math.PI * 2, 0, 0);
  }

  return g;
}
