import * as THREE from "three";

export interface HangarCaptureOptions {
  readonly position?: THREE.Vector3;
  readonly hide?: readonly THREE.Object3D[];
  readonly excludeNames?: readonly string[];
  readonly resolution?: number;
}

export function captureHangarEnvironment(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  options: HangarCaptureOptions = {},
): THREE.Texture {
  const resolution = options.resolution ?? 256;
  const target = new THREE.WebGLCubeRenderTarget(resolution, {
    generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter,
  });

  const camera = new THREE.CubeCamera(0.1, 4000, target);
  camera.position.copy(options.position ?? new THREE.Vector3(0, 1, 0));
  scene.add(camera);

  const hidden = new Set<THREE.Object3D>(options.hide ?? []);
  const detached = new Set<THREE.Object3D>();
  const excludedNames = new Set((options.excludeNames ?? []).map((name) => name.toLowerCase()));

  scene.traverse((object) => {
    if (excludedNames.has(object.name.toLowerCase()) || object instanceof THREE.Sprite) {
      detached.add(object);
    }
  });

  const detachedState = [...detached].map((object) => ({ object, parent: object.parent }));
  for (const { object } of detachedState) {
    object.removeFromParent();
  }

  const hiddenState = [...hidden]
    .filter((object) => !detached.has(object))
    .map((object) => {
      const visible = object.visible;
      object.visible = false;
      return { object, visible };
    });

  try {
    camera.update(renderer, scene);
  } finally {
    for (const { object, visible } of hiddenState) {
      object.visible = visible;
    }
    for (const { object, parent } of detachedState) {
      if (parent !== null) {
        parent.add(object);
      }
    }
    scene.remove(camera);
  }

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileCubemapShader();
  const environment = pmrem.fromCubemap(target.texture).texture;

  target.dispose();
  pmrem.dispose();

  return environment;
}
