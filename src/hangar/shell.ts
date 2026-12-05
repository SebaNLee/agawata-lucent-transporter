import * as THREE from "three";

import { chamferGeometry } from "./geometry/chamfer.js";
import { evenly, gapsBetween, layoutBays, layoutPanels } from "./geometry/layout.js";
import { HANGAR_COLORS } from "./materials/palette.js";
import {
  getFloorColorTexture,
  getFloorNormalTexture,
  getHazardStripeTexture,
  getWallColorTexture,
} from "./materials/textures.js";
import { buildColumnHazardDecals, buildColumns } from "./column.js";
import {
  CEILING_LIGHTS,
  COLUMN_MARGIN,
  COLUMN_SPANS,
  FRONT_Z,
  HALF_D,
  HALF_W,
  HANGAR,
  HEIGHT,
  PANEL,
  SHELL,
  SINK,
  WALL,
  WALL_EDGE,
} from "./config.js";
import { createHangarSurfaceBatch, type HangarSurfaceBatch, type HangarSurfaceOptions } from "./surfaceBatch.js";

type Add = (
  geometry: THREE.BufferGeometry,
  position: readonly [number, number, number],
  options: HangarSurfaceOptions,
) => void;
type CladPanel = { geometry: THREE.BufferGeometry; position: [number, number, number] };
type ToPanel = (from: number, to: number, y0: number, y1: number, depth: number) => CladPanel;

const innerX = (side: 1 | -1, thickness: number): number => side * (HALF_W - thickness / 2 + SINK);
const innerZ = (thickness: number): number => -(HALF_D - thickness / 2 + SINK);

