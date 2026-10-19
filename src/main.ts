import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { getTechnicalView } from "./materials/technicalView.js";
import { SCENE } from "./materials/palette.js";
import { buildAgawata } from "./parts/agawata.js";

// clean Vite app main div
const app = document.getElementById("app") ?? document.body;
app.innerHTML = "";

const cameraFov = 75;
const cameraAspect = 2;
const cameraNear = 0.1;
const cameraFar = 100;
const camera = new THREE.PerspectiveCamera(cameraFov, cameraAspect, cameraNear, cameraFar);
camera.position.set(-5, 2, -6); // TODO debug values

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
app.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(SCENE.background);

// Luces de estudio: sin env map, el brillo metálico de los `finish: "metal"`
// se simula con los especulares de MeshStandardMaterial. Key + rim + fill desde
// ángulos distintos dan un reflejo creíble en tiempo real.
scene.add(new THREE.AmbientLight(SCENE.ambient, 0.4));
scene.add(new THREE.HemisphereLight(SCENE.hemisphereSky, SCENE.hemisphereGround, 0.35));

const key = new THREE.DirectionalLight(SCENE.key, 2.0);
key.position.set(-12, 12, 12);
scene.add(key);

const rim = new THREE.DirectionalLight(SCENE.rim, 1.4);
rim.position.set(10, -4, -12);
scene.add(rim);

const fill = new THREE.DirectionalLight(SCENE.fill, 0.8);
fill.position.set(12, 6, -4);
scene.add(fill);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 0, 0);
controls.enableDamping = true;

const grid = new THREE.GridHelper(20, 20, SCENE.gridMajor, SCENE.gridMinor);
grid.position.y = -0.01;
scene.add(grid);

const axes = new THREE.AxesHelper(8);
scene.add(axes);

const cube = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: SCENE.debug }));
cube.position.set(-6, 0, 6);
scene.add(cube);
getTechnicalView(cube).apply(); // TODO test

const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.5), new THREE.MeshBasicMaterial({ color: SCENE.debug }));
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
