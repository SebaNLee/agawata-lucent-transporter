import * as THREE from "three";

export function placeRadial(
  mesh: THREE.Object3D,
  angle: number,
  radius: number,
  y: number,
  offset = 0,
  target?: THREE.Object3D,
): void {
  mesh.position.set(
    Math.cos(angle) * radius - Math.sin(angle) * offset,
    y,
    Math.sin(angle) * radius + Math.cos(angle) * offset,
  );
  mesh.rotation.y = -angle;
  target?.add(mesh);
}
