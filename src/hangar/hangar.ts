import * as THREE from "three";

import { chamferedBox } from "../geometry/chamfer.js";
import { HANGAR_COLORS } from "./colors.js";
import { createSurfaceBatch, type SurfaceBatch, type SurfaceOptions } from "./surfaceBatch.js";
import { markShadows } from "../scene/shadows.js";
import { COLUMN, buildColumns } from "./column.js";
import { buildHangarLights } from "./lights.js";
import { PLATFORM_TOP, buildPlatform } from "./platform.js";

export const HANGAR = {
  width: 34,
  depth: 40,
  height: 16,
  wall: 0.7,
  chamfer: 0.32,
  railX: 4.6,
  windowWidth: 26,
  windowHeight: 11.5,
  windowSill: 1,
  grid: 4,
  sink: 0.02,
} as const;

const HALF_W = HANGAR.width / 2;
const HALF_D = HANGAR.depth / 2;
const HEIGHT = HANGAR.height;
const WALL = HANGAR.wall;
const SINK = HANGAR.sink;
const FRONT_Z = HALF_D + WALL / 2;

const PANEL = {
  depth: 0.22,
  width: 3.6,
  gap: 0.6,
  rows: [
    [1.9, 5.3],
    [5.9, 9.3],
    [9.9, 13.3],
  ] as ReadonlyArray<readonly [number, number]>,
  skirt: 1.1,
  amber: 1.45,
  cool: 13.55,
  cornice: [13.8, 15.1] as const,
  backPanels: 8,
};

const COLUMN_SPANS = COLUMN.positions.map((z) => [z - COLUMN.width / 2, z + COLUMN.width / 2] as const);
const COLUMN_MARGIN = 0.45;
const WALL_EDGE = 0.6;

export const CEILING_LIGHTS: ReadonlyArray<readonly [number, number]> = [-8, 8].flatMap((x) =>
  COLUMN.positions.map((z) => [x, z] as const),
);

const SHELL = { color: HANGAR_COLORS.wall, finish: "satin", metalness: 0.5, roughness: 0.55 } as const;

type Add = (
  geometry: THREE.BufferGeometry,
  position: readonly [number, number, number],
  options: SurfaceOptions,
) => void;
type CladPanel = { geometry: THREE.BufferGeometry; position: [number, number, number] };
type ToPanel = (from: number, to: number, y0: number, y1: number, depth: number) => CladPanel;

const innerX = (side: 1 | -1, thickness: number): number => side * (HALF_W - thickness / 2 + SINK);
const innerZ = (thickness: number): number => -(HALF_D - thickness / 2 + SINK);

function gapsBetween(
  from: number,
  to: number,
  spans: ReadonlyArray<readonly [number, number]>,
  margin: number,
): Array<readonly [number, number]> {
  const blocked = spans.map(([a, b]): [number, number] => [a - margin, b + margin]).sort((p, q) => p[0] - q[0]);

  const gaps: Array<readonly [number, number]> = [];
  let cursor = from;
  for (const [a, b] of blocked) {
    if (a > cursor) {
      gaps.push([cursor, Math.min(a, to)]);
    }
    cursor = Math.max(cursor, b);
  }
  if (cursor < to) {
    gaps.push([cursor, to]);
  }

  return gaps.filter(([a, b]) => b - a > 0.2);
}

function layoutPanels(start: number, end: number, width: number, gap: number): Array<readonly [number, number]> {
  const count = Math.max(1, Math.floor((end - start + gap) / (width + gap)));
  const total = count * width + (count - 1) * gap;
  let cursor = start + (end - start - total) / 2;

  const panels: Array<readonly [number, number]> = [];
  for (let i = 0; i < count; i++) {
    panels.push([cursor, cursor + width]);
    cursor += width + gap;
  }
  return panels;
}

function layoutBays(start: number, end: number, width: number, count: number): Array<readonly [number, number]> {
  const step = (end - start) / count;
  return Array.from({ length: count }, (_, i) => {
    const center = start + step * (i + 0.5);
    return [center - width / 2, center + width / 2] as const;
  });
}

