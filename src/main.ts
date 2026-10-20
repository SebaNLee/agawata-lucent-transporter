import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { getTechnicalView } from "./materials/technicalView.js"; // TODO test
import { LIGHTING } from "./materials/palette.js";
import { buildAgawata } from "./parts/agawata.js";
import { buildHangar } from "./hangar/hangar.js";
import { buildExterior } from "./hangar/exterior.js";

// clean Vite app main div
const app = document.getElementById("app") ?? document.body;
app.innerHTML = "";

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 4000);
camera.position.set(0, 8, -15); // TODO debug

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.toneMapping = THREE.ACESFilmicToneMapping; // https://knarkowicz.wordpress.com/2016/01/06/aces-filmic-tone-mapping-curve
renderer.shadowMap.autoUpdate = false; // change true if there is movement
app.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(LIGHTING.background);

// ambient light
scene.add(new THREE.AmbientLight(LIGHTING.ambient, 0.1));

// directional lighting
const portalDirectionalLight = new THREE.DirectionalLight(LIGHTING.key, 0.2);
portalDirectionalLight.position.set(-0, 6, 36);
scene.add(portalDirectionalLight);
const backroomDirectionalLight = new THREE.DirectionalLight(LIGHTING.rim, 0.8);
backroomDirectionalLight.position.set(10, -4, -12);
scene.add(backroomDirectionalLight);
const interiorDirectionalLight1 = new THREE.DirectionalLight(LIGHTING.fill, 0.8);
interiorDirectionalLight1.position.set(-12, 6, -4);
scene.add(interiorDirectionalLight1);
const interiorDirectionalLight2 = new THREE.DirectionalLight(LIGHTING.fill, 1.2);
interiorDirectionalLight2.position.set(-12, 12, 12);
scene.add(interiorDirectionalLight2);

// orbital controls
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 4, 6);
controls.enableDamping = true;
controls.minDistance = 3;
controls.maxDistance = 140;

// exterior visible por la ventana: planeta con sombreado propio, estrellas y pista de despliegue
// TODO modularizar: el exterior sería su propio módulo
scene.add(buildExterior());

// TODO buildShip()
const ship = buildAgawata();
scene.add(buildHangar(ship));

// sombras: `buildHangar()` marca cast/receive en todo su subárbol (nave incluida)
renderer.shadowMap.needsUpdate = true;

getTechnicalView(ship).restore(); // TODO test
// getTechnicalView(ship).apply(); // TODO test

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

renderer.setAnimationLoop(() => {
  controls.update();
  renderer.render(scene, camera);
});
