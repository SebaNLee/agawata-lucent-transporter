import * as THREE from "three";

import { hullGreySecondary } from "../../materials/surfaces.js";

const LEG_EXTENDED_RAD = THREE.MathUtils.degToRad(245);
const LEG_STOWED_RAD = THREE.MathUtils.degToRad(285);
const GEAR_DURATION = 1.5;

const LEG_LENGTH = 0.76;
const LEG_THICKNESS = 0.05;
const LEG_WIDTH = 0.15;
const LEG_X = 0.75;
const LEG_Y = 0.5;
const LEG_Z = -0.77;

const CONTACT_X_AXIS = new THREE.Vector3(1, 0, 0);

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

  const bar = new THREE.Mesh(new THREE.BoxGeometry(LEG_WIDTH, LEG_LENGTH, LEG_THICKNESS), hullGreySecondary);
  bar.position.y = LEG_LENGTH / 2;
  leg.add(bar);

  return leg;
}

function addLandingContact(gear: THREE.Object3D, name: string, x: number): void {
  const corners = [-1, 1].map((side) =>
    new THREE.Vector3(0, LEG_LENGTH, (side * LEG_THICKNESS) / 2).applyAxisAngle(CONTACT_X_AXIS, LEG_EXTENDED_RAD),
  );
  const lowest = corners.reduce((candidate, corner) => (corner.y < candidate.y ? corner : candidate));

  const contact = new THREE.Object3D();
  contact.name = name;
  contact.position.set(x, LEG_Y, LEG_Z).add(lowest);
  gear.add(contact);
}

export function buildLandingGear(): THREE.Group {
  const g = new THREE.Group();
  g.name = "landingGear";

  // K22 as origin
  const legRight = buildLandingLeg("landingLegR");
  legRight.position.set(LEG_X, LEG_Y, LEG_Z);
  legRight.rotation.x = LEG_EXTENDED_RAD;
  g.add(legRight);

  const legLeft = buildLandingLeg("landingLegL");
  legLeft.position.set(-LEG_X, LEG_Y, LEG_Z);
  legLeft.rotation.x = LEG_EXTENDED_RAD;
  g.add(legLeft);

  addLandingContact(g, "landingFootR", LEG_X);
  addLandingContact(g, "landingFootL", -LEG_X);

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
