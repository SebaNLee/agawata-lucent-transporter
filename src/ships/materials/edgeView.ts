import * as THREE from "three";

export const EDGE_VIEW = {
  color: 0x9ff4ff,
  thresholdAngle: 30,
} as const;

const edgeMaterial = new THREE.LineBasicMaterial({
  color: EDGE_VIEW.color,
  depthTest: true,
  toneMapped: false,
});

export interface EdgeView {
  apply(): void;
  restore(): void;
}

export function getEdgeView(root: THREE.Object3D): EdgeView {
  const meshes: THREE.Mesh[] = [];
  root.traverse((object) => {
    if (object instanceof THREE.Mesh) {
      meshes.push(object);
    }
  });

  const added: THREE.LineSegments[] = [];
  let active = false;

  const enable = (): void => {
    if (active) {
      return;
    }
    active = true;

    for (const mesh of meshes) {
      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(mesh.geometry, EDGE_VIEW.thresholdAngle),
        edgeMaterial,
      );
      edges.name = "edgeView";
      edges.renderOrder = 2;
      mesh.add(edges);
      added.push(edges);
    }
  };

  const disable = (): void => {
    if (!active) {
      return;
    }
    active = false;

    for (const edges of added) {
      edges.parent?.remove(edges);
      edges.geometry.dispose();
    }

    added.length = 0;
  };

  return {
    apply: enable,
    restore: disable,
  };
}
