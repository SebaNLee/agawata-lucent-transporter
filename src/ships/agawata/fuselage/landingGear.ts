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

const TOE_SCALE = 0.6;
const TOE_LENGTH = (LEG_LENGTH / 2) * TOE_SCALE;
const TOE_WIDTH = (LEG_WIDTH / 2) * TOE_SCALE;
const TOE_THICKNESS = LEG_THICKNESS * TOE_SCALE;
const TOE_FOLD_RAD = THREE.MathUtils.degToRad(90);
const TOE_EXTENDED_RAD = 0;
const TOE_PHASE = 0.3;
const TOE_REVEAL_PHASE = 0.4;

const CONTACT_X_AXIS = new THREE.Vector3(1, 0, 0);

type LegSide = "R" | "L";

const LEG_SIDES: readonly LegSide[] = ["R", "L"];

export interface LandingGearAnimator {
  retracted: boolean;
  animating: boolean;
  toggle(): void;
  retract(): void;
  extend(): void;
  update(dt: number): boolean;
}

interface ToeRig {
  readonly object: THREE.Object3D;
  readonly foldSign: number;
}

interface LegRig {
  readonly leg: THREE.Object3D;
  readonly ankle: THREE.Object3D;
  readonly toes: readonly ToeRig[];
}

function buildToe(name: string, foldSign: number): THREE.Group {
  const toe = new THREE.Group();
  toe.name = name;
  toe.userData.foldSign = foldSign;

  const stick = new THREE.Mesh(new THREE.BoxGeometry(TOE_LENGTH, TOE_THICKNESS, TOE_WIDTH), hullGreySecondary);
  stick.name = `${name}Stick`;
  stick.position.set((foldSign * TOE_LENGTH) / 2, TOE_THICKNESS / 2, 0);
  toe.add(stick);

  return toe;
}

function buildLandingLeg(side: LegSide): THREE.Group {
  const leg = new THREE.Group();
  leg.name = `landingLeg${side}`;

  const shin = new THREE.Mesh(new THREE.BoxGeometry(LEG_WIDTH, LEG_LENGTH, LEG_THICKNESS), hullGreySecondary);
  shin.name = `landingShin${side}`;
  shin.position.y = LEG_LENGTH / 2;
  leg.add(shin);

  const ankle = new THREE.Group();
  ankle.name = `landingAnkle${side}`;
  ankle.position.y = LEG_LENGTH;
  ankle.rotation.x = -LEG_EXTENDED_RAD;
  leg.add(ankle);

  ankle.add(buildToe(`landingToe${side}Neg`, -1));
  ankle.add(buildToe(`landingToe${side}Pos`, 1));

  return leg;
}

function addLandingContact(gear: THREE.Object3D, name: string, x: number): void {
  const ankle = new THREE.Vector3(0, LEG_LENGTH, 0).applyAxisAngle(CONTACT_X_AXIS, LEG_EXTENDED_RAD);

  const contact = new THREE.Object3D();
  contact.name = name;
  contact.position.set(x, LEG_Y, LEG_Z).add(ankle);
  gear.add(contact);
}

export function buildLandingGear(): THREE.Group {
  const g = new THREE.Group();
  g.name = "landingGear";

  // K22 as origin
  for (const side of LEG_SIDES) {
    const leg = buildLandingLeg(side);
    leg.position.set(side === "R" ? LEG_X : -LEG_X, LEG_Y, LEG_Z);
    leg.rotation.x = LEG_EXTENDED_RAD;
    g.add(leg);
  }

  addLandingContact(g, "landingFootR", LEG_X);
  addLandingContact(g, "landingFootL", -LEG_X);

  return g;
}

function findLegRigs(root: THREE.Object3D): LegRig[] {
  const rigs: LegRig[] = [];

  for (const side of LEG_SIDES) {
    const leg = root.getObjectByName(`landingLeg${side}`);
    const ankle = leg?.getObjectByName(`landingAnkle${side}`);

    if (leg === undefined || ankle === undefined) {
      continue;
    }

    const toes: ToeRig[] = [];
    ankle.traverse((object) => {
      const foldSign: unknown = object.userData.foldSign;

      if (typeof foldSign === "number") {
        toes.push({ object, foldSign });
      }
    });

    rigs.push({ leg, ankle, toes });
  }

  return rigs;
}

const ease = (t: number): number => t * t * (3 - 2 * t);

const clamp01 = (value: number): number => THREE.MathUtils.clamp(value, 0, 1);

export function createLandingGearAnimator(ship: THREE.Object3D): LandingGearAnimator {
  const gear = ship.getObjectByName("landingGear");
  const rigs = gear === undefined ? [] : findLegRigs(gear);

  let progress = 0;
  let target = 0;

  const apply = (): void => {
    const legProgress = ease(clamp01((progress - TOE_PHASE) / (1 - TOE_PHASE)));
    const toeProgress = ease(clamp01(progress / TOE_PHASE));
    const legAngle = THREE.MathUtils.lerp(LEG_EXTENDED_RAD, LEG_STOWED_RAD, legProgress);
    const toeAngle = THREE.MathUtils.lerp(TOE_EXTENDED_RAD, TOE_FOLD_RAD, toeProgress);
    const toeReveal = ease(clamp01((1 - toeProgress) / TOE_REVEAL_PHASE));

    const ankleAngle = -(legAngle + ship.rotation.x);

    for (const { leg, ankle, toes } of rigs) {
      leg.rotation.x = legAngle;
      ankle.rotation.x = ankleAngle;

      for (const toe of toes) {
        toe.object.rotation.y = -toe.foldSign * toeAngle;
        toe.object.scale.setScalar(toeReveal);
        toe.object.visible = toeReveal > 0.001;
      }
    }
  };

  apply();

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
