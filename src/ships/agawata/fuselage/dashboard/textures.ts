import * as THREE from "three";

import { canvasTexture, makeCanvas } from "../../../../materials/canvas.js";
import { cssColor, DASHBOARD_MAP_COLORS, SHIP_COLORS } from "../../../materials/palette.js";
import { BEAM_TEXTURE, CYLINDER_TEXTURE, DOME_TEXTURE, SCREEN, TEXTURE_ANISOTROPY } from "./config.js";

let dashboardTexture: THREE.CanvasTexture | undefined;
let domeTexture: THREE.CanvasTexture | undefined;
let cylinderTexture: THREE.CanvasTexture | undefined;
let beamTexture: THREE.CanvasTexture | undefined;

function paintDashboard(): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas(SCREEN.width, SCREEN.height);
  const w = SCREEN.width;
  const h = SCREEN.height;

  ctx.fillStyle = cssColor(DASHBOARD_MAP_COLORS.screenBackground);
  ctx.fillRect(0, 0, w, h);

  const panel = (x: number, y: number, width: number, height: number): void => {
    ctx.fillStyle = cssColor(DASHBOARD_MAP_COLORS.screenPanel);
    ctx.fillRect(x, y, width, height);
    ctx.strokeStyle = cssColor(DASHBOARD_MAP_COLORS.screenLine, 0.28);
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, width - 2, height - 2);
  };

  ctx.strokeStyle = cssColor(DASHBOARD_MAP_COLORS.screenLine, 0.72);
  ctx.lineWidth = 5;
  ctx.strokeRect(7, 7, w - 14, h - 14);

  // Radar pequeño de la izquierda.
  panel(22, 22, 222, 212);
  const cx = 133;
  const cy = 128;
  const radius = 78;
  ctx.strokeStyle = cssColor(DASHBOARD_MAP_COLORS.screenLine, 0.72);
  ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.arc(cx, cy, (radius * i) / 3, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(cx - radius, cy);
  ctx.lineTo(cx + radius, cy);
  ctx.moveTo(cx, cy - radius);
  ctx.lineTo(cx, cy + radius);
  ctx.stroke();

  const sweep = ctx.createLinearGradient(cx, cy, cx + radius, cy - radius);
  sweep.addColorStop(0, cssColor(DASHBOARD_MAP_COLORS.screenSweep, 0.5));
  sweep.addColorStop(1, cssColor(DASHBOARD_MAP_COLORS.screenSweep, 0));
  ctx.fillStyle = sweep;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.arc(cx, cy, radius, -Math.PI / 3, Math.PI / 12);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = cssColor(DASHBOARD_MAP_COLORS.screenLine, 0.72);
  ctx.font = "bold 19px monospace";
  ctx.fillText("RADAR", 32, 38);

  // Barras centrales de estado.
  panel(262, 22, 430, 212);
  ctx.fillStyle = cssColor(DASHBOARD_MAP_COLORS.screenLine, 0.28);
  ctx.font = "bold 18px monospace";
  ctx.fillText("SYSTEMS", 282, 48);

  const bars = [
    ["PWR", 0.82],
    ["THR", 0.58],
    ["NAV", 0.91],
    ["SHD", 0.7],
  ] as const;
  for (let i = 0; i < bars.length; i += 1) {
    const y = 76 + i * 36;
    ctx.fillStyle = cssColor(DASHBOARD_MAP_COLORS.screenLine, 0.72);
    ctx.font = "bold 16px monospace";
    ctx.fillText(bars[i][0], 282, y + 15);
    ctx.fillStyle = cssColor(DASHBOARD_MAP_COLORS.screenLine, 0.18);
    ctx.fillRect(340, y, 300, 17);
    ctx.fillStyle = i === 1 ? cssColor(DASHBOARD_MAP_COLORS.warning) : cssColor(SHIP_COLORS.glowCyan);
    ctx.fillRect(340, y, 300 * bars[i][1], 17);
  }

  // Lecturas de la derecha.
  panel(710, 22, 292, 212);
  ctx.fillStyle = cssColor(DASHBOARD_MAP_COLORS.screenLine, 0.28);
  ctx.font = "bold 18px monospace";
  ctx.fillText("TELEMETRY", 732, 48);

  const readings = [
    ["VEL", "0142"],
    ["ALT", "0008"],
    ["PITCH", "+02.4"],
    ["YAW", "-11.7"],
  ] as const;
  for (let i = 0; i < readings.length; i += 1) {
    const y = 84 + i * 36;
    ctx.fillStyle = cssColor(DASHBOARD_MAP_COLORS.screenLine, 0.28);
    ctx.font = "15px monospace";
    ctx.fillText(readings[i][0], 732, y);
    ctx.fillStyle = cssColor(DASHBOARD_MAP_COLORS.screenHot);
    ctx.font = "bold 22px monospace";
    ctx.fillText(readings[i][1], 860, y + 1);
  }

  // Scanlines.
  ctx.fillStyle = cssColor(DASHBOARD_MAP_COLORS.screenScan, 0.035);
  for (let y = 0; y < h; y += 4) {
    ctx.fillRect(0, y, w, 1);
  }

  return canvas;
}

