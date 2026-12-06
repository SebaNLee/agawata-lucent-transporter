import * as THREE from "three";

import { ensureObjectUVs } from "../../geometry/uv.js";
import { buildBelly } from "./belly.js";
import { buildCockpit } from "./cockpit.js";
import { buildFuselage } from "./hull.js";
import { buildLandingGear } from "./landingGear.js";
import { buildTail } from "./tail.js";
import { buildMiniThrusters } from "./thrusters.js";

export function buildFuselageAssembly(): THREE.Group {
  const g = new THREE.Group();
  g.name = "fuselageAssembly";
  g.add(buildFuselage());
  g.add(buildBelly());
  g.add(buildCockpit());
  g.add(buildTail());
  g.add(buildLandingGear());
  g.add(buildMiniThrusters());
  ensureObjectUVs(g);
  return g;
}
