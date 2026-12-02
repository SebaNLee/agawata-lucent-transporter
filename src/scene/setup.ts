import * as THREE from "three";
import type { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

const SCENE_LIGHTING = {
  spaceBackground: 0x080e0f,
  ambient: 0xffffff,
  portalDirectional: 0xffffff,
  backroomDirectional: 0x88bbff,
  fillDirectional: 0xffddbb,
} as const;

export function createRenderer(container: HTMLElement): THREE.WebGLRenderer {
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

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
  portal.position.set(-9.4, 12, 36);
  portal.castShadow = true;
  portal.shadow.mapSize.set(2048, 2048);
  portal.shadow.camera.left = -26;
  portal.shadow.camera.right = 26;
  portal.shadow.camera.top = 26;
  portal.shadow.camera.bottom = -26;
  portal.shadow.camera.near = 1;
  portal.shadow.camera.far = 80;
  portal.shadow.bias = -0.0005;
  portal.shadow.normalBias = 0.03;
  portal.shadow.camera.updateProjectionMatrix();
  scene.add(portal);

  const backroom = new THREE.DirectionalLight(SCENE_LIGHTING.backroomDirectional, 0.6);
  backroom.position.set(10, -4, -12);
  scene.add(backroom);

  const fillLeft = new THREE.DirectionalLight(SCENE_LIGHTING.fillDirectional, 0.6);
  fillLeft.position.set(-12, 6, -4);
  scene.add(fillLeft);

  const fillTop = new THREE.DirectionalLight(SCENE_LIGHTING.fillDirectional, 0.4);
  fillTop.position.set(-2, 12, 12);
  scene.add(fillTop);
}

export function bindResize(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera): void {
  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}

export function frameObject(
  camera: THREE.PerspectiveCamera,
  controls: OrbitControls,
  object: THREE.Object3D,
  padding = 1.35,
): void {
  object.updateWorldMatrix(true, true);
  const box = new THREE.Box3().setFromObject(object);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const radius = Math.max(size.x, size.y, size.z) * 0.5 + 0.25;
  const distance = (radius * padding) / Math.tan((camera.fov * Math.PI) / 360);
  const direction = new THREE.Vector3(1, 0.65, 1).normalize();
  camera.position.copy(center).addScaledVector(direction, distance);
  camera.near = Math.max(0.01, distance / 100);
  camera.far = distance * 100;
  camera.updateProjectionMatrix();
  controls.target.copy(center);
  controls.update();
}
