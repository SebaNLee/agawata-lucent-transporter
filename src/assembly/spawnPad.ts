import * as THREE from "three";

import { chamferGeometry } from "../hangar/geometry/chamfer.js";
import { HANGAR_COLORS } from "../hangar/materials/palette.js";
import { mergeStaticMeshes } from "../ships/geometry/merge.js";

export const SPAWN_PAD = {
  width: 6,
  depth: 6,
  height: 0.32,
  x: 0,
  z: -15.2,
  top: 0.32,
} as const;

export function isOnSpawnPad(x: number, z: number, margin = 0): boolean {
  return (
    Math.abs(x - SPAWN_PAD.x) <= SPAWN_PAD.width / 2 + margin &&
    Math.abs(z - SPAWN_PAD.z) <= SPAWN_PAD.depth / 2 + margin
  );
}

export function placeOnPad(object: THREE.Object3D): number {
  object.position.set(0, 0, 0);
  object.quaternion.identity();
  object.scale.set(1, 1, 1);
  object.updateWorldMatrix(true, true);

  const bounds = new THREE.Box3().setFromObject(object);
  const center = bounds.getCenter(new THREE.Vector3());

  object.position.set(SPAWN_PAD.x - center.x, SPAWN_PAD.top - bounds.min.y, SPAWN_PAD.z - center.z);
  object.updateWorldMatrix(true, true);

  return bounds.max.y - bounds.min.y;
}

export interface SpawnPad {
  readonly root: THREE.Group;
  update(dt: number): void;
  reset(): void;
}

export function createSpawnPad(): SpawnPad {
  const root = new THREE.Group();
  root.name = "spawnPad";
  root.position.set(SPAWN_PAD.x, 0, SPAWN_PAD.z);

  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: HANGAR_COLORS.floorPlate,
    metalness: 0.5,
    roughness: 0.55,
  });
  const deckMaterial = new THREE.MeshStandardMaterial({
    color: 0x0a1416,
    metalness: 0.5,
    roughness: 0.55,
  });
  const postMaterial = new THREE.MeshStandardMaterial({
    color: HANGAR_COLORS.beam,
    metalness: 0.5,
    roughness: 0.55,
  });
  const edgeMaterial = new THREE.MeshBasicMaterial({
    color: HANGAR_COLORS.glowCool,
    transparent: true,
    opacity: 0.9,
    toneMapped: false,
  });
  const emitterMaterial = new THREE.MeshBasicMaterial({
    color: 0x9ff4ff,
    transparent: true,
    opacity: 0.7,
    toneMapped: false,
  });
  const underglowMaterial = new THREE.MeshBasicMaterial({
    color: 0x36d8ff,
    transparent: true,
    opacity: 0.07,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });

  const body = new THREE.Mesh(chamferGeometry(SPAWN_PAD.width, SPAWN_PAD.height, SPAWN_PAD.depth, 0.07), bodyMaterial);
  body.name = "spawnPadBody";
  body.position.y = SPAWN_PAD.height / 2;
  root.add(body);

  const DECK_THICKNESS = 0.012;
  const DECK_LIFT = 0.002;
  const deck = new THREE.Mesh(new THREE.BoxGeometry(5.62, DECK_THICKNESS, 5.62), deckMaterial);
  deck.name = "spawnPadDeck";
  deck.position.y = SPAWN_PAD.top + DECK_LIFT - DECK_THICKNESS / 2;
  root.add(deck);

  const stripX = new THREE.BoxGeometry(5.82, 0.028, 0.055);
  const stripZ = new THREE.BoxGeometry(0.055, 0.028, 5.82);
  for (const [geometry, x, z] of [
    [stripX, 0, -(SPAWN_PAD.depth / 2 - 0.075)],
    [stripX, 0, SPAWN_PAD.depth / 2 - 0.075],
    [stripZ, -(SPAWN_PAD.width / 2 - 0.075), 0],
    [stripZ, SPAWN_PAD.width / 2 - 0.075, 0],
  ] as const) {
    const strip = new THREE.Mesh(geometry, edgeMaterial);
    strip.name = "spawnPadEdge";
    strip.position.set(x, SPAWN_PAD.top + 0.014, z);
    root.add(strip);
  }

  const postGeometry = new THREE.CylinderGeometry(0.075, 0.09, 0.16, 10);
  const capGeometry = new THREE.CylinderGeometry(0.055, 0.055, 0.025, 12);
  for (const x of [-2.75, 2.75]) {
    for (const z of [-2.75, 2.75]) {
      const post = new THREE.Mesh(postGeometry, postMaterial);
      post.name = "spawnPadEmitter";
      post.position.set(x, SPAWN_PAD.top + 0.08, z);
      root.add(post);

      const cap = new THREE.Mesh(capGeometry, emitterMaterial);
      cap.name = "spawnPadEmitterCap";
      cap.position.set(x, SPAWN_PAD.top + 0.1725, z);
      root.add(cap);
    }
  }

  const underglow = new THREE.Mesh(new THREE.RingGeometry(1.1, 2.86, 72).rotateX(-Math.PI / 2), underglowMaterial);
  underglow.name = "spawnPadUnderglow";
  underglow.position.y = SPAWN_PAD.top + 0.004;
  root.add(underglow);

  mergeStaticMeshes(root);

  let elapsed = 0;

  return {
    root,
    update(dt) {
      elapsed += dt;

      const pulse = 0.5 + 0.5 * Math.sin(elapsed * 6);
      emitterMaterial.opacity = 0.5 + 0.2 * pulse;
    },
    reset() {
      elapsed = 0;
      emitterMaterial.opacity = 0.7;
    },
  };
}
