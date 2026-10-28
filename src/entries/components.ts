import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

import { createCamera } from "../scene/cameras/camera.js";
import { addSceneLights, bindResize, createRenderer, createScene, frameObject } from "../scene/setup.js";
import { buildFuselageAssembly } from "../ships/agawata/fuselage/index.js";
import {
  ENGINE_IDS,
  ENGINE_VARIANTS,
  WING_IDS,
  WING_VARIANTS,
  WEAPON_IDS,
  WEAPON_VARIANTS,
} from "../ships/agawata/registry.js";
import { UI_FAMILIES, type FamilyId, type ParamValue, type VariantMeta } from "../ships/catalog.js";
import type { EngineParams, WeaponParams, WingParams } from "../ships/core/params.js";
import { disposeObject } from "../ships/geometry/dispose.js";
import { getEdgeView, type EdgeView } from "../ships/materials/edgeView.js";
import { getTechnicalView, type TechnicalView } from "../ships/materials/technicalView.js";
import { getWireframeView, type WireframeView } from "../ships/materials/wireframeView.js";
import { createComponentsPanel, type ComponentsPanelState, type ViewerFamilyId } from "../ui/componentsPanel.js";
import "../ui/styles.css";

interface PieceOption {
  readonly id: string;
  readonly label: string;
  readonly meta?: VariantMeta;
  readonly create: (params: Readonly<Record<string, ParamValue>>) => THREE.Object3D;
}

interface FamilyDefinition {
  readonly id: ViewerFamilyId;
  readonly label: string;
  readonly options: ReadonlyArray<PieceOption>;
}

function familyMeta(id: FamilyId) {
  const family = UI_FAMILIES.find((candidate) => candidate.id === id);
  if (family === undefined) {
    throw new Error(`Missing family ${id}`);
  }
  return family;
}

function variantMeta(family: FamilyId, variantId: string): VariantMeta {
  const meta = familyMeta(family).variants.find((candidate) => candidate.id === variantId);
  if (meta === undefined) {
    throw new Error(`Missing variant ${family}:${variantId}`);
  }
  return meta;
}

const wingFamily = familyMeta("wing");
const engineFamily = familyMeta("engine");
const weaponFamily = familyMeta("weapon");

const FAMILIES: readonly FamilyDefinition[] = [
  {
    id: "wing",
    label: wingFamily.label,
    options: WING_IDS.map((id) => {
      const meta = variantMeta("wing", id);
      return {
        id,
        label: meta.label,
        meta,
        create: (params) => WING_VARIANTS[id].build(params as unknown as WingParams, { side: 1 }),
      };
    }),
  },
  {
    id: "engine",
    label: engineFamily.label,
    options: ENGINE_IDS.map((id) => {
      const meta = variantMeta("engine", id);
      return {
        id,
        label: meta.label,
        meta,
        create: (params) => ENGINE_VARIANTS[id].build(params as unknown as EngineParams, { side: 1 }),
      };
    }),
  },
  {
    id: "weapon",
    label: weaponFamily.label,
    options: WEAPON_IDS.map((id) => {
      const meta = variantMeta("weapon", id);
      return {
        id,
        label: meta.label,
        meta,
        create: (params) => WEAPON_VARIANTS[id].build(params as unknown as WeaponParams, { side: 1 }),
      };
    }),
  },
  {
    id: "fuselage",
    label: "Fuselage",
    options: [{ id: "base", label: "Fuselage base", create: () => buildFuselageAssembly() }],
  },
];

const renderer = createRenderer(document.getElementById("app") ?? document.body);
const scene = createScene();
addSceneLights(scene);

const grid = new THREE.GridHelper(24, 24, 0x3a4654, 0x222a33);
grid.position.y = -0.01;
scene.add(grid);

const camera = createCamera([6, 4, 8], 45);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.target.set(0, 1, 0);

let familyId: ViewerFamilyId = "wing";
let variantId = FAMILIES[0].options[0].id;
let wireframeEnabled = false;
let technicalViewEnabled = false;
let edgesEnabled = false;
let current: THREE.Object3D | undefined;
let wireframeView: WireframeView | null = null;
let technicalView: TechnicalView | null = null;
let edgeView: EdgeView | null = null;

const paramsByVariant = new Map<string, Record<string, ParamValue>>();
for (const family of FAMILIES) {
  for (const option of family.options) {
    if (option.meta !== undefined) {
      paramsByVariant.set(`${family.id}:${option.id}`, { ...option.meta.defaults });
    }
  }
}

