import * as THREE from "three";

import { emissivePanelWhite } from "../../materials/glow.js";
import { hullBellyDark } from "../../materials/surfaces.js";

const DASH = {
  width: 0.8,
  height: 0.2,
  depth: 0.25,
  position: [0, 1.6, 3.4] as const,
  tilt: 0.12,
} as const;

const HOLOGRAM = {
  // El plano XZ del mapa queda a esta altura sobre el tablero.
  centerY: 0.23,
  centerZ: 0.01,
  radius: 0.09,
  cylinderHeight: 0.075,
  markerScale: 0.68,
  // Escala de altura real: la componente Y del objeto en el exterior se convierte a unidades del mapa.
  // Se elige para que el sol entre dentro del domo con su altura real.
  heightScale: 0.00012,
  stemMin: 0.002,
  beamBottom: DASH.height / 2 + 0.012,
  beamTop: 0.155,
  beamBottomRadius: 0.012,
  beamTopRadius: 0.074,
} as const;

const SCREEN = {
  width: 1024,
  height: 256,
} as const;

const DOME_TEXTURE = {
  width: 1024,
  height: 512,
} as const;

const CYLINDER_TEXTURE = {
  width: 1024,
  height: 256,
} as const;

const BEAM_TEXTURE = {
  width: 32,
  height: 128,
} as const;

const TEXTURE_ANISOTROPY = 8;

const COLORS = {
  holo: 0xff9a3c,
  cyanCss: "#99ddff",
  cyanHot: "#d8fbff",
  screen: "#07131b",
  screenLine: "rgba(128, 235, 255, 0.72)",
  screenSoft: "rgba(128, 235, 255, 0.28)",
  warning: "#ffb14a",
} as const;

type MarkerKind = "ship" | "hangar" | "planet" | "sun";

const MARKER = {
  size: {
    ship: 0.007,
    hangar: 0.0065,
    planet: 0.007,
    sun: 0.0075,
  },
  color: {
    ship: 0xeaffff,
    hangar: 0xaeb8c2,
    planet: 0x4b9dff,
    sun: 0xffd45e,
  },
  emissive: {
    ship: 0x8fe8ff,
    hangar: 0x46515c,
    planet: 0x1558d6,
    sun: 0xffa000,
  },
  emissiveIntensity: {
    ship: 0.8,
    hangar: 0.35,
    planet: 0.6,
    sun: 0.75,
  },
  opacity: {
    ship: 0.95,
    hangar: 0.85,
    planet: 0.95,
    sun: 0.95,
  },
} as const;

let dashboardTexture: THREE.CanvasTexture | undefined;
let domeTexture: THREE.CanvasTexture | undefined;
let cylinderTexture: THREE.CanvasTexture | undefined;
let beamTexture: THREE.CanvasTexture | undefined;

interface CanvasPair {
  readonly canvas: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D;
}

function makeCanvas(width: number, height: number): CanvasPair {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (ctx === null) {
    throw new Error("2D canvas context is not available");
  }

  return { canvas, ctx };
}

function toTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = TEXTURE_ANISOTROPY;
  texture.needsUpdate = true;
  return texture;
}

