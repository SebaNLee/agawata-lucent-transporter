import * as THREE from "three";

import { mergeStaticMeshes } from "../../geometry/merge.js";
import { ensureObjectUVs } from "../../geometry/uv.js";
import { buildBelly } from "./belly.js";
import { buildCockpit } from "./cockpit.js";
import { buildFuselage } from "./hull.js";
import { buildLandingGear } from "./landingGear.js";
import { buildTail } from "./tail.js";
import { buildMiniThrusters } from "./thrusters.js";

const ANIMATED_SUBTREES = new Set(["dashboard", "landingGear"]);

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
  mergeStaticMeshes(g, { exclude: (object) => ANIMATED_SUBTREES.has(object.name) });
  return g;
}
