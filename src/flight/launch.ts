import * as THREE from "three";

import type { LandingGearAnimator } from "../ships/agawata/fuselage/landingGear.js";

export type LaunchPhase = "idle" | "ignition" | "lift" | "boost" | "done";

export interface LaunchHandoff {
  readonly speed: number;
}

export interface LaunchSequenceOptions {
  readonly ship: THREE.Object3D;
  readonly gear: LandingGearAnimator;
  readonly restPosition: THREE.Vector3;
  readonly restQuaternion: THREE.Quaternion;
  readonly onComplete?: (handoff: LaunchHandoff) => void;
  readonly onPhaseChange?: (phase: LaunchPhase) => void;
}

export interface LaunchSequence {
  readonly active: boolean;
  readonly phase: LaunchPhase;
  readonly speed: number;
  start(): void;
  update(dt: number): void;
  reset(): void;
}

const IGNITION_DURATION = 0.35;
const LIFT_DURATION = 1.1;
const BOOST_DURATION = 1.4;
const LIFT_HEIGHT = 3.6;
const BOOST_LIFT = 1.2;
const EXIT_Z = 36;
const HANDOFF_SPEED = 76;
const GLOW_BOOST = 1.8;

const IDENTITY = new THREE.Quaternion();

const easeInOut = (value: number): number => {
  const t = THREE.MathUtils.clamp(value, 0, 1);
  return t * t * (3 - 2 * t);
};

const easeInCubic = (value: number): number => {
  const t = THREE.MathUtils.clamp(value, 0, 1);
  return t * t * t;
};

interface GlowTarget {
  readonly light: THREE.PointLight;
  readonly base: number;
}

function collectGlowTargets(ship: THREE.Object3D): GlowTarget[] {
  const targets: GlowTarget[] = [];

  ship.traverse((object) => {
    if (object instanceof THREE.PointLight && /Glow/.test(object.name)) {
      targets.push({ light: object, base: object.intensity });
    }
  });

  return targets;
}

export function createLaunchSequence(options: LaunchSequenceOptions): LaunchSequence {
  const { ship, gear, restPosition, restQuaternion } = options;

  let phase: LaunchPhase = "idle";
  let elapsed = 0;
  let speed = 0;
  let glows: GlowTarget[] = [];

  const setPhase = (next: LaunchPhase): void => {
    if (phase === next) {
      return;
    }

    phase = next;
    options.onPhaseChange?.(next);
  };

  const setGlow = (amount: number): void => {
    for (const glow of glows) {
      glow.light.intensity = glow.base * (1 + GLOW_BOOST * amount);
    }
  };

  const restoreGlow = (): void => {
    setGlow(0);
    glows = [];
  };

  const complete = (): void => {
    speed = HANDOFF_SPEED;
    ship.position.set(restPosition.x, restPosition.y + LIFT_HEIGHT + BOOST_LIFT, EXIT_Z);
    ship.quaternion.copy(IDENTITY);
    setGlow(1);
    setPhase("done");
    options.onComplete?.({ speed });
  };

  return {
    get active() {
      return phase === "ignition" || phase === "lift" || phase === "boost";
    },
    get phase() {
      return phase;
    },
    get speed() {
      return speed;
    },
    start() {
      phase = "idle";
      elapsed = 0;
      speed = 0;
      glows = collectGlowTargets(ship);
      setGlow(0);
      ship.position.copy(restPosition);
      ship.quaternion.copy(restQuaternion);
      gear.retract();
      setPhase("ignition");
    },
    update(dt) {
      if (phase !== "ignition" && phase !== "lift" && phase !== "boost") {
        return;
      }

      elapsed += dt;
      const liftEnd = IGNITION_DURATION + LIFT_DURATION;
      const boostEnd = liftEnd + BOOST_DURATION;

      if (elapsed < IGNITION_DURATION) {
        setPhase("ignition");
        ship.position.copy(restPosition);
        ship.quaternion.copy(restQuaternion);
        setGlow(THREE.MathUtils.clamp(elapsed / IGNITION_DURATION, 0, 1) * 0.35);
        return;
      }

      if (elapsed < liftEnd) {
        const t = (elapsed - IGNITION_DURATION) / LIFT_DURATION;
        const eased = easeInOut(t);

        setPhase("lift");
        ship.position.set(restPosition.x, restPosition.y + LIFT_HEIGHT * eased, restPosition.z);
        ship.quaternion.slerpQuaternions(restQuaternion, IDENTITY, eased);
        setGlow(0.35 + eased * 0.4);
        return;
      }

      if (elapsed < boostEnd) {
        const t = (elapsed - liftEnd) / BOOST_DURATION;
        const distance = EXIT_Z - restPosition.z;
        const y = restPosition.y + LIFT_HEIGHT + BOOST_LIFT * easeInOut(t);

        setPhase("boost");
        ship.position.set(restPosition.x, y, restPosition.z + distance * easeInCubic(t));
        ship.quaternion.copy(IDENTITY);
        setGlow(0.75 + t * 0.25);
        speed = (3 * distance * t * t) / BOOST_DURATION;
        return;
      }

      complete();
    },
    reset() {
      restoreGlow();
      phase = "idle";
      elapsed = 0;
      speed = 0;
    },
  };
}