function paintDashboard(): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas(SCREEN.width, SCREEN.height);
  const w = SCREEN.width;
  const h = SCREEN.height;

  ctx.fillStyle = "#040b10";
  ctx.fillRect(0, 0, w, h);

  const panel = (x: number, y: number, width: number, height: number): void => {
    ctx.fillStyle = COLORS.screen;
    ctx.fillRect(x, y, width, height);
    ctx.strokeStyle = COLORS.screenSoft;
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, width - 2, height - 2);
  };

  ctx.strokeStyle = COLORS.screenLine;
  ctx.lineWidth = 5;
  ctx.strokeRect(7, 7, w - 14, h - 14);

  // Radar pequeño de la izquierda.
  panel(22, 22, 222, 212);
  const cx = 133;
  const cy = 128;
  const radius = 78;
  ctx.strokeStyle = COLORS.screenLine;
  ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.arc(cx, cy, (radius * i) / 3, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(cx - radius, cy);
  ctx.lineTo(cx + radius, cy);
  ctx.moveTo(cx, cy - radius);
  ctx.lineTo(cx, cy + radius);
  ctx.stroke();

  const sweep = ctx.createLinearGradient(cx, cy, cx + radius, cy - radius);
  sweep.addColorStop(0, "rgba(180, 250, 255, 0.5)");
  sweep.addColorStop(1, "rgba(180, 250, 255, 0)");
  ctx.fillStyle = sweep;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.arc(cx, cy, radius, -Math.PI / 3, Math.PI / 12);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = COLORS.screenLine;
  ctx.font = "bold 19px monospace";
  ctx.fillText("RADAR", 32, 38);

  // Barras centrales de estado.
  panel(262, 22, 430, 212);
  ctx.fillStyle = COLORS.screenSoft;
  ctx.font = "bold 18px monospace";
  ctx.fillText("SYSTEMS", 282, 48);

  const bars = [
    ["PWR", 0.82],
    ["THR", 0.58],
    ["NAV", 0.91],
    ["SHD", 0.7],
  ] as const;
  for (let i = 0; i < bars.length; i += 1) {
    const y = 76 + i * 36;
    ctx.fillStyle = COLORS.screenLine;
    ctx.font = "bold 16px monospace";
    ctx.fillText(bars[i][0], 282, y + 15);
    ctx.fillStyle = "rgba(128, 235, 255, 0.18)";
    ctx.fillRect(340, y, 300, 17);
    ctx.fillStyle = i === 1 ? COLORS.warning : COLORS.cyanCss;
    ctx.fillRect(340, y, 300 * bars[i][1], 17);
  }

  // Lecturas de la derecha.
  panel(710, 22, 292, 212);
  ctx.fillStyle = COLORS.screenSoft;
  ctx.font = "bold 18px monospace";
  ctx.fillText("TELEMETRY", 732, 48);

  const readings = [
    ["VEL", "0142"],
    ["ALT", "0008"],
    ["PITCH", "+02.4"],
    ["YAW", "-11.7"],
  ] as const;
  for (let i = 0; i < readings.length; i += 1) {
    const y = 84 + i * 36;
    ctx.fillStyle = COLORS.screenSoft;
    ctx.font = "15px monospace";
    ctx.fillText(readings[i][0], 732, y);
    ctx.fillStyle = COLORS.cyanHot;
    ctx.font = "bold 22px monospace";
    ctx.fillText(readings[i][1], 860, y + 1);
  }

  // Scanlines.
  ctx.fillStyle = "rgba(150, 240, 255, 0.035)";
  for (let y = 0; y < h; y += 4) {
    ctx.fillRect(0, y, w, 1);
  }

  return canvas;
}

function paintDome(): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas(DOME_TEXTURE.width, DOME_TEXTURE.height);
  const w = DOME_TEXTURE.width;
  const h = DOME_TEXTURE.height;

  ctx.clearRect(0, 0, w, h);
  ctx.lineWidth = 1.5;

  for (let i = 0; i <= 24; i += 1) {
    const x = (i / 24) * w;
    ctx.strokeStyle = i % 6 === 0 ? "rgba(255, 190, 110, 0.5)" : "rgba(255, 154, 60, 0.24)";
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }

  for (let i = 0; i <= 12; i += 1) {
    const y = (i / 12) * h;
    ctx.strokeStyle = i % 3 === 0 ? "rgba(255, 190, 110, 0.48)" : "rgba(255, 154, 60, 0.22)";
    ctx.lineWidth = i % 3 === 0 ? 2.2 : 1.5;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  return canvas;
}

