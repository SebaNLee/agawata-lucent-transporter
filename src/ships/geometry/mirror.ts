export type Profile2D = ReadonlyArray<readonly [number, number]>;

export function mirrorProfile(profile: Profile2D): Array<[number, number]> {
  return profile.map(([radius, y]): [number, number] => [radius, -y]).reverse();
}