function cladWall(
  batch: SurfaceBatch,
  add: Add,
  gaps: ReadonlyArray<readonly [number, number]>,
  span: readonly [number, number],
  toWorld: (along: number, y: number) => THREE.Vector3,
  toPanel: ToPanel,
  count?: number,
): void {
  const put = (from: number, to: number, y0: number, y1: number, depth: number, options: SurfaceOptions): void => {
    const panel = toPanel(from, to, y0, y1, depth);
    add(panel.geometry, panel.position, options);
  };

  put(span[0] + SINK, span[1] - SINK, -SINK, PANEL.skirt, PANEL.depth, {
    color: HANGAR_COLORS.floorPlate,
    finish: "satin",
    metalness: 0.45,
  });
  put(span[0] + SINK, span[1] - SINK, PANEL.cornice[0], PANEL.cornice[1], PANEL.depth, {
    color: HANGAR_COLORS.beam,
    finish: "metal",
    metalness: 0.7,
    roughness: 0.5,
  });

  for (const [from, to] of gaps) {
    put(from, to, PANEL.amber - 0.13, PANEL.amber + 0.13, 0.12, {
      color: HANGAR_COLORS.glowWarm,
      emissive: HANGAR_COLORS.glowWarmEmissive,
      emissiveIntensity: 3,
      finish: "matte",
    });
    put(from, to, PANEL.cool - 0.1, PANEL.cool + 0.1, 0.12, {
      color: HANGAR_COLORS.glowCool,
      emissive: HANGAR_COLORS.glowCoolEmissive,
      emissiveIntensity: 3.4,
      finish: "matte",
    });

    for (const [y0, y1] of PANEL.rows) {
      const panels =
        count === undefined ? layoutPanels(from, to, PANEL.width, PANEL.gap) : layoutBays(from, to, PANEL.width, count);

      for (let i = 0; i < panels.length; i++) {
        put(panels[i][0], panels[i][1], y0, y1, PANEL.depth, {
          color: HANGAR_COLORS.wallPanel,
          finish: "satin",
          metalness: 0.55,
          roughness: 0.5,
        });

        if (i < panels.length - 1) {
          const boundary = (panels[i][1] + panels[i + 1][0]) / 2;
          batch.line(toWorld(boundary, y0), toWorld(boundary, y1));
        }
      }
    }

    for (let r = 0; r < PANEL.rows.length - 1; r++) {
      const y = (PANEL.rows[r][1] + PANEL.rows[r + 1][0]) / 2;
      batch.line(toWorld(from, y), toWorld(to, y));
    }
  }
}

function buildFloor(add: Add): void {
  add(chamferedBox(HANGAR.width + 2 * WALL, WALL, HANGAR.depth + 2 * WALL, HANGAR.chamfer), [0, -WALL / 2, 0], {
    color: HANGAR_COLORS.floor,
    finish: "matte",
    roughness: 0.8,
    metalness: 0.3,
  });
}

function buildSideWalls(add: Add, batch: SurfaceBatch): void {
  const gaps = gapsBetween(-HALF_D + WALL_EDGE, HALF_D - WALL_EDGE, COLUMN_SPANS, COLUMN_MARGIN);

  for (const side of [1, -1] as const) {
    add(chamferedBox(WALL, HEIGHT, HANGAR.depth, HANGAR.chamfer), [side * (HALF_W + WALL / 2), HEIGHT / 2, 0], SHELL);

    const toWorld = (z: number, y: number): THREE.Vector3 => new THREE.Vector3(side * (HALF_W - 0.03), y, z);
    const toPanel: ToPanel = (z0, z1, y0, y1, depth) => ({
      geometry: chamferedBox(depth, y1 - y0, z1 - z0, 0.1),
      position: [innerX(side, depth), (y0 + y1) / 2, (z0 + z1) / 2],
    });

    cladWall(batch, add, gaps, [-HALF_D, HALF_D], toWorld, toPanel);
  }
}