function cladWall(
  batch: HangarSurfaceBatch,
  add: Add,
  gaps: ReadonlyArray<readonly [number, number]>,
  span: readonly [number, number],
  toWorld: (along: number, y: number) => THREE.Vector3,
  toPanel: ToPanel,
  count?: number,
): void {
  const put = (
    from: number,
    to: number,
    y0: number,
    y1: number,
    depth: number,
    options: HangarSurfaceOptions,
  ): void => {
    const panel = toPanel(from, to, y0, y1, depth);
    add(panel.geometry, panel.position, options);
  };

  put(span[0] + SINK, span[1] - SINK, -SINK, PANEL.skirt, PANEL.depth, {
    color: HANGAR_COLORS.floorPlate,
    roughness: 0.55,
    metalness: 0.5,
  });
  put(span[0] + SINK, span[1] - SINK, PANEL.cornice[0], PANEL.cornice[1], PANEL.depth, {
    color: HANGAR_COLORS.beam,
    metalness: 0.5,
    roughness: 0.55,
  });

  for (const [from, to] of gaps) {
    put(from, to, PANEL.lowerLight - 0.13, PANEL.lowerLight + 0.13, 0.12, {
      color: HANGAR_COLORS.glowWarm,
      emissive: HANGAR_COLORS.glowCool,
      emissiveIntensity: 3,
      roughness: 0.85,
      metalness: 0,
    });
    put(from, to, PANEL.upperLight - 0.1, PANEL.upperLight + 0.1, 0.12, {
      color: HANGAR_COLORS.glowCool,
      emissive: HANGAR_COLORS.glowCool,
      emissiveIntensity: 3.4,
      roughness: 0.85,
      metalness: 0,
    });

    for (const [y0, y1] of PANEL.rows) {
      const panels =
        count === undefined ? layoutPanels(from, to, PANEL.width, PANEL.gap) : layoutBays(from, to, PANEL.width, count);

      for (let i = 0; i < panels.length; i++) {
        put(panels[i][0], panels[i][1], y0, y1, PANEL.depth, {
          color: 0xffffff,
          metalness: 0.5,
          roughness: 0.55,
          map: getWallColorTexture(),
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
  add(new THREE.BoxGeometry(HANGAR.width + 2 * WALL, WALL, HANGAR.depth + 2 * WALL), [0, -WALL / 2, 0], {
    name: "hangarFloor",
    color: 0xffffff,
    roughness: 0.55,
    metalness: 0.5,
    map: getFloorColorTexture(),
    normalMap: getFloorNormalTexture(),
    normalScale: [0.45, 0.45],
  });
}

function buildSideWalls(add: Add, batch: HangarSurfaceBatch): void {
  const gaps = gapsBetween(-HALF_D + WALL_EDGE, HALF_D - WALL_EDGE, COLUMN_SPANS, COLUMN_MARGIN);

  for (const side of [1, -1] as const) {
    add(
      new THREE.BoxGeometry(WALL, HEIGHT, HANGAR.depth + 2 * WALL),
      [side * (HALF_W + WALL / 2), HEIGHT / 2, 0],
      SHELL,
    );

    const toWorld = (z: number, y: number): THREE.Vector3 => new THREE.Vector3(side * (HALF_W - 0.03), y, z);
    const toPanel: ToPanel = (z0, z1, y0, y1, depth) => ({
      geometry: chamferGeometry(depth, y1 - y0, z1 - z0, 0.1),
      position: [innerX(side, depth), (y0 + y1) / 2, (z0 + z1) / 2],
    });

    cladWall(batch, add, gaps, [-HALF_D, HALF_D], toWorld, toPanel);
  }
}

function buildBackWall(add: Add, batch: HangarSurfaceBatch): void {
  add(new THREE.BoxGeometry(HANGAR.width + 2 * WALL, HEIGHT, WALL), [0, HEIGHT / 2, -(HALF_D + WALL / 2)], SHELL);

  const gaps = gapsBetween(-HALF_W + WALL_EDGE, HALF_W - WALL_EDGE, [], COLUMN_MARGIN);
  const toWorld = (x: number, y: number): THREE.Vector3 => new THREE.Vector3(x, y, -(HALF_D - 0.03));
  const toPanel: ToPanel = (x0, x1, y0, y1, depth) => ({
    geometry: chamferGeometry(x1 - x0, y1 - y0, depth, 0.1),
    position: [(x0 + x1) / 2, (y0 + y1) / 2, innerZ(depth)],
  });

  cladWall(batch, add, gaps, [-HALF_W, HALF_W], toWorld, toPanel, PANEL.backPanels);
}

function buildFrontWall(add: Add): void {
  const halfOpening = HANGAR.windowWidth / 2;
  const top = HANGAR.windowSill + HANGAR.windowHeight;

  add(
    new THREE.BoxGeometry(HANGAR.width + 2 * WALL, HANGAR.windowSill + SINK, WALL),
    [0, (HANGAR.windowSill - SINK) / 2, FRONT_Z],
    SHELL,
  );
  add(
    new THREE.BoxGeometry(HANGAR.width + 2 * WALL, HEIGHT + 0.05 - top, WALL),
    [0, (top + HEIGHT + 0.05) / 2, FRONT_Z],
    SHELL,
  );

  const jambWidth = HALF_W + WALL - halfOpening;
  for (const side of [1, -1] as const) {
    add(
      new THREE.BoxGeometry(jambWidth, HANGAR.windowHeight + 0.06, WALL),
      [side * (halfOpening + jambWidth / 2), (HANGAR.windowSill + top) / 2, FRONT_Z],
      SHELL,
    );
  }

  const frameZ = FRONT_Z - WALL / 2 - 0.17 + SINK;
  const frame = { color: HANGAR_COLORS.column, metalness: 0.5, roughness: 0.55 } as const;
  add(chamferGeometry(HANGAR.windowWidth + 1.4, 0.7, 0.34, 0.12), [0, top + 0.35, frameZ], frame);
  add(chamferGeometry(HANGAR.windowWidth + 1.4, 0.7, 0.34, 0.12), [0, HANGAR.windowSill - 0.35, frameZ], frame);
  for (const side of [1, -1] as const) {
    add(
      chamferGeometry(0.7, HANGAR.windowHeight, 0.34, 0.12),
      [side * (halfOpening + 0.35), (HANGAR.windowSill + top) / 2, frameZ],
      frame,
    );
  }

  const glow = {
    color: HANGAR_COLORS.glowCool,
    emissive: HANGAR_COLORS.glowCool,
    emissiveIntensity: 3.6,
    roughness: 0.85,
    metalness: 0,
  } as const;
  const rimZ = frameZ - 0.24;
  const rim = { half: halfOpening - 0.1, bottom: HANGAR.windowSill + 0.15, top: top - 0.15 };
  add(chamferGeometry(rim.half * 2, 0.16, 0.2, 0.04), [0, rim.top, rimZ], glow);
  add(chamferGeometry(rim.half * 2, 0.16, 0.2, 0.04), [0, rim.bottom, rimZ], glow);
  for (const side of [1, -1] as const) {
    add(
      chamferGeometry(0.16, rim.top - rim.bottom, 0.2, 0.04),
      [side * rim.half, (rim.bottom + rim.top) / 2, rimZ],
      glow,
    );
  }

  add(chamferGeometry(HANGAR.width, 0.24, 0.9, 0.1), [0, 0.1, HALF_D - 0.4], {
    color: HANGAR_COLORS.beam,
    metalness: 0.5,
    roughness: 0.55,
  });
}

function buildCeiling(add: Add): void {
  add(new THREE.BoxGeometry(HANGAR.width + 2 * WALL, WALL, HANGAR.depth + 2 * WALL), [0, HEIGHT + WALL / 2, 0], {
    name: "hangarCeiling",
    color: HANGAR_COLORS.ceiling,
    metalness: 0.5,
    roughness: 0.6,
  });

  for (const [x, z] of CEILING_LIGHTS) {
    add(chamferGeometry(3.6, 0.22, 5.4, 0.06), [x, HEIGHT + 0.02, z], {
      color: HANGAR_COLORS.beam,
      metalness: 0.5,
      roughness: 0.6,
    });
  }
}

export function buildCeilingGlow(): THREE.Group {
  const batch = createHangarSurfaceBatch();
  const add: Add = (geometry, position, options) => {
    geometry.translate(position[0], position[1], position[2]);
    batch.solid(geometry, options);
  };

  for (const [x, z] of CEILING_LIGHTS) {
    add(chamferGeometry(2.8, 0.3, 4.6, 0.08), [x, HEIGHT - 0.05, z], {
      color: HANGAR_COLORS.glowCool,
      emissive: HANGAR_COLORS.glowCool,
      emissiveIntensity: 2.6,
      roughness: 0.85,
      metalness: 0,
    });
  }

  return batch.build("ceiling-glow");
}

function buildRails(add: Add): void {
  const rail = { color: HANGAR_COLORS.column, metalness: 0.5, roughness: 0.55 } as const;

  for (const side of [1, -1] as const) {
    add(chamferGeometry(0.7, 0.55, HANGAR.depth - 2, 0.15), [side * HANGAR.railX, HEIGHT - 0.25, 0], rail);
  }

  add(chamferGeometry(2 * HANGAR.railX + 0.2, 0.5, 0.8, 0.15), [0, HEIGHT - 0.7, 0], {
    color: HANGAR_COLORS.beam,
    metalness: 0.5,
    roughness: 0.55,
  });
}

function seamGrid(batch: HangarSurfaceBatch, y: number): void {
  for (const x of evenly(-HALF_W, HALF_W, HANGAR.grid)) {
    batch.line(new THREE.Vector3(x, y, -HALF_D), new THREE.Vector3(x, y, HALF_D));
  }
  for (const z of evenly(-HALF_D, HALF_D, HANGAR.grid)) {
    batch.line(new THREE.Vector3(-HALF_W, y, z), new THREE.Vector3(HALF_W, y, z));
  }
}

function buildCeilingSeams(batch: HangarSurfaceBatch): void {
  seamGrid(batch, HEIGHT - 0.03);
}

export function buildShell(): THREE.Group {
  const batch = createHangarSurfaceBatch();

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
  buildCeilingSeams(batch);
  for (const side of [1, -1] as const) {
    buildColumns(batch, side, HALF_W, HEIGHT);
  }

  const shell = batch.build("shell");
  shell.add(buildColumnHazardDecals(HALF_W, getHazardStripeTexture()));
  return shell;
}
