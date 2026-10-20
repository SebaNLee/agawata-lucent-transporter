import * as THREE from "three";

import { DEFAULT_ENGINE_PARAMS, DEFAULT_WING_PARAMS } from "../core/params.js";
import type { Side } from "../core/types.js";
import { buildFuselageAssembly } from "./fuselage/index.js";
import { ENGINE_VARIANTS, WING_VARIANTS, type EngineId, type WingId } from "./registry.js";

export interface AgawataVariantSelection {
  readonly wing: WingId;
  readonly engine: EngineId;
  // TODO weapons
}

export const AGAWATA_VARIANTS: AgawataVariantSelection = {
  wing: "alpha",
  engine: "alpha",
};

type MountKind = "wing" | "engine";

interface ShipMount {
  readonly kind: MountKind;
  readonly side: Side;
}

const SHIP_MOUNTS: ReadonlyArray<ShipMount> = [
  { kind: "wing", side: 1 },
  { kind: "wing", side: -1 },
  { kind: "engine", side: 1 },
  { kind: "engine", side: -1 },
];

export function buildAgawata(): THREE.Group {
  const ship = new THREE.Group();
  ship.name = "agawata-lucent-transporter";
  ship.add(buildFuselageAssembly());

  for (const mount of SHIP_MOUNTS) {
    const context = { side: mount.side };

    switch (mount.kind) {
      case "wing":
        ship.add(WING_VARIANTS[AGAWATA_VARIANTS.wing].build(DEFAULT_WING_PARAMS, context));
        break;
      case "engine":
        ship.add(ENGINE_VARIANTS[AGAWATA_VARIANTS.engine].build(DEFAULT_ENGINE_PARAMS, context));
        break;
      // TODO weapons
    }
  }

  return ship;
}
