import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { getTechnicalView } from "./materials/technicalView.js";
import { buildAgawata } from "./parts/agawata.js";

// clean Vite app main div
const app = document.getElementById("app") ?? document.body;
app.innerHTML = "";

const cameraFov = 75;
const cameraAspect = 2;
const cameraNear = 0.1;
const cameraFar = 100;
const camera = new THREE.PerspectiveCamera(
  cameraFov,
  cameraAspect,
  cameraNear,
  cameraFar,
);
camera.position.set(-5, 2, 7);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
app.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1a1d24);

// TODO temp light
scene.add(new THREE.AmbientLight(0xffffff, 0.7));
const top = new THREE.DirectionalLight(0xffffff, 2.0);
top.position.set(-12, 12, 12);
scene.add(top);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 0, 0);
controls.enableDamping = true;

const grid = new THREE.GridHelper(20, 20, 0x555555, 0x3333333);
grid.position.y = -0.01;
scene.add(grid);

const axes = new THREE.AxesHelper(8);
scene.add(axes);

// Testigos previos, a un costado.
const cube = new THREE.Mesh(
  new THREE.BoxGeometry(1, 1, 1),
  new THREE.MeshBasicMaterial({ color: 0x00ff00 }),
);
cube.position.set(-6, 0, 6);
scene.add(cube);
getTechnicalView(cube).apply(); // TODO test

const sphere = new THREE.Mesh(
  new THREE.SphereGeometry(0.5),
  new THREE.MeshBasicMaterial({ color: 0x00ff00 }),
);
sphere.position.set(-5, 0, 5);
scene.add(sphere);
getTechnicalView(sphere).apply(); // TODO test

// TODO first ship
const agawata = buildAgawata();
scene.add(agawata);
// getTechnicalView(agawata).apply();

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

renderer.setAnimationLoop((time: number) => {
  cube.rotation.x = time / 2000;
  cube.rotation.y = time / 1000;

  controls.update();
  renderer.render(scene, camera);
});
