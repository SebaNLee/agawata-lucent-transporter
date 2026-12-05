import * as THREE from "three";

export type CollisionTarget = "planet" | "sun" | "hangar";

export interface CollisionDetectorOptions {
  readonly planet: THREE.Object3D;
  readonly sunCore: THREE.Object3D;
  readonly hangarShell: THREE.Object3D;
}

export interface CollisionDetector {
  check(position: THREE.Vector3, shipRadius: number): CollisionTarget | null;
}

function boundsOf(object: THREE.Object3D): THREE.Box3 {
  object.updateWorldMatrix(true, true);
  return new THREE.Box3().setFromObject(object);
}

function sphereOf(object: THREE.Object3D): THREE.Sphere {
  object.updateWorldMatrix(true, true);

  if (object instanceof THREE.Mesh && object.geometry !== undefined) {
    object.geometry.computeBoundingSphere();

    if (object.geometry.boundingSphere !== null) {
      return new THREE.Sphere().copy(object.geometry.boundingSphere).applyMatrix4(object.matrixWorld);
    }
  }

  return boundsOf(object).getBoundingSphere(new THREE.Sphere());
}

export function createCollisionDetector(options: CollisionDetectorOptions): CollisionDetector {
  const planet = sphereOf(options.planet);
  const sun = sphereOf(options.sunCore);
  const hangar = boundsOf(options.hangarShell);

  return {
    check(position, shipRadius) {
      const radius = Math.max(shipRadius, 0);

      if (position.distanceTo(planet.center) <= planet.radius + radius) {
        return "planet";
      }

      if (position.distanceTo(sun.center) <= sun.radius + radius) {
        return "sun";
      }

      if (hangar.distanceToPoint(position) <= radius) {
        return "hangar";
      }

      return null;
    },
  };
}