function buildBackWall(add: Add, batch: SurfaceBatch): void {
  add(
    chamferedBox(HANGAR.width + 2 * WALL, HEIGHT, WALL, HANGAR.chamfer),
    [0, HEIGHT / 2, -(HALF_D + WALL / 2)],
    SHELL,
  );

  const gaps = gapsBetween(-HALF_W + WALL_EDGE, HALF_W - WALL_EDGE, [], COLUMN_MARGIN);
  const toWorld = (x: number, y: number): THREE.Vector3 => new THREE.Vector3(x, y, -(HALF_D - 0.03));
  const toPanel: ToPanel = (x0, x1, y0, y1, depth) => ({
    geometry: chamferedBox(x1 - x0, y1 - y0, depth, 0.1),
    position: [(x0 + x1) / 2, (y0 + y1) / 2, innerZ(depth)],
  });

  cladWall(batch, add, gaps, [-HALF_W, HALF_W], toWorld, toPanel, PANEL.backPanels);
}

function buildFrontWall(add: Add): void {
  const halfOpening = HANGAR.windowWidth / 2;
  const top = HANGAR.windowSill + HANGAR.windowHeight;

  add(
    chamferedBox(HANGAR.width + 2 * WALL, HANGAR.windowSill + SINK, WALL, HANGAR.chamfer),
    [0, (HANGAR.windowSill - SINK) / 2, FRONT_Z],
    SHELL,
  );
  add(
    chamferedBox(HANGAR.width + 2 * WALL, HEIGHT + 0.05 - top, WALL, HANGAR.chamfer),
    [0, (top + HEIGHT + 0.05) / 2, FRONT_Z],
    SHELL,
  );

  const jambWidth = HALF_W + WALL - halfOpening;
  for (const side of [1, -1] as const) {
    add(
      chamferedBox(jambWidth, HANGAR.windowHeight + 0.06, WALL, HANGAR.chamfer),
      [side * (halfOpening + jambWidth / 2), (HANGAR.windowSill + top) / 2, FRONT_Z],
      SHELL,
    );
  }

  const frameZ = FRONT_Z - WALL / 2 - 0.17 + SINK;
  const frame = { color: HANGAR_COLORS.column, finish: "metal", metalness: 0.85, roughness: 0.35 } as const;
  add(chamferedBox(HANGAR.windowWidth + 1.4, 0.7, 0.34, 0.12), [0, top + 0.35, frameZ], frame);
  add(chamferedBox(HANGAR.windowWidth + 1.4, 0.7, 0.34, 0.12), [0, HANGAR.windowSill - 0.35, frameZ], frame);
  for (const side of [1, -1] as const) {
    add(
      chamferedBox(0.7, HANGAR.windowHeight, 0.34, 0.12),
      [side * (halfOpening + 0.35), (HANGAR.windowSill + top) / 2, frameZ],
      frame,
    );
  }

  const glow = {
    color: HANGAR_COLORS.glowCool,
    emissive: HANGAR_COLORS.glowCoolEmissive,
    emissiveIntensity: 3.6,
    finish: "matte",
  } as const;
  const rimZ = frameZ - 0.24;
  const rim = { half: halfOpening - 0.1, bottom: HANGAR.windowSill + 0.15, top: top - 0.15 };
  add(chamferedBox(rim.half * 2, 0.16, 0.2, 0.04), [0, rim.top, rimZ], glow);
  add(chamferedBox(rim.half * 2, 0.16, 0.2, 0.04), [0, rim.bottom, rimZ], glow);
  for (const side of [1, -1] as const) {
    add(chamferedBox(0.16, rim.top - rim.bottom, 0.2, 0.04), [side * rim.half, (rim.bottom + rim.top) / 2, rimZ], glow);
  }

  add(chamferedBox(HANGAR.width, 0.24, 0.9, 0.1), [0, 0.1, HALF_D - 0.4], {
    color: HANGAR_COLORS.beam,
    finish: "metal",
    metalness: 0.7,
    roughness: 0.5,
  });
}

