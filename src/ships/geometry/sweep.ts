import * as THREE from "three";

export type SweepSectionPoint = readonly [number, number];

export interface SweepFrame {
  readonly center: THREE.Vector3;
  readonly tangent: THREE.Vector3;
  readonly chord: THREE.Vector3;
  readonly normal: THREE.Vector3;
}

export interface SweptGeometryOptions {
  readonly curve: THREE.Curve<THREE.Vector3>;
  readonly segments: number;
  readonly section: (t: number) => ReadonlyArray<SweepSectionPoint>;
  readonly up?: THREE.Vector3;
  readonly caps?: boolean;
}

const WORLD_UP = new THREE.Vector3(0, 1, 0);

export function sampleSweepFrame(
  curve: THREE.Curve<THREE.Vector3>,
  t: number,
  up: THREE.Vector3 = WORLD_UP,
): SweepFrame {
  const center = curve.getPointAt(t);
  const tangent = curve.getTangentAt(t).normalize();
  const normal = up.clone().addScaledVector(tangent, -up.dot(tangent));

  if (normal.lengthSq() < 1e-8) {
    const fallback = Math.abs(tangent.z) < 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0);
    normal.copy(fallback).addScaledVector(tangent, -fallback.dot(tangent));
  }

  normal.normalize();

  const chord = new THREE.Vector3().crossVectors(tangent, normal).normalize();

  return { center, tangent, chord, normal };
}

function addCap(
  section: ReadonlyArray<THREE.Vector2>,
  ring: ReadonlyArray<THREE.Vector3>,
  outward: THREE.Vector3,
  positions: number[],
  uvs: number[],
  indices: number[],
): void {
  const faces = THREE.ShapeUtils.triangulateShape([...section], []);
  const base = positions.length / 3;
  const bounds = new THREE.Box2().setFromPoints([...section]);
  const size = bounds.getSize(new THREE.Vector2());
  const scaleX = Math.max(size.x, 1e-6);
  const scaleY = Math.max(size.y, 1e-6);

  for (let i = 0; i < ring.length; i += 1) {
    const point = ring[i];
    positions.push(point.x, point.y, point.z);
    uvs.push((section[i].x - bounds.min.x) / scaleX, (section[i].y - bounds.min.y) / scaleY);
  }

  const ab = new THREE.Vector3();
  const ac = new THREE.Vector3();
  const faceNormal = new THREE.Vector3();

  for (const [a, b, c] of faces) {
    ab.subVectors(ring[b], ring[a]);
    ac.subVectors(ring[c], ring[a]);
    faceNormal.crossVectors(ab, ac);

    if (faceNormal.dot(outward) >= 0) {
      indices.push(base + a, base + b, base + c);
    } else {
      indices.push(base + a, base + c, base + b);
    }
  }
}

export function buildSweptGeometry(options: SweptGeometryOptions): THREE.BufferGeometry {
  const { curve, segments, section, caps = true } = options;
  const up = options.up ?? WORLD_UP;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const rings: THREE.Vector3[][] = [];
  const sections: THREE.Vector2[][] = [];
  const frames: SweepFrame[] = [];
  let pointCount = -1;

  for (let i = 0; i <= segments; i += 1) {
    const t = i / segments;
    const frame = sampleSweepFrame(curve, t, up);
    const points = section(t);

    if (points.length < 3) {
      throw new Error("buildSweptGeometry: section needs at least 3 points");
    }

    if (pointCount === -1) {
      pointCount = points.length;
    } else if (points.length !== pointCount) {
      throw new Error("buildSweptGeometry: all sections must have the same number of points");
    }

    const ring: THREE.Vector3[] = [];
    const section2D: THREE.Vector2[] = [];

    for (let j = 0; j < pointCount; j += 1) {
      const [chordOffset, normalOffset] = points[j];
      const point = frame.center
        .clone()
        .addScaledVector(frame.chord, chordOffset)
        .addScaledVector(frame.normal, normalOffset);

      ring.push(point);
      section2D.push(new THREE.Vector2(chordOffset, normalOffset));
      positions.push(point.x, point.y, point.z);
      uvs.push(t, j / pointCount);
    }

    rings.push(ring);
    sections.push(section2D);
    frames.push(frame);
  }

  for (let i = 0; i < segments; i += 1) {
    const current = i * pointCount;
    const next = (i + 1) * pointCount;

    for (let j = 0; j < pointCount; j += 1) {
      const nextJ = (j + 1) % pointCount;
      const a = current + j;
      const b = current + nextJ;
      const c = next + j;
      const d = next + nextJ;

      indices.push(a, c, b, b, c, d);
    }
  }

  if (caps) {
    addCap(sections[0], rings[0], frames[0].tangent.clone().negate(), positions, uvs, indices);
    addCap(
      sections[sections.length - 1],
      rings[rings.length - 1],
      frames[frames.length - 1].tangent.clone(),
      positions,
      uvs,
      indices,
    );
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  return geometry;
}
