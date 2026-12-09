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
  scene.add(new THREE.AmbientLight(SCENE_LIGHTING.ambient, 0.65));

  const portal = new THREE.DirectionalLight(SCENE_LIGHTING.portalDirectional, 0.6);
  portal.position.set(-9.4, 12, 36);
  portal.castShadow = true;
  portal.shadow.mapSize.set(4096, 4096);
  portal.shadow.camera.left = -24;
  portal.shadow.camera.right = 24;
  portal.shadow.camera.top = 24;
  portal.shadow.camera.bottom = -24;
  portal.shadow.camera.near = 1;
  portal.shadow.camera.far = 80;
  portal.shadow.bias = -0.0002;
  portal.shadow.normalBias = 0.012;
  portal.shadow.radius = 2;
  portal.shadow.camera.updateProjectionMatrix();
  scene.add(portal);

  const fill = new THREE.HemisphereLight(SCENE_LIGHTING.backroomDirectional, SCENE_LIGHTING.fillDirectional, 0.7);
  fill.position.set(0, 1, 0);
  scene.add(fill);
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
