import * as THREE from "three";

export const SCHEME = {
  // base colors
  base: 0xe9edf0,
  baseAlt: 0xcfd6dc,
  primary: 0xced6d8,
  secondary: 0x8c949c,
  secondaryDark: 0x6e767e,
  tertiary: 0xd2611f,
  tertiaryAlt: 0xe3b23c,
  tertiaryCool: 0x2f8f8c,

  // darks
  trim: 0x343a41,
  trimDark: 0x15181c,
  intake: 0x0a0c0e,

  // metals
  metalBright: 0xc3c9cf,
  metalDark: 0x5a6168,
  duct: 0x3a4046,
  ductDark: 0x24282d,

  // crystals
  glass: 0x0b0e12,
  glassLens: 0x123047,

  // glow
  glowCyan: 0x99ddff,
  glowCyanEmissive: 0x55bbee,
  glowAmber: 0xffcc44,
  glowAmberEmissive: 0xffaa00,
  glowGreen: 0x44ff77,
  glowGreenEmissive: 0x00dd44,
  glowViolet: 0xc9a3ff,
  glowVioletEmissive: 0x8b3fe8,
  orangeEmissive: 0x903300,
} as const;

// scene
export const SCENE = {
  background: 0x1a1d24,
  ambient: 0xffffff,
  hemisphereSky: 0x93b4ff,
  hemisphereGround: 0x241a12,
  key: 0xffffff,
  rim: 0x8ab6ff,
  fill: 0xffd8b0,
  gridMajor: 0x555555,
  gridMinor: 0x333333,
  debug: 0x00ff00,
} as const;

// technical view
export const TECHNICAL_COLORS = {
  face: 0xe0e0ff,
  edge: 0x000000,
} as const;

export type Finish = "matte" | "satin" | "metal";

export const FINISH: Record<Finish, { roughness: number; metalness: number }> = {
  matte: { roughness: 0.85, metalness: 0.0 },
  satin: { roughness: 0.6, metalness: 0.4 },
  metal: { roughness: 0.15, metalness: 0.9 },
};

export interface SurfaceOptions extends THREE.MeshStandardMaterialParameters {
  finish?: Finish;
}

export function makeSurface({ finish = "satin", ...overrides }: SurfaceOptions = {}): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    ...FINISH[finish],
    ...overrides,
  });
}

export function setFinish(material: THREE.MeshStandardMaterial, finish: Finish): void {
  material.roughness = FINISH[finish].roughness;
  material.metalness = FINISH[finish].metalness;
  material.needsUpdate = true;
}

export const bodyWhitePrimary = makeSurface({ color: SCHEME.base, finish: "satin" });
export const bodyWhiteSecondary = makeSurface({ color: SCHEME.baseAlt, finish: "satin" });
export const bodyBluePrimary = makeSurface({ color: SCHEME.primary, finish: "satin" });
export const bodyGreyPrimary = makeSurface({ color: SCHEME.secondary, finish: "satin" });
export const bodyGreySecondary = makeSurface({ color: SCHEME.secondaryDark, finish: "satin" });

export const engineAccentOrange = makeSurface({
  color: SCHEME.tertiary,
  finish: "satin",
  emissive: SCHEME.orangeEmissive,
  emissiveIntensity: 0.6,
});
export const accentYellow = makeSurface({ color: SCHEME.tertiaryAlt, finish: "satin" });
export const accentTeal = makeSurface({ color: SCHEME.tertiaryCool, finish: "satin" });

export const bodyBellyDark = makeSurface({ color: SCHEME.trim, finish: "matte" });
export const bodyBlackPrimary = makeSurface({ color: SCHEME.trimDark, finish: "satin" });
export const engineIntakeBlack = makeSurface({ color: SCHEME.intake, finish: "matte" });

export const engineMetalPrimary = makeSurface({ color: SCHEME.metalBright, finish: "metal" });
export const engineMetalSecondary = makeSurface({ color: SCHEME.metalDark, finish: "metal" });
export const engineDuctPrimary = makeSurface({
  color: SCHEME.duct,
  finish: "metal",
  side: THREE.DoubleSide,
});
export const engineDuctSecondary = makeSurface({
  color: SCHEME.ductDark,
  finish: "metal",
  side: THREE.DoubleSide,
});

export const glassCanopyPrimary = makeSurface({
  color: SCHEME.glass,
  finish: "metal",
  roughness: 0.12,
  metalness: 0.9,
});
export const glassLens = makeSurface({
  color: SCHEME.glassLens,
  finish: "metal",
  roughness: 0.1,
  metalness: 0.9,
});

export const glowFanCyan = makeSurface({
  color: SCHEME.glowCyan,
  finish: "satin",
  emissive: SCHEME.glowCyanEmissive,
  emissiveIntensity: 1.6,
  transparent: true,
  opacity: 0.55,
  side: THREE.DoubleSide,
});
export const glowExhaustPurple = makeSurface({
  color: SCHEME.glowViolet,
  finish: "satin",
  emissive: SCHEME.glowVioletEmissive,
  emissiveIntensity: 1.6,
  transparent: true,
  opacity: 0.55,
  side: THREE.DoubleSide,
});
export const glowMarkerAmber = makeSurface({
  color: SCHEME.glowAmber,
  finish: "satin",
  emissive: SCHEME.glowAmberEmissive,
  emissiveIntensity: 2.2,
});
export const glowNavGreen = makeSurface({
  color: SCHEME.glowGreen,
  finish: "satin",
  emissive: SCHEME.glowGreenEmissive,
  emissiveIntensity: 2.0,
});
