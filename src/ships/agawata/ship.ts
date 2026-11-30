import * as THREE from "three";

import type { AssemblyPartId, AssemblyPartKind } from "../../assembly/types.js";
import {
  DEFAULT_ENGINE_PARAMS,
  DEFAULT_WEAPON_PARAMS,
  DEFAULT_WING_PARAMS,
  type EngineParams,
  type WeaponParams,
  type WingParams,
} from "../core/params.js";
import type { Side } from "../core/types.js";
import { localizePart } from "../geometry/localize.js";
import { applySupportPose, solveSupportPose, type SupportContact, type SupportRole } from "../geometry/support.js";
import { buildFuselageAssembly } from "./fuselage/index.js";
import {
  ENGINE_VARIANTS,
  WEAPON_VARIANTS,
  WING_VARIANTS,
  type EngineId,
  type WeaponId,
  type WingId,
} from "./registry.js";

export interface AgawataVariantSelection {
  readonly wing: WingId;
  readonly engine: EngineId;
  readonly weapon: WeaponId;
}

export interface AgawataBuildOptions extends AgawataVariantSelection {
  readonly wingParams?: WingParams;
  readonly engineParams?: EngineParams;
  readonly weaponParams?: WeaponParams;
}

export const AGAWATA_VARIANTS: AgawataVariantSelection = {
  wing: "alpha",
  engine: "alpha",
  weapon: "alpha",
};

type MountKind = AssemblyPartKind;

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

const PICK_INSET = 0.15;

function computePickPoint(object: THREE.Object3D): THREE.Vector3 {
  object.updateWorldMatrix(true, true);

  const bounds = new THREE.Box3().setFromObject(object);
  const center = bounds.getCenter(new THREE.Vector3());
  const origin = new THREE.Vector3(center.x, bounds.max.y + 1, center.z);
  const raycaster = new THREE.Raycaster(origin, new THREE.Vector3(0, -1, 0));
  const hit = raycaster.intersectObject(object, true)[0];
  const top = hit?.point.y ?? bounds.max.y;

  const worldPick = new THREE.Vector3(center.x, top - PICK_INSET, center.z);
  return object.worldToLocal(worldPick);
}

export interface AgawataPart {
  readonly id: AssemblyPartId;
  readonly object: THREE.Object3D;
  readonly pickPoint: THREE.Vector3;
  readonly mount: THREE.Matrix4;
}

export interface AgawataDetached {
  readonly root: THREE.Group;
  readonly fuselage: THREE.Group;
  readonly parts: ReadonlyArray<AgawataPart>;
}

function partId(kind: MountKind, side: Side): AssemblyPartId {
  if (kind === "wing") {
    return side > 0 ? "wingR" : "wingL";
  }
  return side > 0 ? "engineR" : "engineL";
}

function attachWeapons(
  wing: THREE.Object3D,
  side: Side,
  wingId: WingId,
  weaponId: WeaponId,
  wingParams: WingParams,
  weaponParams: WeaponParams,
): void {
  const variant = WING_VARIANTS[wingId];
  const mountPoints =
    typeof variant.weaponMountPoints === "function"
      ? variant.weaponMountPoints(wingParams)
      : (variant.weaponMountPoints ?? []);

  for (const hardpoint of mountPoints) {
    const socket = hardpoint.node === undefined ? wing : wing.getObjectByName(hardpoint.node);
    if (socket === undefined) {
      continue;
    }

    const weapon = WEAPON_VARIANTS[weaponId].build(weaponParams, { side });
    weapon.name = `weapon:${weaponId}`;
    weapon.position.set(...hardpoint.position);
    if (hardpoint.rotation !== undefined) {
      weapon.rotation.set(...hardpoint.rotation);
    }
    socket.add(weapon);
  }
}

