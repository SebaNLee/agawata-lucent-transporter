import * as THREE from "three";

interface WireframeMaterial extends THREE.Material {
  wireframe?: boolean;
}

export interface WireframeView {
  apply(): void;
  restore(): void;
}

/**
 * Activa `wireframe` en los materiales de las mallas y restaura el valor
 * original al salir. Los materiales de la nave son singletons, por eso no
 * alcanza con apagar `wireframe` a ciegas: hay que recordar qué tenía cada uno.
 */
export function getWireframeView(root: THREE.Object3D): WireframeView {
  const materials = new Set<WireframeMaterial>();

  root.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) {
      return;
    }

    const list = Array.isArray(object.material) ? object.material : [object.material];
    for (const material of list) {
      if (typeof (material as WireframeMaterial).wireframe === "boolean") {
        materials.add(material as WireframeMaterial);
      }
    }
  });

  const originals = new Map<WireframeMaterial, boolean>();
  let active = false;

  const enable = (): void => {
    if (active) {
      return;
    }
    active = true;

    for (const material of materials) {
      originals.set(material, material.wireframe ?? false);
      material.wireframe = true;
    }
  };

  const disable = (): void => {
    if (!active) {
      return;
    }
    active = false;

    for (const [material, wireframe] of originals) {
      material.wireframe = wireframe;
    }

    originals.clear();
  };

  return {
    apply: enable,
    restore: disable,
  };
}
