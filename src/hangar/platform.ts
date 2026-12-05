import * as THREE from "three";

import { HANGAR_COLORS } from "./materials/palette.js";
import { createHangarSurfaceBatch, type HangarSurfaceBatch, type HangarSurfaceOptions } from "./surfaceBatch.js";

export const PLATFORM = {
  radius: 6.6,
  height: 0.7,
  baseRadius: 8.6,
  baseHeight: 0.16,
  chamfer: 0.3,
  baseChamfer: 0.12,
  segments: 96,
  sink: 0.02,
} as const;

export const PLATFORM_TOP = 0.86;

function addDisc(
  batch: HangarSurfaceBatch,
  radius: number,
  height: number,
  chamfer: number,
  centerY: number,
  options: HangarSurfaceOptions,
): void {
  const half = height / 2;
  const c = Math.max(0, Math.min(chamfer, radius * 0.98, half * 0.98));
  const rIn = Math.max(0.01, radius - c);
  const segments = PLATFORM.segments;

  if (c <= 1e-4) {
    batch.solid(new THREE.CylinderGeometry(radius, radius, height, segments).translate(0, centerY, 0), options);
    return;
  }

  batch.solid(
    new THREE.CylinderGeometry(radius, radius, height - 2 * c, segments, 1, true).translate(0, centerY, 0),
    options,
  );
  batch.solid(
    new THREE.CylinderGeometry(rIn, radius, c, segments, 1, true).translate(0, centerY + half - c / 2, 0),
    options,
  );
  batch.solid(
    new THREE.CylinderGeometry(radius, rIn, c, segments, 1, true).translate(0, centerY - half + c / 2, 0),
    options,
  );
  batch.solid(new THREE.CircleGeometry(rIn, segments).rotateX(-Math.PI / 2).translate(0, centerY + half, 0), options);
  batch.solid(new THREE.CircleGeometry(rIn, segments).rotateX(Math.PI / 2).translate(0, centerY - half, 0), options);
}

export function buildPlatform(): THREE.Group {
  const batch = createHangarSurfaceBatch();

  const baseTop = PLATFORM_TOP - PLATFORM.height;
  addDisc(
    batch,
    PLATFORM.baseRadius,
    PLATFORM.baseHeight,
    PLATFORM.baseChamfer,
    baseTop - PLATFORM.sink - PLATFORM.baseHeight / 2,
    { color: HANGAR_COLORS.platformBase, metalness: 0.5, roughness: 0.6 },
  );

  addDisc(batch, PLATFORM.radius, PLATFORM.height, PLATFORM.chamfer, PLATFORM_TOP - PLATFORM.height / 2, {
    color: HANGAR_COLORS.platform,
    metalness: 0.5,
    roughness: 0.55,
  });

  const rimRadius = PLATFORM.radius + (PLATFORM.baseRadius - PLATFORM.radius) * 0.5;
  const rim = new THREE.TorusGeometry(rimRadius, 0.035, 8, PLATFORM.segments)
    .rotateX(-Math.PI / 2)
    .translate(0, baseTop - PLATFORM.sink + 0.006, 0);
  batch.solid(rim, {
    color: 0xe8f4ff,
    emissive: 0xe8f4ff,
    emissiveIntensity: 2.4,
    metalness: 0,
    roughness: 0.85,
  });

  return batch.build("platform");
}
