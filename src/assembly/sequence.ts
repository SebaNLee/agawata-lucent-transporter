import * as THREE from "three";

import { CRANE_PARK, type CranePose, type CraneRig } from "../crane/crane.js";
import type { AgawataPart } from "../ships/agawata/ship.js";
import type { Materializer } from "./materializer.js";
import { placeOnPad } from "./spawnPad.js";
import type { AssemblyPartId } from "./types.js";

export type AssemblyState = "running" | "paused" | "complete";

const MOUNT_ORDER: ReadonlyArray<AssemblyPartId> = ["engineR", "engineL", "wingR", "wingL"];

const GRIP_DWELL = 0.15;
const RELEASE_DWELL = 0.25;
const SPAWN_CLEARANCE = 0.5;

const SPEEDS = { bridge: 4, trolley: 3, hoist: 2.4, jaw: 0.35 } as const;
const TRAVEL_Y = CRANE_PARK.hookY;

export interface AssemblySequenceOptions {
  readonly crane: CraneRig;
  readonly ship: THREE.Object3D;
  readonly mountTarget?: THREE.Object3D;
  readonly parts: ReadonlyArray<AgawataPart>;
  readonly partsGroup: THREE.Object3D;
  readonly materializer: Materializer;
  readonly onStateChange?: (state: AssemblyState, mounted: number, total: number) => void;
  readonly onPartMounted?: (part: AgawataPart, mounted: number, total: number) => void;
}

export interface AssemblySequence {
  readonly state: AssemblyState;
  readonly mounted: number;
  readonly total: number;
  update(dt: number): void;
  pause(): void;
  resume(): void;
  toggle(): void;
  restart(): void;
  assemble(): void;
}

interface Step {
  readonly duration: number;
  begin?: () => void;
  update?: (progress: number) => void;
  end?: () => void;
}

const ease = (t: number): number => t * t * (3 - 2 * t);

function inverseEase(value: number): number {
  const t = THREE.MathUtils.clamp(value, 0, 1);
  return THREE.MathUtils.clamp(0.5 - Math.sin(Math.asin(1 - 2 * t) / 3), 0, 1);
}

function lerpPose(from: CranePose, to: CranePose, t: number): CranePose {
  return {
    bridgeZ: THREE.MathUtils.lerp(from.bridgeZ, to.bridgeZ, t),
    trolleyX: THREE.MathUtils.lerp(from.trolleyX, to.trolleyX, t),
    hookY: THREE.MathUtils.lerp(from.hookY, to.hookY, t),
    jawOpen: THREE.MathUtils.lerp(from.jawOpen, to.jawOpen, t),
  };
}

function poseDuration(from: CranePose, to: CranePose): number {
  return Math.max(
    Math.abs(to.bridgeZ - from.bridgeZ) / SPEEDS.bridge,
    Math.abs(to.trolleyX - from.trolleyX) / SPEEDS.trolley,
    Math.abs(to.hookY - from.hookY) / SPEEDS.hoist,
    0.05,
  );
}

function dwell(seconds: number): Step {
  return { duration: seconds };
}

