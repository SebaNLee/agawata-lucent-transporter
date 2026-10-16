import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { engineMetal, hullGrey, hullWhite, intakeCap } from "../agawata.js";

/** Cola: quilla ventral + bloque de propulsión + espejo + dagas y derivas. */
export function buildTail(): THREE.Group {
  const g = new THREE.Group();
  g.name = "keel-tail";

  // Bloque de propulsión de popa.
  const propBlock = new THREE.Mesh(
    new RoundedBoxGeometry(2.0, 0.9, 0.8, 2, 0.1),
    hullGrey,
  );
  propBlock.position.set(0, 0.9, -3.4);
  g.add(propBlock);

  // 2 toberas de popa + fondos oscuros.
  for (const s of [1, -1]) {
    const nozGeo = new THREE.CylinderGeometry(0.32, 0.38, 0.5, 20, 1, true);
    nozGeo.rotateX(Math.PI / 2);
    const noz = new THREE.Mesh(nozGeo, engineMetal);
    noz.position.set(s * 0.55, 0.9, -3.75);
    g.add(noz);
    const cap = new THREE.Mesh(new THREE.CircleGeometry(0.32, 20), intakeCap);
    cap.position.set(s * 0.55, 0.9, -3.78);
    cap.rotation.y = Math.PI;
    g.add(cap);
  }

  // Espejo de popa: tapa plana del ancho del casco.
  const stern = new THREE.Mesh(
    new RoundedBoxGeometry(3.9, 1.3, 0.35, 2, 0.08),
    hullWhite,
  );
  stern.position.set(0, 1.75, -3.6);
  g.add(stern);

  // 2 dagas colgantes bajo las alas exteriores + 2 derivas altas cortas.
  for (const s of [1, -1] as const) {
    // Daga: perfil en (Z,Y), espesor en X, punta abajo.
    const downShape = new THREE.Shape();
    downShape.moveTo(0.9, 0);
    downShape.lineTo(-1.1, 0);
    downShape.lineTo(-0.4, -2.3);
    downShape.lineTo(0.3, -2.3);
    downShape.closePath();
    const downGeo = new THREE.ExtrudeGeometry(downShape, {
      depth: 0.12,
      bevelEnabled: false,
    });
    downGeo.rotateY(-Math.PI / 2);
    downGeo.translate(0.06, 0, 0);
    const dagger = new THREE.Mesh(downGeo, hullGrey);
    dagger.position.set(s * 4.6, 2.0, -0.3);
    dagger.rotation.z = s * -0.18;
    g.add(dagger);

    // Deriva alta corta.
    const upShape = new THREE.Shape();
    upShape.moveTo(0.6, 0);
    upShape.lineTo(-0.6, 0);
    upShape.lineTo(-0.35, 1.1);
    upShape.lineTo(0.15, 1.1);
    upShape.closePath();
    const upGeo = new THREE.ExtrudeGeometry(upShape, {
      depth: 0.1,
      bevelEnabled: false,
    });
    upGeo.rotateY(-Math.PI / 2);
    upGeo.translate(0.05, 0, 0);
    const fin = new THREE.Mesh(upGeo, hullWhite);
    fin.position.set(s * 0.9, 2.6, -3.0);
    fin.rotation.z = s * -0.25;
    g.add(fin);
  }
  return g;
}