function buildPart({ kind, side }: ShipMount, options: AgawataBuildOptions): THREE.Object3D {
  const context = { side };

  switch (kind) {
    case "wing": {
      const wingParams = options.wingParams ?? DEFAULT_WING_PARAMS;
      const wing = WING_VARIANTS[options.wing].build(wingParams, context);
      attachWeapons(
        wing,
        side,
        options.wing,
        options.weapon,
        wingParams,
        options.weaponParams ?? DEFAULT_WEAPON_PARAMS,
      );
      return wing;
    }
    case "engine":
      return ENGINE_VARIANTS[options.engine].build(options.engineParams ?? DEFAULT_ENGINE_PARAMS, context);
  }
}

export function buildAgawataParts(options: AgawataBuildOptions = AGAWATA_VARIANTS): AgawataPart[] {
  return SHIP_MOUNTS.map((mount): AgawataPart => {
    const { object, anchor } = localizePart(buildPart(mount, options));

    return {
      id: partId(mount.kind, mount.side),
      object,
      pickPoint: computePickPoint(object),
      mount: new THREE.Matrix4().makeTranslation(anchor.x, anchor.y, anchor.z),
    };
  });
}

export function buildAgawataDetached(options: AgawataBuildOptions = AGAWATA_VARIANTS): AgawataDetached {
  const root = new THREE.Group();
  root.name = "agawata-lucent-transporter";

  const fuselage = buildFuselageAssembly();
  root.add(fuselage);

  return { root, fuselage, parts: buildAgawataParts(options) };
}

export function applyPartMount(part: AgawataPart): void {
  part.mount.decompose(part.object.position, part.object.quaternion, part.object.scale);
  part.object.updateMatrixWorld(true);
}

export function mountPart(part: AgawataPart, parent: THREE.Object3D): void {
  parent.add(part.object);
  applyPartMount(part);
}

export function buildAgawata(options: AgawataBuildOptions = AGAWATA_VARIANTS): THREE.Group {
  const { root, fuselage, parts } = buildAgawataDetached(options);

  for (const part of parts) {
    mountPart(part, fuselage);
  }

  return root;
}

interface ContactSpec {
  readonly name: string;
  readonly role: SupportRole;
}

const AGAWATA_CONTACTS: readonly ContactSpec[] = [
  { name: "bellyContactR", role: "front" },
  { name: "bellyContactL", role: "front" },
  { name: "landingFootR", role: "rear" },
  { name: "landingFootL", role: "rear" },
];

function collectAgawataContacts(ship: THREE.Object3D): SupportContact[] {
  ship.updateMatrixWorld(true);

  const contacts: SupportContact[] = [];

  for (const spec of AGAWATA_CONTACTS) {
    const node = ship.getObjectByName(spec.name);

    if (node === undefined) {
      continue;
    }

    const world = node.getWorldPosition(new THREE.Vector3());
    contacts.push({ ...spec, position: ship.worldToLocal(world) });
  }

  return contacts;
}

function seatByBounds(ship: THREE.Object3D, planeY: number): void {
  ship.rotation.x = 0;
  ship.rotation.z = 0;
  ship.updateMatrixWorld(true);

  const bounds = new THREE.Box3().setFromObject(ship);
  if (!Number.isFinite(bounds.min.y)) {
    return;
  }

  ship.position.y += planeY - bounds.min.y;
  ship.updateMatrixWorld(true);
}

export function seatAgawata(ship: THREE.Object3D, planeY: number): void {
  if (!Number.isFinite(planeY)) {
    throw new Error("seatAgawata: planeY must be finite");
  }

  const contacts = collectAgawataContacts(ship);
  const hasFront = contacts.some((contact) => contact.role === "front");
  const hasRear = contacts.some((contact) => contact.role === "rear");

  if (!hasFront || !hasRear) {
    seatByBounds(ship, planeY);
    return;
  }

  try {
    applySupportPose(ship, solveSupportPose(contacts, planeY));
  } catch {
    seatByBounds(ship, planeY);
  }
}
