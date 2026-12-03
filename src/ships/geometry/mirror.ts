import type * as THREE from "three";

export type Profile2D = ReadonlyArray<readonly [number, number]>;

export function mirrorProfile(profile: Profile2D): Array<[number, number]> {
  return profile.map(([radius, y]): [number, number] => [radius, -y]).reverse();
}

export function mirrorCloneX(source: THREE.Object3D, name?: string): THREE.Object3D {
  const clone = source.clone();
  clone.scale.x *= -1;
  if (name !== undefined) {
    clone.name = name;
  }
  return clone;
}
