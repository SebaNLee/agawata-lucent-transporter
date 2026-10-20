import * as THREE from "three";

const SCENE_LIGHTING = {
  spaceBackground: 0x080e0f,
  ambient: 0xffffff,
  portalDirectional: 0xffffff,
  backroomDirectional: 0x88bbff,
  fillDirectional: 0xffddbb,
} as const;

export function createRenderer(container: HTMLElement): THREE.WebGLRenderer {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  container.appendChild(renderer.domElement);
  return renderer;
}

export function createScene(): THREE.Scene {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(SCENE_LIGHTING.spaceBackground);
  return scene;
}

export function addSceneLights(scene: THREE.Scene): void {
  scene.add(new THREE.AmbientLight(SCENE_LIGHTING.ambient, 0.1));

  const portal = new THREE.DirectionalLight(SCENE_LIGHTING.portalDirectional, 0.8);
  portal.position.set(0, 6, 36);
  scene.add(portal);

  const backroom = new THREE.DirectionalLight(SCENE_LIGHTING.backroomDirectional, 0.8);
  backroom.position.set(10, -4, -12);
  scene.add(backroom);

  const fillLeft = new THREE.DirectionalLight(SCENE_LIGHTING.fillDirectional, 0.8);
  fillLeft.position.set(-12, 6, -4);
  scene.add(fillLeft);

  const fillTop = new THREE.DirectionalLight(SCENE_LIGHTING.fillDirectional, 1.2);
  fillTop.position.set(-2, 12, 12);
  scene.add(fillTop);
}