function paintCylinder(): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas(CYLINDER_TEXTURE.width, CYLINDER_TEXTURE.height);
  const w = CYLINDER_TEXTURE.width;
  const h = CYLINDER_TEXTURE.height;

  ctx.clearRect(0, 0, w, h);
  ctx.lineWidth = 1.5;

  for (let i = 0; i <= 24; i += 1) {
    const x = (i / 24) * w;
    ctx.strokeStyle = i % 6 === 0 ? "rgba(255, 185, 100, 0.42)" : "rgba(255, 154, 60, 0.22)";
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }

  for (let i = 0; i <= 8; i += 1) {
    const y = (i / 8) * h;
    ctx.strokeStyle = i === 0 ? "rgba(255, 200, 120, 0.5)" : "rgba(255, 154, 60, 0.24)";
    ctx.lineWidth = i === 0 ? 2.2 : 1.4;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  const fade = ctx.createLinearGradient(0, 0, 0, h);
  fade.addColorStop(0, "rgba(0, 0, 0, 0)");
  fade.addColorStop(0.45, "rgba(0, 0, 0, 0.08)");
  fade.addColorStop(0.75, "rgba(0, 0, 0, 0.55)");
  fade.addColorStop(1, "rgba(0, 0, 0, 1)");
  ctx.globalCompositeOperation = "destination-out";
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = "source-over";

  return canvas;
}

function paintBeam(): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas(BEAM_TEXTURE.width, BEAM_TEXTURE.height);
  const h = BEAM_TEXTURE.height;

  const gradient = ctx.createLinearGradient(0, 0, 0, h);
  gradient.addColorStop(0, "rgba(255, 154, 60, 0)");
  gradient.addColorStop(0.35, "rgba(255, 154, 60, 0.42)");
  gradient.addColorStop(0.5, "rgba(255, 210, 140, 0.65)");
  gradient.addColorStop(0.65, "rgba(255, 154, 60, 0.42)");
  gradient.addColorStop(1, "rgba(255, 154, 60, 0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, BEAM_TEXTURE.width, h);

  return canvas;
}

function createMarker(kind: MarkerKind, name: string): THREE.Mesh {
  const material = new THREE.MeshStandardMaterial({
    color: MARKER.color[kind],
    emissive: MARKER.emissive[kind],
    emissiveIntensity: MARKER.emissiveIntensity[kind],
    roughness: 0.35,
    metalness: 0.1,
    transparent: true,
    opacity: MARKER.opacity[kind],
    depthWrite: false,
    toneMapped: false,
  });

  const marker = new THREE.Mesh(new THREE.OctahedronGeometry(MARKER.size[kind], 0), material);
  marker.name = name;
  marker.renderOrder = 5;
  marker.visible = kind === "ship";
  return marker;
}

function getDashboardTexture(): THREE.CanvasTexture {
  dashboardTexture ??= toTexture(paintDashboard());
  return dashboardTexture;
}

function getDomeTexture(): THREE.CanvasTexture {
  if (domeTexture === undefined) {
    domeTexture = toTexture(paintDome());
    domeTexture.wrapS = THREE.RepeatWrapping;
    domeTexture.wrapT = THREE.ClampToEdgeWrapping;
  }
  return domeTexture;
}

function getCylinderTexture(): THREE.CanvasTexture {
  if (cylinderTexture === undefined) {
    cylinderTexture = toTexture(paintCylinder());
    cylinderTexture.wrapS = THREE.RepeatWrapping;
    cylinderTexture.wrapT = THREE.ClampToEdgeWrapping;
  }
  return cylinderTexture;
}

function getBeamTexture(): THREE.CanvasTexture {
  if (beamTexture === undefined) {
    beamTexture = toTexture(paintBeam());
    beamTexture.wrapS = THREE.ClampToEdgeWrapping;
    beamTexture.wrapT = THREE.ClampToEdgeWrapping;
  }
  return beamTexture;
}

function createScreenMaterial(): THREE.MeshBasicMaterial {
  return new THREE.MeshBasicMaterial({
    map: getDashboardTexture(),
    toneMapped: false,
  });
}