function paintDome(): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas(DOME_TEXTURE.width, DOME_TEXTURE.height);
  const w = DOME_TEXTURE.width;
  const h = DOME_TEXTURE.height;

  ctx.clearRect(0, 0, w, h);
  ctx.lineWidth = 1.5;

  for (let i = 0; i <= 24; i += 1) {
    const x = (i / 24) * w;
    ctx.strokeStyle =
      i % 6 === 0 ? cssColor(DASHBOARD_MAP_COLORS.gridBright, 0.5) : cssColor(DASHBOARD_MAP_COLORS.amber, 0.24);
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }

  for (let i = 0; i <= 12; i += 1) {
    const y = (i / 12) * h;
    ctx.strokeStyle =
      i % 3 === 0 ? cssColor(DASHBOARD_MAP_COLORS.gridBright, 0.48) : cssColor(DASHBOARD_MAP_COLORS.amber, 0.22);
    ctx.lineWidth = i % 3 === 0 ? 2.2 : 1.5;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  return canvas;
}

function paintCylinder(): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas(CYLINDER_TEXTURE.width, CYLINDER_TEXTURE.height);
  const w = CYLINDER_TEXTURE.width;
  const h = CYLINDER_TEXTURE.height;

  ctx.clearRect(0, 0, w, h);
  ctx.lineWidth = 1.5;

  for (let i = 0; i <= 24; i += 1) {
    const x = (i / 24) * w;
    ctx.strokeStyle =
      i % 6 === 0 ? cssColor(DASHBOARD_MAP_COLORS.gridSoft, 0.42) : cssColor(DASHBOARD_MAP_COLORS.amber, 0.22);
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }

  for (let i = 0; i <= 8; i += 1) {
    const y = (i / 8) * h;
    ctx.strokeStyle =
      i === 0 ? cssColor(DASHBOARD_MAP_COLORS.gridTop, 0.5) : cssColor(DASHBOARD_MAP_COLORS.amber, 0.24);
    ctx.lineWidth = i === 0 ? 2.2 : 1.4;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // La parte inferior se desvanece: el canvas de abajo es el fondo del cilindro.
  const fade = ctx.createLinearGradient(0, 0, 0, h);
  fade.addColorStop(0, "rgba(0, 0, 0, 0)");
  fade.addColorStop(0.45, "rgba(0, 0, 0, 0.08)");
  fade.addColorStop(0.75, "rgba(0, 0, 0, 0.55)");
  fade.addColorStop(1, "rgba(0, 0, 0, 1)");
  ctx.globalCompositeOperation = "destination-out";
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = "source-over";

  return canvas;
}

function paintBeam(): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas(BEAM_TEXTURE.width, BEAM_TEXTURE.height);
  const h = BEAM_TEXTURE.height;

  const gradient = ctx.createLinearGradient(0, 0, 0, h);
  gradient.addColorStop(0, cssColor(DASHBOARD_MAP_COLORS.amber, 0));
  gradient.addColorStop(0.35, cssColor(DASHBOARD_MAP_COLORS.amber, 0.42));
  gradient.addColorStop(0.5, cssColor(DASHBOARD_MAP_COLORS.beamCore, 0.65));
  gradient.addColorStop(0.65, cssColor(DASHBOARD_MAP_COLORS.amber, 0.42));
  gradient.addColorStop(1, cssColor(DASHBOARD_MAP_COLORS.amber, 0));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, BEAM_TEXTURE.width, h);

  return canvas;
}

export function getDashboardTexture(): THREE.CanvasTexture {
  dashboardTexture ??= canvasTexture(paintDashboard(), { anisotropy: TEXTURE_ANISOTROPY });
  return dashboardTexture;
}

export function getDomeTexture(): THREE.CanvasTexture {
  if (domeTexture === undefined) {
    domeTexture = canvasTexture(paintDome(), {
      anisotropy: TEXTURE_ANISOTROPY,
      wrapS: THREE.RepeatWrapping,
      wrapT: THREE.ClampToEdgeWrapping,
    });
  }
  return domeTexture;
}

export function getCylinderTexture(): THREE.CanvasTexture {
  if (cylinderTexture === undefined) {
    cylinderTexture = canvasTexture(paintCylinder(), {
      anisotropy: TEXTURE_ANISOTROPY,
      wrapS: THREE.RepeatWrapping,
      wrapT: THREE.ClampToEdgeWrapping,
    });
  }
  return cylinderTexture;
}

export function getBeamTexture(): THREE.CanvasTexture {
  if (beamTexture === undefined) {
    beamTexture = canvasTexture(paintBeam(), {
      anisotropy: TEXTURE_ANISOTROPY,
      wrapS: THREE.ClampToEdgeWrapping,
      wrapT: THREE.ClampToEdgeWrapping,
    });
  }
  return beamTexture;
}
