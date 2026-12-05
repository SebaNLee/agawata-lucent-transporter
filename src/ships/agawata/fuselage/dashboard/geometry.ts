import * as THREE from "three";

import {
  createHologramBeamMaterial,
  createHologramMarkerMaterial,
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
import { DASH, DASHBOARD_LINES, HOLOGRAM, MARKER_SIZE } from "./config.js";
import { getBeamTexture, getCylinderTexture, getDashboardTexture, getDomeTexture } from "./textures.js";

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
    createHologramBeamMaterial(getBeamTexture()),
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
    createHologramShellMaterial(getDomeTexture(), 0.62),
  );
  dome.name = "hologramDome";
  dome.renderOrder = 3;
  map.add(dome);

  const skirt = new THREE.Mesh(
    new THREE.CylinderGeometry(HOLOGRAM.radius, HOLOGRAM.radius * 0.82, HOLOGRAM.cylinderHeight, 64, 1, true),
    createHologramShellMaterial(getCylinderTexture(), 0.5),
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
    createHologramScreenMaterial(getDashboardTexture()),
  ]);
  block.name = "dashboardBlock";
  dashboard.add(block);

  // Rallitas emisivas: 4 por lado, simétricas y del mismo largo.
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
