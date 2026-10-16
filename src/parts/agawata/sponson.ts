import * as THREE from "three";
import {
  bodyGreyPrimary,
  bodyGreySecondary,
  bodyWhiteSecondary,
  engineDuctPrimary,
  engineDuctSecondary,
  engineIntakeBlack,
  engineMetalPrimary,
  engineMetalSecondary,
  glowMarkerAmber,
  glowNavGreen,
} from "../agawata.js";

/**
 * Sponson lateral: cada masa continua es una pieza de revolución
 * (LatheGeometry reconvertida al eje Z), una por color/material.
 * Los detalles discontinuos se calculan con aritmética radial en el
 * plano XY: ángulo = i * 2π / N.
 */
export function buildSponson(side: 1 | -1): THREE.Group {
  const g = new THREE.Group();
  g.name = side > 0 ? "sponsonR" : "sponsonL";
  const x = side * 2.45;
  const y = 1.35;
  const cz0 = -0.2;

  // Tilt general 6° morro abajo, coherente con ala+rotor, sobre el centro
  // propio del sponson (el truco position = P − R·P pivota sin tocar geometrías).
  const TILT_DEG = 6;
  const th = (TILT_DEG * Math.PI) / 180;
  const tilt = new THREE.Group();
  tilt.name = "tilt";
  tilt.rotation.x = th;
  tilt.position.set(0, y - (y * Math.cos(th) - cz0 * Math.sin(th)), cz0 - (y * Math.sin(th) + cz0 * Math.cos(th)));
  g.add(tilt);

  // Lathe con eje X para el puente al fuselaje: rotateZ(-PI/2) lleva +Y
  // a +X (lado derecho); rotateZ(PI/2) lo lleva a −X (lado izquierdo).
  // Perfil: [radio, t] con t=0 en el casco y t=L dentro del pod.
  const makeLatheX = (
    profile: Array<[number, number]>,
    segments: number,
    material: THREE.Material,
    yPos: number,
    zPos: number,
    xHull: number,
  ): THREE.Mesh => {
    const pts = profile.map(([r, t]) => new THREE.Vector2(r, t));
    const geo = new THREE.LatheGeometry(pts, segments);
    geo.rotateZ(side > 0 ? -Math.PI / 2 : Math.PI / 2);
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(xHull, yPos, zPos);
    tilt.add(mesh);
    return mesh;
  };

  // Puente sponson→fuselaje: cilindro escalonado (niveles que dan textura),
  // de x=±1.3 (embutido en el casco) a x=±1.95 (dentro del pod).
  makeLatheX(
    [
      [0.3, 0.0],
      [0.3, 0.08],
      [0.38, 0.1],
      [0.38, 0.2],
      [0.34, 0.22],
      [0.34, 0.32],
      [0.42, 0.34],
      [0.42, 0.44],
      [0.36, 0.46],
      [0.36, 0.56],
      [0.44, 0.58],
      [0.44, 0.65],
    ],
    24,
    bodyGreySecondary,
    1.7,
    1.1,
    side * 1.3,
  );

  // Lathe gira sobre Y; rotateX(PI/2) lleva el eje a Z (proa +Z).
  // Perfil: [radio, zLocal]. zLocal=0 equivale a cz0 en mundo.
  const makeLatheZ = (profile: Array<[number, number]>, segments: number, material: THREE.Material): THREE.Mesh => {
    const pts = profile.map(([r, z]) => new THREE.Vector2(r, z));
    const geo = new THREE.LatheGeometry(pts, segments);
    geo.rotateX(Math.PI / 2);
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(x, y, cz0);
    tilt.add(mesh);
    return mesh;
  };

  // Cuerpo principal (bodyWhiteSecondary): piel exterior abombada, abierta en
  // ambos extremos (toma adelante, tobera atrás).
  makeLatheZ(
    [
      [0.5, -2.85],
      [0.58, -2.6],
      [0.66, -1.8],
      [0.68, -0.5],
      [0.68, 0.8],
      [0.64, 1.8],
      [0.58, 2.3],
      [0.55, 2.62],
    ],
    36,
    bodyWhiteSecondary,
  );

  // Labio de toma (engineMetalSecondaryPrimary): cordón cerrado sobre la boca.
  // Elipse en plano (r,z) centrada en (0.55, 2.62), dr=0.12, dz=0.14.
  const lipProfile: Array<[number, number]> = [];
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    lipProfile.push([0.55 + 0.12 * Math.cos(a), 2.62 + 0.14 * Math.sin(a)]);
  }
  lipProfile.push(lipProfile[0]);
  makeLatheZ(lipProfile, 36, engineMetalPrimary);

  // Ducto interno (engineDuctPrimary): tubo que entra desde la boca.
  makeLatheZ(
    [
      [0.55, 2.62],
      [0.53, 2.3],
      [0.5, 2.0],
      [0.48, 1.85],
    ],
    32,
    engineDuctPrimary,
  );

  // Bala central (engineMetalSecondary): sólido cerrado sobre el eje.
  makeLatheZ(
    [
      [0.0, 2.55],
      [0.18, 2.45],
      [0.28, 2.25],
      [0.3, 2.1],
      [0.22, 1.95],
      [0.0, 1.9],
    ],
    24,
    engineMetalSecondary,
  );

  // Fondo de toma (engineIntakeBlack): disco plano que cierra el ducto.
  makeLatheZ(
    [
      [0.0, 1.85],
      [0.48, 1.85],
    ],
    24,
    engineIntakeBlack,
  );

  // Tobera de popa (engineMetalSecondary): tubo corto acampanado.
  makeLatheZ(
    [
      [0.52, -2.85],
      [0.55, -3.0],
      [0.6, -3.2],
    ],
    32,
    engineMetalSecondary,
  );

  // Anillo de base de tobera (bodyGreyPrimary): cordón en la unión cuerpo/tobera.
  const nozzleRing: Array<[number, number]> = [];
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2;
    nozzleRing.push([0.56 + 0.07 * Math.cos(a), -2.85 + 0.08 * Math.sin(a)]);
  }
  nozzleRing.push(nozzleRing[0]);
  makeLatheZ(nozzleRing, 32, bodyGreyPrimary);

  // Tapa de tobera (engineIntakeBlack): disco de fondo oscuro.
  makeLatheZ(
    [
      [0.0, -3.18],
      [0.52, -3.18],
    ],
    24,
    engineIntakeBlack,
  );

  // Detalles discontinuos: BoxGeometry(radial=X, tangencial=Y, longitudinal=Z)
  // + rotation.z = ángulo alinea X local con (cos a, sin a, 0).
  const placeRadial = (mesh: THREE.Mesh, angle: number, radius: number, zLocal: number): void => {
    mesh.position.set(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius, cz0 + zLocal);
    mesh.rotation.z = angle;
    tilt.add(mesh);
  };

  // Rectangulitos que decoran el cuerpo (2 anillos x 16).
  const ribGeo = new THREE.BoxGeometry(0.08, 0.16, 0.5);
  const RIBS = 16;
  for (const zStation of [0.2, -1.0]) {
    for (let i = 0; i < RIBS; i++) {
      const a = (i / RIBS) * Math.PI * 2;
      placeRadial(new THREE.Mesh(ribGeo, engineMetalSecondary), a, 0.7, zStation);
    }
  }

  // Remaches del labio frontal (12 tacos en la cara de la boca).
  const rivetGeo = new THREE.BoxGeometry(0.1, 0.1, 0.08);
  const RIVETS = 12;
  for (let i = 0; i < RIVETS; i++) {
    const a = (i / RIVETS) * Math.PI * 2;
    placeRadial(new THREE.Mesh(rivetGeo, bodyGreyPrimary), a, 0.62, 2.72);
  }

  // Pétalos de tobera (12 tacos longitudinales).
  const petalGeo = new THREE.BoxGeometry(0.08, 0.18, 0.35);
  const PETALS = 12;
  for (let i = 0; i < PETALS; i++) {
    const a = ((i + 0.5) / PETALS) * Math.PI * 2;
    placeRadial(new THREE.Mesh(petalGeo, bodyGreySecondary), a, 0.58, -3.05);
  }

  // Estatores de la toma (8 palas internas bala→pared).
  const statorGeo = new THREE.BoxGeometry(0.25, 0.06, 0.2);
  const STATORS = 8;
  for (let i = 0; i < STATORS; i++) {
    const a = (i / STATORS) * Math.PI * 2;
    placeRadial(new THREE.Mesh(statorGeo, engineDuctSecondary), a, 0.41, 2.15);
  }

  // Luces provisorias sobre el flanco exterior.
  const amberStrip = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 0.4), glowMarkerAmber);
  amberStrip.position.set(x + side * 0.7, y + 0.15, cz0 + 1.2);
  tilt.add(amberStrip);
  const greenBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), glowNavGreen);
  greenBeacon.position.set(x + side * 0.68, y - 0.1, cz0 - 2.0);
  tilt.add(greenBeacon);
  return g;
}
