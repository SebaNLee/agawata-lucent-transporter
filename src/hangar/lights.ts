import * as THREE from "three";

import { HANGAR_COLORS } from "./materials/palette.js";

export type LightCenters = ReadonlyArray<readonly [number, number]>;

const SPOT = {
  intensity: 1200,
  distance: 60,
  decay: 2,
  angle: Math.PI / 5,
  penumbra: 0.6,
  drop: 0.5,
  shadow: { mapSize: 1024, near: 1, far: 60, bias: -0.0004, normalBias: 0.05 },
} as const;

export function buildHangarLights(height: number, centers: LightCenters): THREE.Group {
  const group = new THREE.Group();
  group.name = "hangar-lights";

  for (const [x, z] of centers) {
    const spot = new THREE.SpotLight(
      HANGAR_COLORS.glowCool,
      SPOT.intensity,
      SPOT.distance,
      SPOT.angle,
      SPOT.penumbra,
      SPOT.decay,
    );
    spot.position.set(x, height - SPOT.drop, z);
    spot.target.position.set(x, 0, z);

    spot.castShadow = true;
    spot.shadow.mapSize.set(SPOT.shadow.mapSize, SPOT.shadow.mapSize);
    spot.shadow.camera.near = SPOT.shadow.near;
    spot.shadow.camera.far = SPOT.shadow.far;
    spot.shadow.bias = SPOT.shadow.bias;
    spot.shadow.normalBias = SPOT.shadow.normalBias;

    group.add(spot, spot.target);
  }

  return group;
}
