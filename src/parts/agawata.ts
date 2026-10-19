import * as THREE from "three";

import { buildFuselage } from "./agawata/fuselage.js";
import { buildLanding } from "./agawata/landing.js";
import { buildCockpit } from "./agawata/cockpit.js";
import { buildTurbine } from "./agawata/turbine.js";
import { buildWing } from "./agawata/wing.js";
import { buildRotor } from "./agawata/rotor.js";
import { buildTail } from "./agawata/tail.js";

export function buildAgawata(): THREE.Group {
  const ship = new THREE.Group();
  ship.name = "agawata-lucent-transporter";
  ship.add(buildFuselage());
  ship.add(buildLanding());
  ship.add(buildCockpit());
  for (const side of [1, -1] as const) {
    ship.add(buildTurbine(side));
    ship.add(buildWing(side));
    ship.add(buildRotor(side));
  }
  ship.add(buildTail());
  return ship;
}
