import * as THREE from "three";

export type SupportRole = "front" | "rear";

export interface SupportContact {
  readonly name: string;
  readonly role: SupportRole;
  /** Punto de contacto en el espacio local de la nave. */
  readonly position: THREE.Vector3;
}

export interface SupportPose {
  readonly pitch: number;
  readonly y: number;
}

const EPSILON = 1e-6;

const isFiniteVector = (position: THREE.Vector3): boolean =>
  Number.isFinite(position.x) && Number.isFinite(position.y) && Number.isFinite(position.z);

/** Altura de un punto local después de aplicar el pitch alrededor de X. */
const rotatedY = (position: THREE.Vector3, pitch: number): number =>
  position.y * Math.cos(pitch) - position.z * Math.sin(pitch);

function average(contacts: readonly SupportContact[], pick: (position: THREE.Vector3) => number): number {
  return contacts.reduce((sum, contact) => sum + pick(contact.position), 0) / contacts.length;
}

/** Contacto que quedaría más bajo para un pitch dado. */
function lowestAt(contacts: readonly SupportContact[], pitch: number): SupportContact {
  return contacts.reduce((lowest, contact) =>
    rotatedY(contact.position, pitch) < rotatedY(lowest.position, pitch) ? contact : lowest,
  );
}

/**
 * Busca el pitch que apoya a la vez el contacto más bajo de cada grupo.
 * Arranca con el promedio de los grupos y refina con los contactos reales,
 * así los apoyos asimétricos no quedan flotando por culpa del promedio.
 */
function solvePitch(front: readonly SupportContact[], rear: readonly SupportContact[]): number {
  let pitch = Math.atan2(
    average(front, (position) => position.y) - average(rear, (position) => position.y),
    average(front, (position) => position.z) - average(rear, (position) => position.z),
  );

  for (let iteration = 0; iteration < 4; iteration += 1) {
    const frontContact = lowestAt(front, pitch);
    const rearContact = lowestAt(rear, pitch);
    const next = Math.atan2(
      frontContact.position.y - rearContact.position.y,
      frontContact.position.z - rearContact.position.z,
    );

    if (Math.abs(next - pitch) < EPSILON) {
      return next;
    }

    pitch = next;
  }

  return pitch;
}

/**
 * Calcula el pitch y la altura para que los contactos delanteros y traseros
 * apoyen sobre un plano horizontal.
 */
export function solveSupportPose(contacts: readonly SupportContact[], planeY: number): SupportPose {
  if (!Number.isFinite(planeY)) {
    throw new Error("solveSupportPose: planeY must be finite");
  }

  const front = contacts.filter((contact) => contact.role === "front");
  const rear = contacts.filter((contact) => contact.role === "rear");

  if (front.length === 0 || rear.length === 0) {
    throw new Error("solveSupportPose: needs at least one front and one rear contact");
  }
  if (!contacts.every((contact) => isFiniteVector(contact.position))) {
    throw new Error("solveSupportPose: contact positions must be finite");
  }

  const pitch = solvePitch(front, rear);
  const cosine = Math.cos(pitch);
  const sine = Math.sin(pitch);
  const lowest = Math.min(...contacts.map((contact) => contact.position.y * cosine - contact.position.z * sine));

  return { pitch, y: planeY - lowest };
}

/** Aplica el pitch y la altura sobre un root nuevo (yaw y x/z se conservan). */
export function applySupportPose(root: THREE.Object3D, pose: SupportPose): void {
  root.rotation.x = pose.pitch;
  root.rotation.z = 0;
  root.position.y = pose.y;
  root.updateMatrixWorld(true);
}
