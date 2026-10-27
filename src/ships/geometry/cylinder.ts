import * as THREE from "three";

export function cylinderZ(
  radiusTop: number,
  radiusBottom: number,
  length: number,
  material: THREE.Material,
  z: number,
  name: string,
  segments: number,
): THREE.Mesh {
  const geometry = new THREE.CylinderGeometry(radiusTop, radiusBottom, length, segments);
  geometry.rotateX(Math.PI / 2);

  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = name;
  mesh.position.z = z;

  return mesh;
}
