import { COLUMN } from "./column.js";
import { HANGAR_COLORS } from "./materials/palette.js";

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

export const HALF_W = HANGAR.width / 2;
export const HALF_D = HANGAR.depth / 2;
export const HEIGHT = HANGAR.height;
export const WALL = HANGAR.wall;
export const SINK = HANGAR.sink;
export const FRONT_Z = HALF_D + WALL / 2;

export const PANEL = {
  depth: 0.2,
  width: 3.6,
  gap: 0.6,
  rows: [
    [1.9, 5.3],
    [5.9, 9.3],
    [9.9, 13.3],
  ] as ReadonlyArray<readonly [number, number]>,
  skirt: 1.1,
  lowerLight: 1.45,
  upperLight: 13.55,
  cornice: [13.8, 15.1] as const,
  backPanels: 8,
};

export const COLUMN_SPANS = COLUMN.positions.map((z) => [z - COLUMN.width / 2, z + COLUMN.width / 2] as const);
export const COLUMN_MARGIN = 0.45;
export const WALL_EDGE = 0.6;

export const CEILING_LIGHTS: ReadonlyArray<readonly [number, number]> = [-8, 8].flatMap((x) =>
  COLUMN.positions.map((z) => [x, z] as const),
);

export const SHELL = {
  color: HANGAR_COLORS.wall,
  metalness: 0.5,
  roughness: 0.55,
} as const;
