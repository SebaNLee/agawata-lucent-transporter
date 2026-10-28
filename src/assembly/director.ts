import * as THREE from "three";

import type { CraneRig } from "../crane/crane.js";
import { markShadows } from "../scene/shadows.js";
import type { AgawataBuildOptions, AgawataDetached, AgawataPart } from "../ships/agawata/ship.js";
import { buildAgawataParts } from "../ships/agawata/ship.js";
import { disposeObject } from "../ships/geometry/dispose.js";
import { createMaterializer, type Materializer } from "./materializer.js";
import { createAssemblySequence, type AssemblySequence, type AssemblyState } from "./sequence.js";
import type { SpawnPad } from "./spawnPad.js";

export interface AssemblyDirectorOptions {
  readonly crane: CraneRig;
  readonly ship: THREE.Object3D;
  readonly fuselage: THREE.Object3D;
  readonly partsGroup: THREE.Object3D;
  readonly pad: SpawnPad;
  readonly initial: AgawataDetached;
  readonly onStateChange?: (state: AssemblyState, mounted: number, total: number) => void;
  readonly onPartMounted?: (part: AgawataPart, mounted: number, total: number) => void;
}

export interface AssemblyDirector {
  readonly sequence: AssemblySequence;
  generate(options: AgawataBuildOptions): void; // discards current pieces, starts form zero
  preview(options: AgawataBuildOptions): void;
  restart(): void;
  toggle(): void;
  pause(): void;
  resume(): void;
  complete(): void;
  update(dt: number): void;
}

export function createAssemblyDirector(options: AssemblyDirectorOptions): AssemblyDirector {
  const { crane, ship, fuselage, partsGroup, pad } = options;

  let parts: AgawataPart[] = [...options.initial.parts];

  const bind = (targetParts: AgawataPart[]): AssemblySequence => {
    const materializer: Materializer = createMaterializer({ parts: targetParts, pad });

    return createAssemblySequence({
      crane,
      ship,
      mountTarget: fuselage,
      parts: targetParts,
      partsGroup,
      materializer,
      onStateChange: options.onStateChange,
      onPartMounted: options.onPartMounted,
    });
  };

  let sequence = bind(parts);

  const rebuild = (build: AgawataBuildOptions): void => {
    for (const part of parts) {
      part.object.removeFromParent();
      disposeObject(part.object);
    }

    parts = buildAgawataParts(build);

    for (const part of parts) {
      markShadows(part.object);
      partsGroup.add(part.object);
    }

    sequence = bind(parts);
  };

  return {
    get sequence() {
      return sequence;
    },
    generate(build) {
      rebuild(build);
      sequence.restart();
    },
    preview(build) {
      rebuild(build);
      sequence.assemble();
    },
    restart: () => sequence.restart(),
    toggle: () => sequence.toggle(),
    pause: () => sequence.pause(),
    resume: () => sequence.resume(),
    complete: () => sequence.assemble(),
    update: (dt) => sequence.update(dt),
  };
}
