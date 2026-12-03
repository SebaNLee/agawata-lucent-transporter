import * as THREE from "three";

import type { AssemblyPart } from "../../assembly/types.js";
import {
  DEFAULT_ENGINE_PARAMS,
  DEFAULT_WEAPON_PARAMS,
  DEFAULT_WING_PARAMS,
  type EngineParams,
  type WeaponParams,
  type WingParams,
} from "../core/params.js";
import type { MountFrame, Side } from "../core/types.js";
import { mountGeometry } from "../geometry/frames.js";
import { applySupportPose, solveSupportPose, type SupportContact, type SupportRole } from "../geometry/support.js";
import { ENGINE_LAYOUT, buildEngine, engineMount, type EngineId } from "./engines/index.js";
import { buildFuselageAssembly } from "./fuselage/index.js";
import { WING_VARIANTS, buildWing, wingMount, type WingId } from "./wings/index.js";
import { buildWeapon, type WeaponId } from "./weapons/index.js";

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

export const AGAWATA_VARIANTS = {
  wing: "alpha",
  engine: "alpha",
  weapon: "alpha",
} as const satisfies AgawataVariantSelection;

const PICK_INSET = 0.15;

interface ShipMount extends MountFrame {
  readonly id: string;
  readonly kind: "wing" | "engine";
  readonly side: Side;
}

export const AGAWATA_MOUNTS = [
  { id: "engineR", kind: "engine", side: 1, ...engineMount(1) },
  { id: "engineL", kind: "engine", side: -1, ...engineMount(-1) },
  { id: "wingR", kind: "wing", side: 1, ...wingMount(1, ENGINE_LAYOUT) },
  { id: "wingL", kind: "wing", side: -1, ...wingMount(-1, ENGINE_LAYOUT) },
] as const satisfies readonly ShipMount[];

export type AgawataPartId = (typeof AGAWATA_MOUNTS)[number]["id"];

export interface AgawataPart extends AssemblyPart {
  readonly id: AgawataPartId;
}

export interface AgawataDetached {
  readonly root: THREE.Group;
  readonly fuselage: THREE.Group;
  readonly mounts: ReadonlyMap<AgawataPartId, THREE.Object3D>;
  readonly parts: ReadonlyArray<AgawataPart>;
}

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

function attachWeapons(
  wing: THREE.Object3D,
  wingId: WingId,
  weaponId: WeaponId,
  wingParams: WingParams,
  weaponParams: WeaponParams,
): void {
  const variant = WING_VARIANTS[wingId];
  const mountPoints =
    typeof variant.weaponMountPoints === "function" ? variant.weaponMountPoints(wingParams) : variant.weaponMountPoints;

  for (const hardpoint of mountPoints) {
    const socket = hardpoint.node === undefined ? wing : wing.getObjectByName(hardpoint.node);
    if (socket === undefined) {
      continue;
    }

    const weapon = buildWeapon(weaponId, weaponParams);
    weapon.name = `weapon:${weaponId}`;
    weapon.position.set(...hardpoint.position);
    if (hardpoint.rotation !== undefined) {
      weapon.rotation.set(...hardpoint.rotation);
    }
    socket.add(weapon);
  }
}

function buildPart<Id extends AgawataPartId>(
  mount: ShipMount & { readonly id: Id },
  options: AgawataBuildOptions,
  mounts: ReadonlyMap<AgawataPartId, THREE.Object3D>,
): AgawataPart {
  const wingParams = options.wingParams ?? DEFAULT_WING_PARAMS;
  const geometry =
    mount.kind === "wing"
      ? buildWing(options.wing, wingParams)
      : buildEngine(options.engine, options.engineParams ?? DEFAULT_ENGINE_PARAMS);

  const object = mountGeometry(geometry, mount);
  object.name = mount.id;

  if (mount.kind === "wing") {
    attachWeapons(object, options.wing, options.weapon, wingParams, options.weaponParams ?? DEFAULT_WEAPON_PARAMS);
  }

  const mountNode = mounts.get(mount.id);
  if (mountNode === undefined) {
    throw new Error(`Missing mount node for ${mount.id}`);
  }

  return {
    id: mount.id,
    object,
    pickPoint: computePickPoint(object),
    mount: mountNode,
  };
}

export function buildAgawataParts(
  options: AgawataBuildOptions = AGAWATA_VARIANTS,
  mounts: ReadonlyMap<AgawataPartId, THREE.Object3D>,
): AgawataPart[] {
  return AGAWATA_MOUNTS.map((mount) => buildPart(mount, options, mounts));
}

function createMountNodes(fuselage: THREE.Object3D): Map<AgawataPartId, THREE.Object3D> {
  const mounts = new Map<AgawataPartId, THREE.Object3D>();

  for (const spec of AGAWATA_MOUNTS) {
    const node = new THREE.Group();
    node.name = `mount:${spec.id}`;
    node.position.copy(spec.slot);
    fuselage.add(node);
    mounts.set(spec.id, node);
  }

  return mounts;
}

export function buildAgawataDetached(options: AgawataBuildOptions = AGAWATA_VARIANTS): AgawataDetached {
  const root = new THREE.Group();
  root.name = "agawata-lucent-transporter";

  const fuselage = buildFuselageAssembly();
  root.add(fuselage);

  const mounts = createMountNodes(fuselage);

  return { root, fuselage, mounts, parts: buildAgawataParts(options, mounts) };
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
