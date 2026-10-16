import * as THREE from "three";
import {
  bodyGreyPrimary,
  bodyGreySecondary,
  engineDuctPrimary,
  engineDuctSecondary,
  engineMetalPrimary,
  engineMetalSecondary,
  glowFanCyan,
} from "../agawata.js";

/**
 * Rotor: cada masa continua es una pieza de revolución (LatheGeometry),
 * una por color/material. Los detalles discontinuos se calculan con
 * aritmética radial: ángulo = i * 2π / N.
 * El conjunto fan va en un subgrupo escalado 1/3 (ROTOR_S).
 */
export function buildRotor(side: 1 | -1): THREE.Group {
  const g = new THREE.Group();
  g.name = side > 0 ? "rotorR" : "rotorL";
  const cx = side * 3.7;
  // Altura ajustada para apoyar la base del ducto sobre el ala (sin pilón):
  // ala sup ≈ 2.145 + base local −0.65·0.567 ≈ −0.368.
  const cy = 2.51;
  const cz = -1.8;

  // Subgrupo del fan escalado (1/3 original × 1.7): lathes y detalles
  // radiales se definen en coordenadas locales originales y heredan la escala.
  // Tilt de 6° morro abajo, mismo eje que el ala (línea paralela a X por
  // el centro del rotor): el conjunto bascula rígido y la muesca sigue
  // concéntrica con el ducto.
  const ROTOR_S = (1 / 3) * 1.7;
  const fan = new THREE.Group();
  fan.name = "fan";
  fan.position.set(cx, cy, cz);
  fan.rotation.x = (6 * Math.PI) / 180;
  fan.scale.setScalar(ROTOR_S);
  g.add(fan);

  const makeLathe = (profile: Array<[number, number]>, segments: number, material: THREE.Material): THREE.Mesh => {
    const pts = profile.map(([r, y]) => new THREE.Vector2(r, y));
    const geo = new THREE.LatheGeometry(pts, segments);
    const mesh = new THREE.Mesh(geo, material);
    fan.add(mesh);
    return mesh;
  };

  // Conducto principal (engineDuctPrimary): sección cerrada en U.
  // Pared exterior → cresta superior → pared interior → base inferior.
  makeLathe(
    [
      [1.6, -0.52],
      [1.68, -0.3],
      [1.72, 0.0],
      [1.72, 0.28],
      [1.68, 0.5],
      [1.61, 0.58],
      [1.53, 0.54],
      [1.47, 0.38],
      [1.44, 0.0],
      [1.42, -0.35],
      [1.48, -0.52],
      [1.54, -0.56],
      [1.6, -0.52],
    ],
    48,
    engineDuctPrimary,
  );

  // Labio superior (engineMetalPrimary): cordón cerrado sobre la cresta.
  // Elipse centrada en (1.61, 0.58), rx=0.14, ry=0.10.
  const lipTopProfile: Array<[number, number]> = [];
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2;
    lipTopProfile.push([1.61 + 0.14 * Math.cos(a), 0.58 + 0.1 * Math.sin(a)]);
  }
  lipTopProfile.push(lipTopProfile[0]);
  makeLathe(lipTopProfile, 48, engineMetalPrimary);

  // Labio inferior (bodyGreyPrimary): cordón cerrado en la base.
  // Elipse centrada en (1.54, -0.56), rx=0.13, ry=0.09.
  const lipBotProfile: Array<[number, number]> = [];
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2;
    lipBotProfile.push([1.54 + 0.13 * Math.cos(a), -0.56 + 0.09 * Math.sin(a)]);
  }
  lipBotProfile.push(lipBotProfile[0]);
  makeLathe(lipBotProfile, 48, bodyGreyPrimary);

  // Disco del fan (glowFanCyan): lathe casi plano que arranca en el eje.
  makeLathe(
    [
      [0.0, -0.1],
      [0.6, -0.08],
      [1.0, -0.09],
      [1.3, -0.11],
      [1.42, -0.12],
    ],
    48,
    glowFanCyan,
  );

  // Buje central (engineMetalSecondary): sólido cerrado con brida-anillo integrada.
  // Arranca y termina en el eje (r=0) para cerrar el sólido.
  makeLathe(
    [
      [0.0, -0.45],
      [0.18, -0.4],
      [0.3, -0.25],
      [0.34, -0.12],
      [0.55, -0.08],
      [0.62, -0.04],
      [0.6, 0.02],
      [0.3, 0.02],
      [0.15, 0.0],
      [0.0, -0.02],
    ],
    32,
    engineMetalSecondary,
  );

  // Detalles discontinuos por aritmética radial.
  // Convención: BoxGeometry(radial, vertical, tangencial) + rotation.y = -ángulo
  // alinea el eje X local con la dirección radial (cos a, 0, sin a).
  const placeRadial = (mesh: THREE.Mesh, angle: number, radius: number, yLocal: number): void => {
    mesh.position.set(Math.cos(angle) * radius, yLocal, Math.sin(angle) * radius);
    mesh.rotation.y = -angle;
    fan.add(mesh);
  };

  // Rectangulitos exteriores que decoran el ducto (24 costillas verticales).
  const ribGeo = new THREE.BoxGeometry(0.1, 0.5, 0.16);
  const RIBS = 24;
  for (let i = 0; i < RIBS; i++) {
    const a = (i / RIBS) * Math.PI * 2;
    placeRadial(new THREE.Mesh(ribGeo, engineMetalSecondary), a, 1.73, 0.05);
  }

  // Bloques inferiores de anclaje (12, intercalados medio paso respecto a las costillas).
  const blockGeo = new THREE.BoxGeometry(0.3, 0.18, 0.22);
  const BLOCKS = 12;
  for (let i = 0; i < BLOCKS; i++) {
    const a = ((i + 0.5) / BLOCKS) * Math.PI * 2;
    placeRadial(new THREE.Mesh(blockGeo, bodyGreySecondary), a, 1.56, -0.62);
  }

  // Remaches del labio superior (16 tacos sobre el cordón).
  const rivetGeo = new THREE.BoxGeometry(0.14, 0.06, 0.1);
  const RIVETS = 16;
  for (let i = 0; i < RIVETS; i++) {
    const a = (i / RIVETS) * Math.PI * 2;
    placeRadial(new THREE.Mesh(rivetGeo, bodyGreyPrimary), a, 1.61, 0.7);
  }

  // Estatores internos bajo el disco (12 palas radiales planas).
  const statorGeo = new THREE.BoxGeometry(0.82, 0.05, 0.14);
  const STATORS = 12;
  for (let i = 0; i < STATORS; i++) {
    const a = (i / STATORS) * Math.PI * 2;
    placeRadial(new THREE.Mesh(statorGeo, engineDuctSecondary), a, 1.01, -0.22);
  }

  return g;
}