function requireElement(id: string): HTMLElement {
  const element = document.getElementById(id);

  if (element === null) {
    throw new Error(`Missing HTML element ${id}`);
  }

  return element;
}

function currentFamily(): FamilyDefinition {
  return FAMILIES.find((family) => family.id === familyId) ?? FAMILIES[0];
}

function currentOption(): PieceOption {
  const family = currentFamily();
  return family.options.find((option) => option.id === variantId) ?? family.options[0];
}

function paramsKey(): string {
  return `${familyId}:${variantId}`;
}

function currentParams(): Record<string, ParamValue> {
  const key = paramsKey();
  const existing = paramsByVariant.get(key);
  if (existing !== undefined) {
    return existing;
  }

  const option = currentOption();
  const params: Record<string, ParamValue> = option.meta === undefined ? {} : { ...option.meta.defaults };
  paramsByVariant.set(key, params);
  return params;
}

function centerOnOrigin(object: THREE.Object3D): THREE.Object3D {
  // TODO esto no debería existir, es resultado de hardcode
  // TODO refactor futuro para que las piezas estén en 0,0,0 y se hagan el transpose
  object.updateWorldMatrix(true, true);

  const center = new THREE.Box3().setFromObject(object).getCenter(new THREE.Vector3());
  object.position.sub(center);
  object.updateMatrixWorld(true);

  return object;
}

function clearCurrent(): void {
  wireframeView?.restore();
  wireframeView = null;

  technicalView?.restore();
  technicalView = null;

  edgeView?.restore();
  edgeView = null;

  if (current !== undefined) {
    scene.remove(current);
    disposeObject(current);
    current = undefined;
  }
}

function applyDisplayModes(): void {
  wireframeView?.restore();
  wireframeView = null;

  technicalView?.restore();
  technicalView = null;

  edgeView?.restore();
  edgeView = null;

  if (current === undefined) {
    return;
  }

  if (wireframeEnabled) {
    wireframeView = getWireframeView(current);
    wireframeView.apply();
  }

  if (technicalViewEnabled) {
    technicalView = getTechnicalView(current);
    technicalView.apply();
    return;
  }

  if (edgesEnabled) {
    edgeView = getEdgeView(current);
    edgeView.apply();
  }
}

function rebuild(frame: boolean): void {
  clearCurrent();

  const option = currentOption();
  current = centerOnOrigin(option.create(currentParams()));
  current.name = option.label;
  scene.add(current);
  applyDisplayModes();

  if (frame) {
    frameObject(camera, controls, current);
  }
}

function buildPanelState(): ComponentsPanelState {
  const family = currentFamily();
  const option = currentOption();

  return {
    family: family.id,
    variant: option.id,
    families: FAMILIES.map(({ id, label }) => ({ id, label })),
    variants: family.options.map(({ id, label }) => ({ id, label })),
    meta: option.meta,
    params: currentParams(),
    wireframe: wireframeEnabled,
    technicalView: technicalViewEnabled,
    edges: edgesEnabled,
    status: `${family.label} · ${option.label}`,
  };
}

const panel = createComponentsPanel(requireElement("ui"), {
  onFamilyChange: (family) => {
    familyId = family;
    variantId = currentFamily().options[0].id;
    rebuild(true);
    syncPanel();
  },
  onVariantChange: (variant) => {
    variantId = variant;
    rebuild(true);
    syncPanel();
  },
  onParamChange: (key, value) => {
    const params = currentParams();
    params[key] = value;
    paramsByVariant.set(paramsKey(), params);
    rebuild(false);
    syncPanel();
  },
  onToggleWireframe: () => {
    technicalViewEnabled = false;
    wireframeEnabled = !wireframeEnabled;
    applyDisplayModes();
    syncPanel();
  },
  onToggleTechnicalView: () => {
    technicalViewEnabled = !technicalViewEnabled;

    if (technicalViewEnabled) {
      wireframeEnabled = false;
      edgesEnabled = false;
    }

    applyDisplayModes();
    syncPanel();
  },
  onToggleEdges: () => {
    technicalViewEnabled = false;
    edgesEnabled = !edgesEnabled;
    applyDisplayModes();
    syncPanel();
  },
  onFrame: () => {
    if (current !== undefined) {
      frameObject(camera, controls, current);
    }
  },
  onBack: () => {
    window.location.href = import.meta.env.BASE_URL;
  },
});

function syncPanel(): void {
  panel.update(buildPanelState());
}

rebuild(true);
syncPanel();

bindResize(renderer, camera);

renderer.setAnimationLoop(() => {
  controls.update();
  renderer.render(scene, camera);
});
