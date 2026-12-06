import * as THREE from "three";

const UV_EPSILON = 1e-4;

function isUnitRangeUV(geometry: THREE.BufferGeometry): boolean {
  const uv = geometry.getAttribute("uv");

  if (uv === undefined) {
    return false;
  }

  for (let i = 0; i < uv.count; i += 1) {
    const u = uv.getX(i);
    const v = uv.getY(i);

    if (u < -UV_EPSILON || u > 1 + UV_EPSILON || v < -UV_EPSILON || v > 1 + UV_EPSILON) {
      return false;
    }
  }

  return true;
}

/**
 * Adds planar UV coordinates for geometries that to no have these (example: ConvexGeometry)
 */
export function ensurePlanarUVs(geometry: THREE.BufferGeometry): void {
  if (isUnitRangeUV(geometry)) {
    return;
  }

  if (geometry.getAttribute("normal") === undefined) {
    geometry.computeVertexNormals();
  }

  const positions = geometry.getAttribute("position");
  const normals = geometry.getAttribute("normal");

  if (positions === undefined || normals === undefined) {
    return;
  }

  const bounds = new THREE.Box3();
  const point = new THREE.Vector3();

  for (let i = 0; i < positions.count; i += 1) {
    bounds.expandByPoint(point.set(positions.getX(i), positions.getY(i), positions.getZ(i)));
  }

  const size = bounds.getSize(new THREE.Vector3());
  const sx = Math.max(size.x, 1e-6);
  const sy = Math.max(size.y, 1e-6);
  const sz = Math.max(size.z, 1e-6);
  const uv = new Float32Array(positions.count * 2);
  const normal = new THREE.Vector3();

  for (let i = 0; i < positions.count; i += 1) {
    const x = positions.getX(i);
    const y = positions.getY(i);
    const z = positions.getZ(i);
    normal.fromBufferAttribute(normals, i);

    const ax = Math.abs(normal.x);
    const ay = Math.abs(normal.y);
    const az = Math.abs(normal.z);

    let u: number;
    let v: number;

    if (ax >= ay && ax >= az) {
      u = (z - bounds.min.z) / sz;
      v = (y - bounds.min.y) / sy;
    } else if (ay >= az) {
      u = (x - bounds.min.x) / sx;
      v = (z - bounds.min.z) / sz;
    } else {
      u = (x - bounds.min.x) / sx;
      v = (y - bounds.min.y) / sy;
    }

    uv[i * 2] = u;
    uv[i * 2 + 1] = v;
  }

  geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
}

export function ensureObjectUVs(root: THREE.Object3D): void {
  root.traverse((object) => {
    if (object instanceof THREE.Mesh) {
      ensurePlanarUVs(object.geometry);
    }
  });
}
