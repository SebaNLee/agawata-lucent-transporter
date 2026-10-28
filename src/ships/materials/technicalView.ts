import * as THREE from "three";

export const TECHNICAL_VIEW = {
  face: 0xe0e0ff,
  edge: 0x000000,
  outerScale: 1.01,
  thresholdAngle: 30,
} as const;

const fillMaterial = new THREE.MeshBasicMaterial({
  color: TECHNICAL_VIEW.face,
  polygonOffset: true,
  polygonOffsetFactor: 1,
  polygonOffsetUnits: 1,
});

const outlineMaterial = new THREE.MeshBasicMaterial({
  color: TECHNICAL_VIEW.edge,
  side: THREE.BackSide, // draws slightly bigger black figure on the background, overlaps with white main figure; a black border can be seen as a result
});

const inlineMaterial = new THREE.LineBasicMaterial({
  color: TECHNICAL_VIEW.edge,
});

export interface TechnicalView {
  restore(): void;
  apply(): void;
}

export function getTechnicalView(root: THREE.Object3D): TechnicalView {
  const meshes: THREE.Mesh[] = [];
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      meshes.push(obj);
    }
  });

  const originals = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>();
  const added: THREE.Object3D[] = [];
  let active = false;

  const enable = () => {
    if (active) {
      return;
    }
    active = true;

    for (const mesh of meshes) {
      originals.set(mesh, mesh.material);
      mesh.material = fillMaterial;

      const outline = new THREE.Mesh(mesh.geometry, outlineMaterial);
      outline.scale.setScalar(TECHNICAL_VIEW.outerScale);

      const inline = new THREE.LineSegments(
        new THREE.EdgesGeometry(mesh.geometry, TECHNICAL_VIEW.thresholdAngle),
        inlineMaterial,
      );

      mesh.add(outline, inline);
      added.push(outline, inline);
    }
  };

  const disable = () => {
    if (!active) {
      return;
    }
    active = false;

    for (const mesh of meshes) {
      const original = originals.get(mesh);

      if (original !== undefined) {
        mesh.material = original;
      }
    }

    for (const obj of added) {
      obj.parent?.remove(obj);

      if (obj instanceof THREE.LineSegments) {
        obj.geometry.dispose();
      }
    }

    added.length = 0;
    originals.clear();
  };

  return {
    restore: disable,
    apply: enable,
  };
}
