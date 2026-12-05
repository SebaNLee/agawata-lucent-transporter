import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

import { ensurePlanarUVs } from "./geometry/uv.js";
import { HANGAR_COLORS } from "./materials/palette.js";

export interface HangarSurfaceOptions {
  name?: string;
  color?: number;
  roughness?: number;
  metalness?: number;
  emissive?: number;
  emissiveIntensity?: number;
  map?: THREE.Texture;
  normalMap?: THREE.Texture;
  normalScale?: readonly [number, number];
  envMap?: THREE.Texture;
  envMapIntensity?: number;
  clearcoat?: number;
  clearcoatRoughness?: number;
}

export interface HangarSurfaceBatch {
  solid(geometry: THREE.BufferGeometry, options?: HangarSurfaceOptions): void;
  line(a: THREE.Vector3, b: THREE.Vector3, color?: number): void;
  build(name?: string): THREE.Group;
}

const plain = (geometry: THREE.BufferGeometry): THREE.BufferGeometry => {
  const normalized = geometry.index === null ? geometry : geometry.toNonIndexed();
  ensurePlanarUVs(normalized);
  return normalized;
};

const textureKey = (texture: THREE.Texture | undefined): string => texture?.uuid ?? "";

const materialKey = (options: HangarSurfaceOptions): string =>
  [
    options.color,
    options.roughness,
    options.metalness,
    options.emissive,
    options.emissiveIntensity,
    textureKey(options.map),
    textureKey(options.normalMap),
    textureKey(options.envMap),
    options.normalScale?.join(","),
    options.envMapIntensity,
    options.clearcoat,
    options.clearcoatRoughness,
  ].join("|");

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

      const materialParameters = {
        color: options.color ?? HANGAR_COLORS.wall,
        roughness: options.roughness ?? 0.6,
        metalness: options.metalness ?? 0.4,
        emissive: options.emissive ?? 0x000000,
        emissiveIntensity: options.emissiveIntensity ?? 1,
        map: options.map ?? null,
        normalMap: options.normalMap ?? null,
        ...(options.normalScale === undefined ? {} : { normalScale: new THREE.Vector2(...options.normalScale) }),
        envMap: options.envMap ?? null,
        envMapIntensity: options.envMapIntensity ?? 1,
      };

      const material =
        options.clearcoat === undefined
          ? new THREE.MeshStandardMaterial(materialParameters)
          : new THREE.MeshPhysicalMaterial({
              ...materialParameters,
              clearcoat: options.clearcoat,
              clearcoatRoughness: options.clearcoatRoughness ?? 0,
            });

      material.polygonOffset = true;
      material.polygonOffsetFactor = 1;
      material.polygonOffsetUnits = 1;

      const mesh = new THREE.Mesh(merged, material);
      if (options.name !== undefined) {
        mesh.name = options.name;
      }
      group.add(mesh);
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
