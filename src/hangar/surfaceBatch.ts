import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

import { HANGAR_COLORS } from "./materials/palette.js";

/** Acabado de un sólido del hangar: color, emisión y respuesta a la luz. */
export interface HangarSurfaceOptions {
  color?: number;
  roughness?: number;
  metalness?: number;
  emissive?: number;
  emissiveIntensity?: number;
}

export interface HangarSurfaceBatch {
  solid(geometry: THREE.BufferGeometry, options?: HangarSurfaceOptions): void;
  line(a: THREE.Vector3, b: THREE.Vector3, color?: number): void;
  build(name?: string): THREE.Group;
}

const plain = (geometry: THREE.BufferGeometry): THREE.BufferGeometry => {
  const normalized = geometry.index === null ? geometry : geometry.toNonIndexed();
  normalized.deleteAttribute("uv");
  return normalized;
};

const materialKey = (options: HangarSurfaceOptions): string =>
  [options.color, options.roughness, options.metalness, options.emissive, options.emissiveIntensity].join("|");

export function createHangarSurfaceBatch(): HangarSurfaceBatch {
  const fills = new Map<string, { options: HangarSurfaceOptions; geometries: THREE.BufferGeometry[] }>();
  const lines = new Map<number, number[]>();

  const solid = (geometry: THREE.BufferGeometry, options: HangarSurfaceOptions = {}): void => {
    const normalized = plain(geometry);
    const key = materialKey(options);

    const bucket = fills.get(key);
    if (bucket === undefined) {
      fills.set(key, { options, geometries: [normalized] });
    } else {
      bucket.geometries.push(normalized);
    }
  };

  const line = (a: THREE.Vector3, b: THREE.Vector3, color: number = HANGAR_COLORS.seam): void => {
    const positions = lines.get(color);
    const pair = [a.x, a.y, a.z, b.x, b.y, b.z];
    if (positions === undefined) {
      lines.set(color, pair);
    } else {
      positions.push(...pair);
    }
  };

  const build = (name = "surface-batch"): THREE.Group => {
    const group = new THREE.Group();
    group.name = name;

    for (const { options, geometries } of fills.values()) {
      const merged = mergeGeometries(geometries);
      if (merged === null) {
        continue;
      }

      const material = new THREE.MeshStandardMaterial({
        color: options.color ?? HANGAR_COLORS.wall,
        roughness: options.roughness ?? 0.6,
        metalness: options.metalness ?? 0.4,
        emissive: options.emissive ?? 0x000000,
        emissiveIntensity: options.emissiveIntensity ?? 1,
      });
      material.polygonOffset = true;
      material.polygonOffsetFactor = 1;
      material.polygonOffsetUnits = 1;

      group.add(new THREE.Mesh(merged, material));
    }

    for (const [color, positions] of lines) {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
      const segments = new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({ color }));
      segments.renderOrder = 1;
      group.add(segments);
    }

    return group;
  };

  return { solid, line, build };
}
