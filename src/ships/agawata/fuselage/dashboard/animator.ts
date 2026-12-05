import * as THREE from "three";

import { HOLOGRAM } from "./config.js";

export interface DashboardTargets {
  readonly hangar?: THREE.Object3D;
  readonly planet?: THREE.Object3D;
  readonly sun?: THREE.Object3D;
}

export interface DashboardAnimator {
  update(dt: number): void;
}

export function createDashboardAnimator(root: THREE.Object3D, targets: DashboardTargets = {}): DashboardAnimator {
  const map = root.getObjectByName("hologramMap");
  const beam = root.getObjectByName("hologramBeam");
  const projector = root.getObjectByName("hologramProjector");

  const beamMaterial =
    beam instanceof THREE.Mesh && beam.material instanceof THREE.MeshBasicMaterial ? beam.material : null;
  const projectorMaterial =
    projector instanceof THREE.Mesh && projector.material instanceof THREE.MeshBasicMaterial
      ? projector.material
      : null;

  const markerSpecs: ReadonlyArray<{
    marker: THREE.Object3D | undefined;
    stem: THREE.Object3D | undefined;
    base: THREE.Object3D | undefined;
    target: THREE.Object3D | undefined;
    center?: boolean;
  }> = [
    {
      marker: root.getObjectByName("hologramMarkerHangar"),
      stem: root.getObjectByName("hologramStemHangar"),
      base: root.getObjectByName("hologramBaseHangar"),
      target: targets.hangar,
      center: true,
    },
    {
      marker: root.getObjectByName("hologramMarkerPlanet"),
      stem: root.getObjectByName("hologramStemPlanet"),
      base: root.getObjectByName("hologramBasePlanet"),
      target: targets.planet,
    },
    {
      marker: root.getObjectByName("hologramMarkerSun"),
      stem: root.getObjectByName("hologramStemSun"),
      base: root.getObjectByName("hologramBaseSun"),
      target: targets.sun,
    },
  ];

  const beamOpacity = beamMaterial?.opacity ?? 0;
  const projectorOpacity = projectorMaterial?.opacity ?? 0;
  const horizontalScale = HOLOGRAM.radius * HOLOGRAM.markerScale;
  const verticalLimitUp = HOLOGRAM.radius * 0.9;
  const verticalLimitDown = HOLOGRAM.cylinderHeight * 0.92;
  const shipPosition = new THREE.Vector3();
  const targetPosition = new THREE.Vector3();
  const direction = new THREE.Vector3();
  const inverseMapRotation = new THREE.Quaternion();
  let elapsed = 0;

  return {
    update(dt) {
      elapsed += dt;

      if (map !== undefined) {
        map.getWorldQuaternion(inverseMapRotation).invert();
      }

      // El holograma cuelga del cockpit, así que hereda el movimiento de la nave.
      // Los marcadores se recalculan con la posición/orientación actual de la nave.
      root.getWorldPosition(shipPosition);

      for (const { marker, stem, base, target, center } of markerSpecs) {
        if (marker === undefined) {
          continue;
        }

        if (target === undefined) {
          marker.visible = false;

          if (stem !== undefined) {
            stem.visible = false;
          }
          if (base !== undefined) {
            base.visible = false;
          }
          continue;
        }

        if (center === true) {
          // La nave está dentro del hangar: ambos coinciden en el centro y altura 0.
          marker.position.set(0, 0, 0);
          marker.visible = true;

          if (stem !== undefined) {
            stem.visible = false;
          }
          if (base !== undefined) {
            base.visible = false;
          }
          continue;
        }

        target.updateWorldMatrix(true, false);
        target.getWorldPosition(targetPosition);
        direction.subVectors(targetPosition, shipPosition);

        if (direction.lengthSq() < 1e-8) {
          marker.visible = false;

          if (stem !== undefined) {
            stem.visible = false;
          }
          if (base !== undefined) {
            base.visible = false;
          }
          continue;
        }

        // La altura sale de la posición real del objeto, no de la dirección normalizada.
        direction.applyQuaternion(inverseMapRotation);

        const horizontalLength = Math.hypot(direction.x, direction.z);
        const x = horizontalLength > 1e-6 ? (direction.x / horizontalLength) * horizontalScale : 0;
        const z = horizontalLength > 1e-6 ? (direction.z / horizontalLength) * horizontalScale : 0;
        const y = THREE.MathUtils.clamp(direction.y * HOLOGRAM.heightScale, -verticalLimitDown, verticalLimitUp);

        marker.position.set(x, y, z);
        marker.visible = true;

        if (stem !== undefined && base !== undefined) {
          const height = Math.abs(y);

          if (height < HOLOGRAM.stemMin) {
            stem.visible = false;
            base.visible = false;
          } else {
            stem.visible = true;
            stem.scale.set(1, height, 1);
            stem.position.set(x, y / 2, z);
            base.visible = true;
            base.position.set(x, 0.002, z);
          }
        }
      }

      if (beamMaterial !== null) {
        beamMaterial.opacity = beamOpacity * (0.82 + 0.18 * Math.sin(elapsed * 2.6));
      }

      if (projectorMaterial !== null) {
        projectorMaterial.opacity = projectorOpacity * (0.9 + 0.1 * Math.sin(elapsed * 3.1));
      }
    },
  };
}
