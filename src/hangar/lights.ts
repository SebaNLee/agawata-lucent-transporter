import * as THREE from "three";

import { HANGAR_COLORS } from "./materials/palette.js";
import { buildCeilingGlow } from "./shell.js";

export type LightCenters = ReadonlyArray<readonly [number, number]>;

export interface HangarLighting {
  readonly root: THREE.Group;
  readonly enabled: boolean;
  setEnabled(enabled: boolean): void;
  toggle(): boolean;
}

const SPOT = {
  intensity: 1200,
  distance: 60,
  decay: 2,
  angle: Math.PI / 5,
  penumbra: 0.6,
  drop: 0.5,
} as const;

export function buildHangarLights(height: number, centers: LightCenters): HangarLighting {
  const root = new THREE.Group();
  root.name = "hangar-lights";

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

    root.add(spot, spot.target);
  }

  root.add(buildCeilingGlow());

  let enabled = true;
  const setEnabled = (next: boolean): void => {
    enabled = next;
    root.visible = next;
  };

  return {
    root,
    get enabled(): boolean {
      return enabled;
    },
    setEnabled,
    toggle(): boolean {
      setEnabled(!enabled);
      return enabled;
    },
  };
}
