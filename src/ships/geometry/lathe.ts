import * as THREE from "three";

export type Profile2D = ReadonlyArray<readonly [number, number]>;

export function lathePoints(
  profile: Profile2D,
  segments: number,
  material: THREE.Material,
  target: THREE.Object3D,
): THREE.Mesh {
  const points = profile.map(([radius, y]) => new THREE.Vector2(radius, y));
  const mesh = new THREE.Mesh(new THREE.LatheGeometry(points, segments), material);
  target.add(mesh);
  return mesh;
}

export function latheShape(
  sketch: THREE.Shape,
  segments: number,
  material: THREE.Material,
  target: THREE.Object3D,
  hard = false,
): THREE.Mesh {
  const points = sketch.getPoints();
  const rows = hard
    ? points.flatMap((point, i) => (i > 0 && i < points.length - 1 ? [point, point] : [point]))
    : points;
  const mesh = new THREE.Mesh(new THREE.LatheGeometry(rows, segments), material);
  target.add(mesh);
  return mesh;
}
