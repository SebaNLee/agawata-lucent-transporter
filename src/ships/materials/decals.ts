import * as THREE from "three";

import { canvasTexture, makeCanvas } from "../../materials/canvas.js";

const TEXTURE_ANISOTROPY = 8;
const PATCH_YELLOW = "242, 177, 58";
const PATCH_SPAN_FRACTION = 0.72;
const PATCH_WIDTH = 0.6;
const PATCH_CHORD_FRACTION = 0.75;
const PATCH_LEADING_MARGIN = 0.04;
const PATCH_TRAILING_MARGIN = 0.04;
const PATCH_SAMPLES = 10;
const PATCH_OFFSET = 0.012;

function paintWingPatch(): HTMLCanvasElement {
  const width = 256;
  const height = 512;
  const { canvas, ctx } = makeCanvas(width, height);

  ctx.clearRect(0, 0, width, height);
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, `rgba(${PATCH_YELLOW}, 0.96)`);
  gradient.addColorStop(0.65, `rgba(${PATCH_YELLOW}, 0.92)`);
  gradient.addColorStop(1, `rgba(${PATCH_YELLOW}, 0)`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  return canvas;
}

function createPatchMaterial(map: THREE.Texture): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    map,
    color: 0xffffff,
    roughness: 0.55,
    metalness: 0.35,
    transparent: true,
    depthWrite: false,
    alphaTest: 0.01,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    side: THREE.FrontSide,
  });
}

let wingPatchTexture: THREE.CanvasTexture | undefined;
let wingPatchMaterial: THREE.MeshStandardMaterial | undefined;

function getWingPatchMaterial(): THREE.MeshStandardMaterial {
  wingPatchTexture ??= canvasTexture(paintWingPatch(), {
    anisotropy: TEXTURE_ANISOTROPY,
    wrapS: THREE.ClampToEdgeWrapping,
    wrapT: THREE.ClampToEdgeWrapping,
  });
  wingPatchMaterial ??= createPatchMaterial(wingPatchTexture);
  return wingPatchMaterial;
}

function isWingSurfaceMesh(object: THREE.Mesh): boolean {
  let node: THREE.Object3D | null = object;

  while (node !== null) {
    const name = node.name.toLowerCase();

    if (name === "rotor" || name.includes("winglet")) {
      return false;
    }

    node = node.parent;
  }

  return true;
}

interface ZRange {
  readonly zMin: number;
  readonly zMax: number;
}

interface PatchAnchor {
  readonly xCenter: number;
  readonly zStart: number;
  readonly zEnd: number;
}

function chordRangeAtX(surface: THREE.Object3D, x: number): ZRange | null {
  const bounds = new THREE.Box3().setFromObject(surface);

  if (!Number.isFinite(bounds.min.z) || !Number.isFinite(bounds.max.z)) {
    return null;
  }

  let zMin = Infinity;
  let zMax = -Infinity;
  const step = 0.05;

  for (let z = bounds.min.z - 0.5; z <= bounds.max.z + 0.5; z += step) {
    if (surfaceHit(surface, x, z) !== null) {
      zMin = Math.min(zMin, z);
      zMax = Math.max(zMax, z);
    }
  }

  return Number.isFinite(zMin) && Number.isFinite(zMax) ? { zMin, zMax } : null;
}

function findPatchAnchor(surface: THREE.Object3D): PatchAnchor | null {
  surface.updateMatrixWorld(true);

  const bounds = new THREE.Box3().setFromObject(surface);
  const span = bounds.max.x - bounds.min.x;

  if (!Number.isFinite(span) || span <= 0) {
    return null;
  }

  const xCenter = bounds.min.x + span * PATCH_SPAN_FRACTION;
  const zLeft = chordRangeAtX(surface, xCenter - PATCH_WIDTH / 2);
  const zCenter = chordRangeAtX(surface, xCenter);
  const zRight = chordRangeAtX(surface, xCenter + PATCH_WIDTH / 2);

  if (zLeft === null || zCenter === null || zRight === null) {
    return null;
  }

  const zStart = Math.max(zLeft.zMin, zCenter.zMin, zRight.zMin) + PATCH_TRAILING_MARGIN;
  const leadingEdge = Math.min(zLeft.zMax, zCenter.zMax, zRight.zMax) - PATCH_LEADING_MARGIN;
  const chord = Math.min(zLeft.zMax - zLeft.zMin, zCenter.zMax - zCenter.zMin, zRight.zMax - zRight.zMin);
  const zEnd = Math.min(zStart + chord * PATCH_CHORD_FRACTION, leadingEdge);

  if (zEnd <= zStart) {
    return null;
  }

  return { xCenter, zStart, zEnd };
}

function surfaceHit(
  surface: THREE.Object3D,
  x: number,
  z: number,
): { point: THREE.Vector3; normal: THREE.Vector3 } | null {
  const raycaster = new THREE.Raycaster(new THREE.Vector3(x, 20, z), new THREE.Vector3(0, -1, 0));
  const hit = raycaster
    .intersectObject(surface, true)
    .find(
      (candidate) =>
        candidate.object instanceof THREE.Mesh &&
        isWingSurfaceMesh(candidate.object) &&
        candidate.face !== null &&
        candidate.face !== undefined,
    );

  if (hit === undefined || hit.face === null || hit.face === undefined) {
    return null;
  }

  const normalMatrix = new THREE.Matrix3().getNormalMatrix(hit.object.matrixWorld);
  const normal = hit.face.normal.clone().applyMatrix3(normalMatrix).normalize();

  return normal.y > 0.15 ? { point: hit.point.clone(), normal } : null;
}

function buildPatchGeometry(surface: THREE.Object3D, anchor: PatchAnchor): THREE.BufferGeometry | null {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const point = new THREE.Vector3();

  for (let i = 0; i <= PATCH_SAMPLES; i += 1) {
    const t = i / PATCH_SAMPLES;
    const z = THREE.MathUtils.lerp(anchor.zStart, anchor.zEnd, t);
    const left = surfaceHit(surface, anchor.xCenter - PATCH_WIDTH / 2, z);
    const right = surfaceHit(surface, anchor.xCenter + PATCH_WIDTH / 2, z);

    if (left === null || right === null) {
      return null;
    }

    for (const edge of [left, right]) {
      point.copy(edge.point).addScaledVector(edge.normal, PATCH_OFFSET);
      surface.worldToLocal(point);
      positions.push(point.x, point.y, point.z);
    }

    uvs.push(0, 1 - t, 1, 1 - t);
  }

  for (let i = 0; i < PATCH_SAMPLES; i += 1) {
    const left = i * 2;
    const right = left + 1;
    const nextLeft = left + 2;
    const nextRight = left + 3;

    indices.push(left, nextLeft, right, right, nextLeft, nextRight);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  return geometry;
}

export function buildWingDecals(surface: THREE.Object3D): THREE.Group {
  const decals = new THREE.Group();
  decals.name = "wingDecals";

  const anchor = findPatchAnchor(surface);
  if (anchor === null) {
    return decals;
  }

  const geometry = buildPatchGeometry(surface, anchor);
  if (geometry === null) {
    return decals;
  }

  const mesh = new THREE.Mesh(geometry, getWingPatchMaterial());
  mesh.name = "wingForwardYellowPatch";
  mesh.renderOrder = 1;
  decals.add(mesh);

  return decals;
}
