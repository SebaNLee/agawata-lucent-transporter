import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

import { ensurePlanarUVs } from "./uv.js";

export interface MergeStaticMeshesOptions {
  readonly exclude?: (object: THREE.Object3D) => boolean;
}

export interface MergeStaticMeshesResult {
  readonly merged: number;
  readonly removed: number;
}

interface Bucket {
  readonly material: THREE.Material;
  readonly geometries: THREE.BufferGeometry[];
  readonly meshes: THREE.Mesh[];
  castShadow: boolean;
  receiveShadow: boolean;
  readonly renderOrder: number;
  readonly visible: boolean;
}

const KEPT_ATTRIBUTES = new Set(["position", "normal", "uv"]);

/**
 * Reverses the triangle winding of a geometry, keeping every vertex attribute aligned.
 * Needed after baking a mirror transform into a geometry: the renderer compensates
 * negative-determinant object matrices, but that information is lost once merged.
 */
function flipWinding(geometry: THREE.BufferGeometry): void {
  const index = geometry.index;

  if (index !== null) {
    for (let i = 0; i < index.count; i += 3) {
      const second = index.getX(i + 1);
      index.setX(i + 1, index.getX(i + 2));
      index.setX(i + 2, second);
    }

    index.needsUpdate = true;
    return;
  }

  for (const attribute of Object.values(geometry.attributes)) {
    const array = attribute.array;
    const { itemSize } = attribute;

    for (let i = 0; i < attribute.count; i += 3) {
      for (let component = 0; component < itemSize; component += 1) {
        const second = (i + 1) * itemSize + component;
        const third = (i + 2) * itemSize + component;
        const value = array[second];
        array[second] = array[third];
        array[third] = value;
      }
    }

    attribute.needsUpdate = true;
  }
}

function prepareGeometry(geometry: THREE.BufferGeometry): boolean {
  if (geometry.getAttribute("position") === undefined) {
    return false;
  }

  if (geometry.getAttribute("normal") === undefined) {
    geometry.computeVertexNormals();
  }

  if (geometry.getAttribute("uv") === undefined) {
    ensurePlanarUVs(geometry);
  }

  if (geometry.getAttribute("normal") === undefined || geometry.getAttribute("uv") === undefined) {
    return false;
  }

  for (const attribute of Object.keys(geometry.attributes)) {
    if (!KEPT_ATTRIBUTES.has(attribute)) {
      geometry.deleteAttribute(attribute);
    }
  }

  return true;
}

function bucketKey(mesh: THREE.Mesh, material: THREE.Material): string {
  return `${material.uuid}|${mesh.renderOrder}|${mesh.visible ? "visible" : "hidden"}`;
}

function collectCandidates(root: THREE.Object3D, options: MergeStaticMeshesOptions): Set<THREE.Mesh> {
  const candidates = new Set<THREE.Mesh>();

  const visit = (object: THREE.Object3D): void => {
    if (object !== root && options.exclude?.(object) === true) {
      return;
    }

    if (
      object !== root &&
      object instanceof THREE.Mesh &&
      !(object instanceof THREE.InstancedMesh) &&
      !(object instanceof THREE.SkinnedMesh) &&
      !Array.isArray(object.material)
    ) {
      candidates.add(object);
    }

    for (const child of object.children) {
      visit(child);
    }
  };

  visit(root);
  return candidates;
}

/**
 * Converts static meshes to a single mesh, for optimization.
 */
export function mergeStaticMeshes(
  root: THREE.Object3D,
  options: MergeStaticMeshesOptions = {},
): MergeStaticMeshesResult {
  root.updateWorldMatrix(true, true);

  const inverseRoot = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const candidates = collectCandidates(root, options);
  const removable = (mesh: THREE.Mesh): boolean => mesh.children.length === 0;

  const buckets = new Map<string, Bucket>();

  for (const mesh of candidates) {
    if (!removable(mesh)) {
      continue;
    }

    const material = mesh.material as THREE.Material;
    const key = bucketKey(mesh, material);

    let bucket = buckets.get(key);
    if (bucket === undefined) {
      bucket = {
        material,
        geometries: [],
        meshes: [],
        castShadow: false,
        receiveShadow: false,
        renderOrder: mesh.renderOrder,
        visible: mesh.visible,
      };
      buckets.set(key, bucket);
    }

    const geometry = mesh.geometry.clone();
    const matrix = new THREE.Matrix4().multiplyMatrices(inverseRoot, mesh.matrixWorld);
    geometry.applyMatrix4(matrix);

    if (matrix.determinant() < 0) {
      flipWinding(geometry);
    }

    if (!prepareGeometry(geometry)) {
      geometry.dispose();
      continue;
    }

    bucket.geometries.push(geometry);
    bucket.meshes.push(mesh);
    bucket.castShadow ||= mesh.castShadow;
    bucket.receiveShadow ||= mesh.receiveShadow;
  }

  let merged = 0;
  let removed = 0;

  for (const bucket of buckets.values()) {
    if (bucket.meshes.length < 2) {
      continue;
    }

    const allIndexed = bucket.geometries.every((geometry) => geometry.index !== null);
    const prepared = allIndexed
      ? bucket.geometries
      : bucket.geometries.map((geometry) => {
          if (geometry.index === null) {
            return geometry;
          }

          const flat = geometry.toNonIndexed();
          geometry.dispose();
          return flat;
        });

    const geometry = mergeGeometries(prepared, false);

    if (geometry === null) {
      for (const source of prepared) {
        source.dispose();
      }
      continue;
    }

    for (const source of prepared) {
      source.dispose();
    }

    const mesh = new THREE.Mesh(geometry, bucket.material);
    mesh.name = `${root.name || "merged"}:${bucket.material.name || bucket.material.type}`;
    mesh.castShadow = bucket.castShadow;
    mesh.receiveShadow = bucket.receiveShadow;
    mesh.renderOrder = bucket.renderOrder;
    mesh.visible = bucket.visible;

    root.add(mesh);

    for (const source of bucket.meshes) {
      source.removeFromParent();
    }

    merged += 1;
    removed += bucket.meshes.length;
  }

  return { merged, removed };
}