function createDomeMaterial(): THREE.MeshBasicMaterial {
  return new THREE.MeshBasicMaterial({
    map: getDomeTexture(),
    color: 0xffffff,
    transparent: true,
    opacity: 0.62,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
}

function createCylinderMaterial(): THREE.MeshBasicMaterial {
  return new THREE.MeshBasicMaterial({
    map: getCylinderTexture(),
    color: 0xffffff,
    transparent: true,
    opacity: 0.5,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
}

function createHoloMaterial(opacity: number, color: number = COLORS.holo): THREE.MeshBasicMaterial {
  return new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
}

function createStemMaterial(): THREE.MeshBasicMaterial {
  return new THREE.MeshBasicMaterial({
    color: COLORS.holo,
    transparent: true,
    opacity: 0.45,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
}

function createBeamMaterial(): THREE.MeshBasicMaterial {
  return new THREE.MeshBasicMaterial({
    map: getBeamTexture(),
    color: COLORS.holo,
    transparent: true,
    opacity: 0.24,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
}

function createProjectorMaterial(): THREE.MeshBasicMaterial {
  return new THREE.MeshBasicMaterial({
    color: COLORS.holo,
    transparent: true,
    opacity: 0.82,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
}

function buildMapPlane(): THREE.Group {
  const plane = new THREE.Group();
  plane.name = "hologramPlane";

  const ringMaterial = createHoloMaterial(1, 0xffc46a);
  for (const factor of [0.24, 0.44, 0.64, 0.82, 1] as const) {
    const thickness = HOLOGRAM.radius * factor * (factor === 1 ? 0.02 : 0.01);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(HOLOGRAM.radius * factor - thickness, HOLOGRAM.radius * factor, 50).rotateX(-Math.PI / 2),
      ringMaterial,
    );
    ring.name = `hologramPlaneRing${Math.round(factor * 100)}`;
    ring.position.y = 0.001;
    ring.renderOrder = 3;
    plane.add(ring);
  }

  const centerRing = new THREE.Mesh(
    new THREE.TorusGeometry(HOLOGRAM.radius * 0.08, 0.0009, 6, 48),
    createHoloMaterial(0.85),
  );
  centerRing.name = "hologramCenterRing";
  centerRing.rotation.x = Math.PI / 2;
  centerRing.position.y = 0.003;
  centerRing.renderOrder = 4;
  plane.add(centerRing);

  return plane;
}

function buildStems(): THREE.Group {
  const stems = new THREE.Group();
  stems.name = "hologramStems";

  for (const suffix of ["Hangar", "Planet", "Sun"] as const) {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.0005, 0.0005, 1, 6, 1, true), createStemMaterial());
    stem.name = `hologramStem${suffix}`;
    stem.visible = false;
    stem.renderOrder = 4;
    stems.add(stem);

    const base = new THREE.Mesh(new THREE.TorusGeometry(0.0045, 0.0009, 5, 24), createHoloMaterial(0.55));
    base.name = `hologramBase${suffix}`;
    base.rotation.x = Math.PI / 2;
    base.visible = false;
    base.renderOrder = 4;
    stems.add(base);
  }

  return stems;
}

function buildHologram(): THREE.Group {
  const hologram = new THREE.Group();
  hologram.name = "hologram";

  const projectorMaterial = createProjectorMaterial();
  const projector = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.012, 20), projectorMaterial);
  projector.name = "hologramProjector";
  projector.position.set(0, DASH.height / 2 + 0.006, 0);
  projector.renderOrder = 1;
  hologram.add(projector);

  const projectorRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.026, 0.0018, 6, 28).rotateX(Math.PI / 2),
    projectorMaterial,
  );
  projectorRing.name = "hologramProjectorRing";
  projectorRing.position.set(0, DASH.height / 2 + 0.0125, 0);
  projectorRing.renderOrder = 1;
  hologram.add(projectorRing);

  const beamHeight = HOLOGRAM.beamTop - HOLOGRAM.beamBottom;
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(HOLOGRAM.beamTopRadius, HOLOGRAM.beamBottomRadius, beamHeight, 28, 1, true),
    createBeamMaterial(),
  );
  beam.name = "hologramBeam";
  beam.position.set(0, HOLOGRAM.beamBottom + beamHeight / 2, 0);
  beam.renderOrder = 2;
  hologram.add(beam);

  const map = new THREE.Group();
  map.name = "hologramMap";
  map.position.set(0, HOLOGRAM.centerY, HOLOGRAM.centerZ);
  hologram.add(map);

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(HOLOGRAM.radius, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2),
    createDomeMaterial(),
  );
  dome.name = "hologramDome";
  dome.renderOrder = 3;
  map.add(dome);

  const skirt = new THREE.Mesh(
    new THREE.CylinderGeometry(HOLOGRAM.radius, HOLOGRAM.radius * 0.82, HOLOGRAM.cylinderHeight, 64, 1, true),
    createCylinderMaterial(),
  );
  skirt.name = "hologramSkirt";
  skirt.position.y = -HOLOGRAM.cylinderHeight / 2;
  skirt.renderOrder = 3;
  map.add(skirt);

  map.add(buildMapPlane());

  const markers = new THREE.Group();
  markers.name = "hologramMarkers";
  markers.add(
    createMarker("ship", "hologramShipMarker"),
    createMarker("hangar", "hologramMarkerHangar"),
    createMarker("planet", "hologramMarkerPlanet"),
    createMarker("sun", "hologramMarkerSun"),
  );
  map.add(markers);

  map.add(buildStems());

  return hologram;
}

export function buildDashboard(): THREE.Group {
  const dashboard = new THREE.Group();
  dashboard.name = "dashboard";
  dashboard.position.set(...DASH.position);
  dashboard.rotation.x = DASH.tilt;

  const block = new THREE.Mesh(new THREE.BoxGeometry(DASH.width, DASH.height, DASH.depth), [
    hullBellyDark,
    hullBellyDark,
    hullBellyDark,
    hullBellyDark,
    hullBellyDark,
    createScreenMaterial(),
  ]);
  block.name = "dashboardBlock";
  dashboard.add(block);

  // Rallitas emisivas originales del tablero.
  const EMBEDED_Y = DASH.height / 2 + 0.005;
  const lines: Array<{ x: number; z: number; w: number }> = [
    { x: 0.24, z: -0.04, w: 0.22 },
    { x: 0.26, z: 0, w: 0.18 },
    { x: 0.26, z: 0.04, w: 0.18 },
    { x: -0.26, z: 0.04, w: 0.18 },
    { x: -0.24, z: 0.08, w: 0.22 },
  ];
  for (let i = 0; i < lines.length; i += 1) {
    const line = new THREE.Mesh(new THREE.BoxGeometry(lines[i].w, 0.001, 0.0005), emissivePanelWhite);
    line.name = `dashboardLine${i}`;
    line.position.set(lines[i].x, EMBEDED_Y, lines[i].z);
    dashboard.add(line);
  }

  dashboard.add(buildHologram());

  return dashboard;
}

export interface DashboardTargets {
  readonly hangar?: THREE.Object3D;
  readonly planet?: THREE.Object3D;
  readonly sun?: THREE.Object3D;
}

export interface DashboardAnimator {
  update(dt: number): void;
}

export function createDashboardAnimator(root: THREE.Object3D, targets: DashboardTargets = {}): DashboardAnimator {
  const map = root.getObjectByName("hologramMap");
  const beam = root.getObjectByName("hologramBeam");
  const projector = root.getObjectByName("hologramProjector");

  const beamMaterial =
    beam instanceof THREE.Mesh && beam.material instanceof THREE.MeshBasicMaterial ? beam.material : null;
  const projectorMaterial =
    projector instanceof THREE.Mesh && projector.material instanceof THREE.MeshBasicMaterial
      ? projector.material
      : null;

  const markerSpecs: ReadonlyArray<{
    marker: THREE.Object3D | undefined;
    stem: THREE.Object3D | undefined;
    base: THREE.Object3D | undefined;
    target: THREE.Object3D | undefined;
    center?: boolean;
  }> = [
    {
      marker: root.getObjectByName("hologramMarkerHangar"),
      stem: root.getObjectByName("hologramStemHangar"),
      base: root.getObjectByName("hologramBaseHangar"),
      target: targets.hangar,
      center: true,
    },
    {
      marker: root.getObjectByName("hologramMarkerPlanet"),
      stem: root.getObjectByName("hologramStemPlanet"),
      base: root.getObjectByName("hologramBasePlanet"),
      target: targets.planet,
    },
    {
      marker: root.getObjectByName("hologramMarkerSun"),
      stem: root.getObjectByName("hologramStemSun"),
      base: root.getObjectByName("hologramBaseSun"),
      target: targets.sun,
    },
  ];

  const beamOpacity = beamMaterial?.opacity ?? 0;
  const projectorOpacity = projectorMaterial?.opacity ?? 0;
  const horizontalScale = HOLOGRAM.radius * HOLOGRAM.markerScale;
  const verticalLimitUp = HOLOGRAM.radius * 0.9;
  const verticalLimitDown = HOLOGRAM.cylinderHeight * 0.92;
  const shipPosition = new THREE.Vector3();
  const targetPosition = new THREE.Vector3();
  const direction = new THREE.Vector3();
  const inverseMapRotation = new THREE.Quaternion();
  let elapsed = 0;

  return {
    update(dt) {
      elapsed += dt;

      if (map !== undefined) {
        map.getWorldQuaternion(inverseMapRotation).invert();
      }

      // El holograma cuelga del cockpit, así que hereda el movimiento de la nave.
      // Los marcadores se recalculan con la posición/orientación actual de la nave.
      root.getWorldPosition(shipPosition);

      for (const { marker, stem, base, target, center } of markerSpecs) {
        if (marker === undefined) {
          continue;
        }

        if (target === undefined) {
          marker.visible = false;

          if (stem !== undefined) {
            stem.visible = false;
          }
          if (base !== undefined) {
            base.visible = false;
          }
          continue;
        }

        if (center === true) {
          // La nave está dentro del hangar: ambos coinciden en el centro y altura 0.
          marker.position.set(0, 0, 0);
          marker.visible = true;

          if (stem !== undefined) {
            stem.visible = false;
          }
          if (base !== undefined) {
            base.visible = false;
          }
          continue;
        }

        target.updateWorldMatrix(true, false);
        target.getWorldPosition(targetPosition);
        direction.subVectors(targetPosition, shipPosition);

        if (direction.lengthSq() < 1e-8) {
          marker.visible = false;

          if (stem !== undefined) {
            stem.visible = false;
          }
          if (base !== undefined) {
            base.visible = false;
          }
          continue;
        }

        // La altura sale de la posición real del objeto, no de la dirección normalizada.
        direction.applyQuaternion(inverseMapRotation);

        const horizontalLength = Math.hypot(direction.x, direction.z);
        const x = horizontalLength > 1e-6 ? (direction.x / horizontalLength) * horizontalScale : 0;
        const z = horizontalLength > 1e-6 ? (direction.z / horizontalLength) * horizontalScale : 0;
        const y = THREE.MathUtils.clamp(direction.y * HOLOGRAM.heightScale, -verticalLimitDown, verticalLimitUp);

        marker.position.set(x, y, z);
        marker.visible = true;

        if (stem !== undefined && base !== undefined) {
          const height = Math.abs(y);

          if (height < HOLOGRAM.stemMin) {
            stem.visible = false;
            base.visible = false;
          } else {
            stem.visible = true;
            stem.scale.y = height;
            stem.position.set(x, y / 2, z);
            base.visible = true;
            base.position.set(x, 0.002, z);
          }
        }
      }

      if (beamMaterial !== null) {
        beamMaterial.opacity = beamOpacity * (0.82 + 0.18 * Math.sin(elapsed * 2.6));
      }

      if (projectorMaterial !== null) {
        projectorMaterial.opacity = projectorOpacity * (0.9 + 0.1 * Math.sin(elapsed * 3.1));
      }
    },
  };
}