export function createAssemblySequence(options: AssemblySequenceOptions): AssemblySequence {
  const { crane, ship, parts, partsGroup, materializer } = options;
  const mountTarget = options.mountTarget ?? ship;
  const total = parts.length;
  const partHeights = new Map<AgawataPart, number>();

  let state: AssemblyState = "paused";
  let mounted = 0;
  let steps: Step[] = [];
  let stepIndex = 0;
  let stepElapsed = 0;

  const emit = (): void => {
    options.onStateChange?.(state, mounted, total);
  };

  const setState = (next: AssemblyState): void => {
    if (state === next) {
      return;
    }
    state = next;
    emit();
  };

  const poseStep = (from: CranePose, to: CranePose): Step => ({
    duration: poseDuration(from, to),
    update: (progress) => crane.setPose(lerpPose(from, to, ease(progress))),
  });

  const pickHook = (part: AgawataPart): THREE.Vector3 => {
    part.object.updateWorldMatrix(true, false);
    return part.object.localToWorld(part.pickPoint.clone());
  };

  const mountHook = (part: AgawataPart): THREE.Vector3 => {
    mountTarget.updateWorldMatrix(true, true);
    const local = part.pickPoint.clone().applyMatrix4(part.mount);
    return mountTarget.localToWorld(local);
  };

  const attachToCrane = (part: AgawataPart): void => {
    crane.hook.attach(part.object);
  };

  const releaseToShip = (part: AgawataPart): void => {
    mountTarget.attach(part.object);
    part.mount.decompose(part.object.position, part.object.quaternion, part.object.scale);
    part.object.updateMatrixWorld(true);
  };

  const resetParts = (): void => {
    materializer.reset();

    for (const part of parts) {
      part.object.removeFromParent();
      partsGroup.add(part.object);
      partHeights.set(part, placeOnPad(part.object));
    }

    partsGroup.updateWorldMatrix(true, true);
    ship.updateWorldMatrix(true, true);
    crane.setPose(CRANE_PARK);
  };

  const buildSteps = (ordered: ReadonlyArray<AgawataPart>): Step[] => {
    const queue: Step[] = [];
    let pose: CranePose = { ...CRANE_PARK };

    const moveTo = (next: CranePose): void => {
      if (
        next.bridgeZ === pose.bridgeZ &&
        next.trolleyX === pose.trolleyX &&
        next.hookY === pose.hookY &&
        next.jawOpen === pose.jawOpen
      ) {
        return;
      }

      queue.push(poseStep(pose, next));
      pose = next;
    };

    const raiseWithSpawn = (next: AgawataPart | undefined): void => {
      const from = pose;
      const to: CranePose = { ...pose, hookY: TRAVEL_Y };
      const lift = to.hookY - from.hookY;

      if (next === undefined || lift <= 1e-6) {
        moveTo(to);
        return;
      }

      const nextHeight = partHeights.get(next) ?? 0;
      const trigger = inverseEase((nextHeight + SPAWN_CLEARANCE) / lift);
      let spawned = false;

      queue.push({
        duration: poseDuration(from, to),
        update: (progress) => {
          crane.setPose(lerpPose(from, to, ease(progress)));

          if (!spawned && progress >= trigger) {
            spawned = true;
            materializer.spawn(next);
          }
        },
      });
      pose = to;
    };

    for (let index = 0; index < ordered.length; index += 1) {
      const part = ordered[index];
      const next = ordered[index + 1];
      const pick = pickHook(part);
      const mount = mountHook(part);

      // move to piece
      moveTo({ ...pose, bridgeZ: pick.z, trolleyX: pick.x, hookY: TRAVEL_Y, jawOpen: 1 });
      // descend to piece
      moveTo({ ...pose, hookY: pick.y });

      // close crane
      const closed: CranePose = { ...pose, jawOpen: 0 };
      const closing = pose;
      queue.push({
        duration: SPEEDS.jaw,
        update: (progress) => crane.setPose(lerpPose(closing, closed, ease(progress))),
        end: () => attachToCrane(part),
      });
      pose = closed;
      queue.push(dwell(GRIP_DWELL));

      // lift piece
      raiseWithSpawn(next);
      // move to piece position
      moveTo({ ...pose, bridgeZ: mount.z, trolleyX: mount.x });
      // lower piece
      moveTo({ ...pose, hookY: mount.y });

      // open crane
      const opened: CranePose = { ...pose, jawOpen: 1 };
      const releasing = pose;
      queue.push({
        duration: SPEEDS.jaw,
        begin: () => {
          releaseToShip(part);
          mounted += 1;
          options.onPartMounted?.(part, mounted, total);
        },
        update: (progress) => crane.setPose(lerpPose(releasing, opened, ease(progress))),
      });
      pose = opened;
      queue.push(dwell(RELEASE_DWELL));
    }

    // move to default
    moveTo({ ...CRANE_PARK });

    return queue;
  };

  const finishStep = (step: Step): void => {
    step.update?.(1);
    step.end?.();
  };

  const advance = (dt: number): void => {
    let remaining = dt;

    while (remaining > 1e-6 && stepIndex < steps.length) {
      const step = steps[stepIndex];

      if (stepElapsed === 0) {
        step.begin?.();
      }

      const left = Math.max(step.duration - stepElapsed, 0);
      if (left > remaining) {
        stepElapsed += remaining;
        step.update?.(Math.min(stepElapsed / step.duration, 1));
        remaining = 0;
      } else {
        finishStep(step);
        remaining -= left;
        stepElapsed = 0;
        stepIndex += 1;
      }
    }

    if (stepIndex >= steps.length && steps.length > 0) {
      setState("complete");
    }
  };

  const restart = (): void => {
    resetParts();

    const ordered = [...parts].sort((a, b) => MOUNT_ORDER.indexOf(a.id) - MOUNT_ORDER.indexOf(b.id));
    steps = buildSteps(ordered);
    stepIndex = 0;
    stepElapsed = 0;
    mounted = 0;
    state = "running";
    materializer.spawn(ordered[0]);
    emit();
  };

  const assemble = (): void => {
    materializer.revealAll();

    for (const part of parts) {
      releaseToShip(part);
    }

    ship.updateWorldMatrix(true, true);
    crane.setPose(CRANE_PARK);
    steps = [];
    stepIndex = 0;
    stepElapsed = 0;
    mounted = total;
    state = "complete";
    emit();
  };

  const pause = (): void => {
    if (state === "running") {
      setState("paused");
    }
  };

  const resume = (): void => {
    if (state === "paused") {
      setState("running");
    }
  };

  return {
    get state() {
      return state;
    },
    get mounted() {
      return mounted;
    },
    total,
    update: (dt) => {
      if (state === "running") {
        advance(dt);
        materializer.update(dt);
      }
    },
    pause,
    resume,
    toggle: () => {
      if (state === "running") {
        pause();
      } else if (state === "paused") {
        resume();
      } else {
        restart();
      }
    },
    restart,
    assemble,
  };
}
