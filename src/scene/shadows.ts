import * as THREE from "three";

/** Banderas de sombra que se aplican a un subárbol. */
export interface ShadowFlags {
  cast?: boolean;
  receive?: boolean;
}

/**
 * Prende `castShadow` / `receiveShadow` en todas las mallas de un subárbol (en Three
 * las banderas son por `Mesh`, no hay nada a nivel de grupo) y devuelve la cantidad de
 * mallas tocadas. Los materiales transparentes **no proyectan**: el shadow pass los
 * dibuja opacos, así que un cristal dejaría una sombra llena.
 */
export function markShadows(root: THREE.Object3D, { cast = true, receive = true }: ShadowFlags = {}): number {
  let marked = 0;

  root.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;

    const material = object.material as THREE.Material | THREE.Material[];
    const transparent = Array.isArray(material) ? material.some((m) => m.transparent) : material.transparent;

    object.castShadow = cast && !transparent;
    object.receiveShadow = receive;
    marked += 1;
  });

  return marked;
}
