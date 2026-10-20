import * as THREE from "three";

import { chamferGeometry } from "./geometry/chamfer.js";
import { HANGAR_COLORS } from "./materials/palette.js";
import type { HangarSurfaceBatch, HangarSurfaceOptions } from "./surfaceBatch.js";

export const COLUMN = {
  protrusion: 1.6,
  base: 1.2,
  ribs: 3,
  ribHeight: 4,
  gap: 1.3,
  width: 3.2,
  bevel: 0.16,
  lights: {
    width: 1.6,
    height: 0.6,
    frame: 0.05,
    frameRise: 1.04,
    rise: 0.015,
    depth: 0.1,
    chamfer: 0.02,
    emissiveIntensity: 2.6,
  },
  positions: [-13, 0, 13],
} as const;

function columnProfile(height: number): Array<[number, number]> {
  const chamfer = COLUMN.protrusion - COLUMN.base;
  const span = COLUMN.ribs * COLUMN.ribHeight + (COLUMN.ribs - 1) * COLUMN.gap;
  const start = (height - span) / 2;
  const pitch = COLUMN.ribHeight + COLUMN.gap;

  const points: Array<[number, number]> = [[COLUMN.base, 0]];
  for (let i = 0; i < COLUMN.ribs; i++) {
    const y0 = start + i * pitch;
    const y1 = y0 + COLUMN.ribHeight;
    points.push(
      [COLUMN.base, y0],
      [COLUMN.protrusion, y0 + chamfer],
      [COLUMN.protrusion, y1 - chamfer],
      [COLUMN.base, y1],
    );
  }

  points.push([COLUMN.base, height], [0, height], [0, 0]);
  return points;
}

function addRibLights(
  batch: HangarSurfaceBatch,
  place: (geometry: THREE.BufferGeometry) => THREE.BufferGeometry,
  y0: number,
  y1: number,
): void {
  const { width, height, frame, rise, depth, chamfer, emissiveIntensity } = COLUMN.lights;

  const face = COLUMN.protrusion + COLUMN.bevel;
  const centerY = (y0 + y1) / 2;
  const halfY = height / 2;
  const halfZ = width / 2;

  const frameOptions: HangarSurfaceOptions = {
    color: HANGAR_COLORS.beam,
    metalness: 0.7,
    roughness: 0.5,
  };
  const lightOptions: HangarSurfaceOptions = {
    color: HANGAR_COLORS.glowCool,
    emissive: HANGAR_COLORS.glowCool,
    emissiveIntensity,
    roughness: 0.85,
    metalness: 0,
  };

  const barX = face - depth / 2;
  for (const sign of [1, -1] as const) {
    batch.solid(
      place(chamferGeometry(depth, frame, width, chamfer).translate(barX, centerY + sign * (halfY - frame / 2), 0)),
      frameOptions,
    );
    batch.solid(
      place(chamferGeometry(depth, height, frame, chamfer).translate(barX, centerY, sign * (halfZ - frame / 2))),
      frameOptions,
    );
  }

  const panelX = face + rise - depth / 2;
  batch.solid(
    place(chamferGeometry(depth, height - 2 * frame, width - 2 * frame, chamfer).translate(panelX, centerY, 0)),
    lightOptions,
  );
}

export function buildColumns(batch: HangarSurfaceBatch, side: 1 | -1, wallX: number, height: number): void {
  const profile = columnProfile(height);
  const bevel = Math.max(0, Math.min(COLUMN.bevel, COLUMN.width / 2 - 1e-3));
  const shape = new THREE.Shape(profile.map(([x, y]) => new THREE.Vector2(x, y)));
  const depth = COLUMN.width - 2 * bevel;
  const span = COLUMN.ribs * COLUMN.ribHeight + (COLUMN.ribs - 1) * COLUMN.gap;
  const start = (height - span) / 2;
  const pitch = COLUMN.ribHeight + COLUMN.gap;

  for (const z of COLUMN.positions) {
    const place = (geometry: THREE.BufferGeometry): THREE.BufferGeometry => {
      if (side > 0) {
        geometry.rotateY(Math.PI);
        geometry.translate(wallX, 0, z);
      } else {
        geometry.translate(-wallX, 0, z);
      }
      return geometry;
    };

    const body = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: bevel > 0,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 1,
      steps: 1,
      curveSegments: 1,
    });
    body.translate(0, 0, bevel - COLUMN.width / 2);
    batch.solid(place(body), { color: HANGAR_COLORS.column, roughness: 0.85, metalness: 0.15 });

    for (let i = 0; i < COLUMN.ribs; i++) {
      const y0 = start + i * pitch;
      addRibLights(batch, place, y0, y0 + COLUMN.ribHeight);
    }
  }
}