function buildCeiling(add: Add): void {
  add(chamferedBox(HANGAR.width + 2 * WALL, WALL, HANGAR.depth + 2 * WALL, HANGAR.chamfer), [0, HEIGHT + WALL / 2, 0], {
    color: HANGAR_COLORS.ceiling,
    finish: "satin",
    metalness: 0.5,
    roughness: 0.6,
  });

  for (const [x, z] of CEILING_LIGHTS) {
    add(chamferedBox(3.6, 0.22, 5.4, 0.06), [x, HEIGHT + 0.02, z], {
      color: HANGAR_COLORS.beam,
      finish: "metal",
      metalness: 0.7,
      roughness: 0.5,
    });
    add(chamferedBox(2.8, 0.3, 4.6, 0.08), [x, HEIGHT - 0.05, z], {
      color: HANGAR_COLORS.glowCool,
      emissive: HANGAR_COLORS.glowCoolEmissive,
      emissiveIntensity: 2.6,
      finish: "matte",
    });
  }
}

function buildRails(add: Add): void {
  const rail = { color: HANGAR_COLORS.column, finish: "metal", metalness: 0.85, roughness: 0.35 } as const;

  for (const side of [1, -1] as const) {
    add(chamferedBox(0.7, 0.55, HANGAR.depth - 2, 0.15), [side * HANGAR.railX, HEIGHT - 0.25, 0], rail);
  }

  add(chamferedBox(2 * HANGAR.railX + 0.2, 0.5, 0.8, 0.15), [0, HEIGHT - 0.7, 0], {
    color: HANGAR_COLORS.beam,
    finish: "metal",
    metalness: 0.8,
    roughness: 0.4,
  });
}

function evenly(from: number, to: number, count: number): number[] {
  const step = (to - from) / count;
  return Array.from({ length: count - 1 }, (_, i) => from + step * (i + 1));
}

function seamGrid(batch: SurfaceBatch, y: number): void {
  for (const x of evenly(-HALF_W, HALF_W, HANGAR.grid)) {
    batch.line(new THREE.Vector3(x, y, -HALF_D), new THREE.Vector3(x, y, HALF_D));
  }
  for (const z of evenly(-HALF_D, HALF_D, HANGAR.grid)) {
    batch.line(new THREE.Vector3(-HALF_W, y, z), new THREE.Vector3(HALF_W, y, z));
  }
}

function buildSeams(batch: SurfaceBatch): void {
  seamGrid(batch, 0.03); // piso (el tramo central queda tapado por el plinto)
  seamGrid(batch, HEIGHT - 0.03); // techo
}

function buildShell(): THREE.Group {
  const batch = createSurfaceBatch();

  const add: Add = (geometry, position, options) => {
    geometry.translate(position[0], position[1], position[2]);
    batch.solid(geometry, options);
  };

  buildFloor(add);
  buildSideWalls(add, batch);
  buildBackWall(add, batch);
  buildFrontWall(add);
  buildCeiling(add);
  buildRails(add);
  buildSeams(batch);
  for (const side of [1, -1] as const) {
    buildColumns(batch, side, HALF_W, HEIGHT);
  }

  return batch.build("shell");
}

export function standOnPlatform(object: THREE.Object3D): void {
  const bounds = new THREE.Box3().setFromObject(object);
  object.position.y = PLATFORM_TOP - bounds.min.y;
}

export function buildHangar(ship?: THREE.Object3D): THREE.Group {
  const group = new THREE.Group();
  group.name = "hangar";
  group.add(buildShell(), buildPlatform(), buildHangarLights(HEIGHT, CEILING_LIGHTS));

  if (ship !== undefined) {
    standOnPlatform(ship);
    group.add(ship);
  }

  markShadows(group);

  return group;
}
