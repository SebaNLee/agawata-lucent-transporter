import * as THREE from "three";

import { hullGreySecondary } from "../../materials/surfaces.js";

const LEG_EXTENDED_RAD = THREE.MathUtils.degToRad(245);
const LEG_STOWED_RAD = THREE.MathUtils.degToRad(285);
const GEAR_DURATION = 1.5;

export interface LandingGearAnimator {
  retracted: boolean;
  animating: boolean;
  toggle(): void;
  retract(): void;
  extend(): void;
  update(dt: number): boolean;
}

function buildLandingLeg(name: string): THREE.Group {
  const leg = new THREE.Group();
  leg.name = name;

  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.76, 0.05), hullGreySecondary);
  bar.position.y = 0.38;
  leg.add(bar);

  return leg;
}

export function buildLandingGear(): THREE.Group {
  const g = new THREE.Group();
  g.name = "landingGear";

  // K22 as origin
  const legRight = buildLandingLeg("landingLegR");
  legRight.position.set(0.75, 0.5, -0.77);
  legRight.rotation.x = LEG_EXTENDED_RAD;
  g.add(legRight);

  const legLeft = buildLandingLeg("landingLegL");
  legLeft.position.set(-0.75, 0.5, -0.77);
  legLeft.rotation.x = LEG_EXTENDED_RAD;
  g.add(legLeft);

  return g;
}

function findLegs(root: THREE.Object3D): THREE.Object3D[] {
  const legs: THREE.Object3D[] = [];

  root.traverse((object) => {
    if (object.name === "landingLegR" || object.name === "landingLegL") {
      legs.push(object);
    }
  });

  return legs;
}

const ease = (t: number): number => t * t * (3 - 2 * t);

export function createLandingGearAnimator(ship: THREE.Object3D): LandingGearAnimator {
  const gear = ship.getObjectByName("landingGear");
  const legs = gear === undefined ? [] : findLegs(gear);

  let progress = 0;
  let target = 0;

  const apply = (): void => {
    const angle = THREE.MathUtils.lerp(LEG_EXTENDED_RAD, LEG_STOWED_RAD, ease(progress));

    for (const leg of legs) {
      leg.rotation.x = angle;
    }
  };

  return {
    get retracted() {
      return target === 1;
    },
    get animating() {
      return progress !== target;
    },
    toggle() {
      target = target === 1 ? 0 : 1;
    },
    retract() {
      target = 1;
    },
    extend() {
      target = 0;
    },
    update(dt) {
      if (progress === target) {
        return false;
      }

      progress = THREE.MathUtils.clamp(progress + Math.sign(target - progress) * (dt / GEAR_DURATION), 0, 1);
      apply();
      return true;
    },
  };
}
