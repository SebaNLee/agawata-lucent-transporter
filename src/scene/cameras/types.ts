import type * as THREE from "three";
import type { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export type CameraModeId = "hangar" | "ship" | "crane" | "pilot" | "chase" | "walk";

export interface CameraMode {
  id: CameraModeId;
  camera: THREE.PerspectiveCamera;
  controls?: OrbitControls;
  enter?(): void;
  exit?(): void;
  update?(dt: number): void;
  lock?(): void;
  unlock?(): void;
}

export interface CameraModeInfo {
  id: CameraModeId;
  label: string;
  shortcut: string;
}

export const CAMERA_MODE_INFO: ReadonlyArray<CameraModeInfo> = [
  { id: "hangar", label: "Hangar orbital control", shortcut: "1" },
  { id: "ship", label: "Ship orbital control", shortcut: "2" },
  {
    id: "crane",
    label: "Crane follow",
    shortcut: "3",
  },
  { id: "pilot", label: "Pilot", shortcut: "4" },
  { id: "chase", label: "Ship follow", shortcut: "5" },
  { id: "walk", label: "First person", shortcut: "6" },
];
