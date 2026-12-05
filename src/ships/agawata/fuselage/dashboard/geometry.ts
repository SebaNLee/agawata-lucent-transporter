import * as THREE from "three";

import {
  createHologramLineMaterial,
  createHologramMarkerMaterial,
  createHologramProjectionMaterial,
  createHologramProjectorMaterial,
  createHologramRingMaterial,
  createHologramScreenMaterial,
  createHologramShellMaterial,
  createHologramStemMaterial,
  type HologramMarkerKind,
} from "../../../materials/hologram.js";
import { emissivePanelWhite } from "../../../materials/glow.js";
import { DASHBOARD_MAP_COLORS } from "../../../materials/palette.js";
import { hullBellyDark } from "../../../materials/surfaces.js";
import { DASH, DASHBOARD_LINES, HOLOGRAM, MARKER_SIZE, PROJECTOR, VIEW_CONE } from "./config.js";
import { getDashboardTexture, getDomeTexture, getProjectionTexture } from "./textures.js";

function createMarker(kind: HologramMarkerKind, name: string): THREE.Mesh {
  const marker = new THREE.Mesh(new THREE.OctahedronGeometry(MARKER_SIZE[kind], 0), createHologramMarkerMaterial(kind));
  marker.name = name;
  marker.renderOrder = 5;
  marker.visible = kind === "ship";
  return marker;
}

function buildMapPlane(): THREE.Group {
  const plane = new THREE.Group();
  plane.name = "hologramPlane";

  const ringMaterial = createHologramRingMaterial(1, DASHBOARD_MAP_COLORS.amberBright);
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
    createHologramRingMaterial(0.85),
  );
  centerRing.name = "hologramCenterRing";
  centerRing.rotation.x = Math.PI / 2;
  centerRing.position.y = 0.003;
  centerRing.renderOrder = 4;
  plane.add(centerRing);

  return plane;
}

function buildViewCone(): THREE.LineSegments {
  const verticalHalf = THREE.MathUtils.degToRad(VIEW_CONE.fovDegrees / 2);
  const horizontalHalf = Math.atan(Math.tan(verticalHalf) * VIEW_CONE.aspect);
  const inner = HOLOGRAM.radius * VIEW_CONE.startFactor;
  const outer = HOLOGRAM.radius;
  const positions: number[] = [];

  for (const side of [-1, 1] as const) {
    const angle = horizontalHalf * side;
    const dx = Math.sin(angle);
    const dz = Math.cos(angle);
    // Eje +Z del mapa = frente de la nave.
    positions.push(dx * inner, 0.005, dz * inner, dx * outer, 0.005, dz * outer);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));

  const lines = new THREE.LineSegments(geometry, createHologramLineMaterial());
  lines.name = "hologramViewCone";
  lines.renderOrder = 4;
  return lines;
}

function buildStems(): THREE.Group {
  const stems = new THREE.Group();
  stems.name = "hologramStems";

  for (const suffix of ["Hangar", "Planet", "Sun"] as const) {
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0005, 0.0005, 1, 6, 1, true),
      createHologramStemMaterial(),
    );
    stem.name = `hologramStem${suffix}`;
    stem.visible = false;
    stem.renderOrder = 4;
    stems.add(stem);

    const base = new THREE.Mesh(new THREE.TorusGeometry(0.0045, 0.0009, 5, 24), createHologramRingMaterial(0.55));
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

  const projectorMaterial = createHologramProjectorMaterial();
  const projector = new THREE.Mesh(
    new THREE.CylinderGeometry(PROJECTOR.topRadius, PROJECTOR.bottomRadius, PROJECTOR.height, 20, 1, true),
    projectorMaterial,
  );
  projector.name = "hologramProjector";
  projector.position.set(0, DASH.height / 2 + PROJECTOR.height / 2, 0);
  projector.renderOrder = 1;
  hologram.add(projector);

  const projectorCap = new THREE.Mesh(
    new THREE.CircleGeometry(PROJECTOR.topRadius, 20).rotateX(-Math.PI / 2),
    projectorMaterial,
  );
  projectorCap.name = "hologramProjectorCap";
  projectorCap.position.set(0, DASH.height / 2 + PROJECTOR.height, 0);
  projectorCap.renderOrder = 1;
  hologram.add(projectorCap);

  const projectionBottom = DASH.height / 2 + PROJECTOR.height;
  const projectionHeight = HOLOGRAM.centerY - projectionBottom;
  const projection = new THREE.Mesh(
    new THREE.CylinderGeometry(HOLOGRAM.radius, PROJECTOR.topRadius, projectionHeight, 32, 1, true),
    createHologramProjectionMaterial(getProjectionTexture()),
  );
  projection.name = "hologramProjectionCone";
  projection.position.set(0, projectionBottom + projectionHeight / 2, 0);
  projection.renderOrder = 2;
  hologram.add(projection);

  const map = new THREE.Group();
  map.name = "hologramMap";
  map.position.set(0, HOLOGRAM.centerY, HOLOGRAM.centerZ);
  hologram.add(map);

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(HOLOGRAM.radius, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2),
    createHologramShellMaterial(getDomeTexture(), 0.62),
  );
  dome.name = "hologramDome";
  dome.renderOrder = 3;
  map.add(dome);

  map.add(buildMapPlane());
  map.add(buildViewCone());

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
    createHologramScreenMaterial(getDashboardTexture()),
  ]);
  block.name = "dashboardBlock";
  dashboard.add(block);

  const EMBEDED_Y = DASH.height / 2 + 0.005;
  for (const side of [-1, 1] as const) {
    for (let i = 0; i < DASHBOARD_LINES.rows.length; i += 1) {
      const line = new THREE.Mesh(
        new THREE.BoxGeometry(DASHBOARD_LINES.width, DASHBOARD_LINES.height, DASHBOARD_LINES.depth),
        emissivePanelWhite,
      );
      line.name = `dashboardLine${side < 0 ? "L" : "R"}${i}`;
      line.position.set(side * DASHBOARD_LINES.x, EMBEDED_Y, DASHBOARD_LINES.rows[i]);
      dashboard.add(line);
    }
  }

  dashboard.add(buildHologram());

  return dashboard;
}
