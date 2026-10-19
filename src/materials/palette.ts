import * as THREE from "three";

export const SCHEME = {
  // hull
  white: 0xe9edf0,
  whiteAlt: 0xcfd6dc,
  blue: 0xced6d8,
  grey: 0x8c949c,
  greyDark: 0x6e767e,

  // accents
  orange: 0xd2611f,
  yellow: 0xe3b23c,
  teal: 0x2f8f8c,

  // darks
  trim: 0x343a41,
  trimDark: 0x15181c,
  intake: 0x0a0c0e,

  // metals
  metalBright: 0xc3c9cf,
  metalDark: 0x5a6168,
  duct: 0x3a4046,
  ductDark: 0x24282d,

  // glass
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
export const LIGHTING = {
  background: 0x080a0e,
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

// hull
export const hullWhitePrimary = makeSurface({ color: SCHEME.white, finish: "satin" });
export const hullWhiteSecondary = makeSurface({ color: SCHEME.whiteAlt, finish: "satin" });
export const hullBluePrimary = makeSurface({ color: SCHEME.blue, finish: "satin" });
export const hullGreyPrimary = makeSurface({ color: SCHEME.grey, finish: "satin" });
export const hullGreySecondary = makeSurface({ color: SCHEME.greyDark, finish: "satin" });
export const hullBellyDark = makeSurface({ color: SCHEME.trim, finish: "matte" });
export const hullBlackPrimary = makeSurface({ color: SCHEME.trimDark, finish: "satin" });

// accents
export const accentOrange = makeSurface({
  color: SCHEME.orange,
  finish: "satin",
  emissive: SCHEME.orangeEmissive,
  emissiveIntensity: 0.6,
});
export const accentYellow = makeSurface({ color: SCHEME.yellow, finish: "satin" });
export const accentTeal = makeSurface({ color: SCHEME.teal, finish: "satin" });

// intakes
export const intakeBlack = makeSurface({ color: SCHEME.intake, finish: "matte" });

// metals
export const metalPrimary = makeSurface({ color: SCHEME.metalBright, finish: "metal" });
export const metalSecondary = makeSurface({ color: SCHEME.metalDark, finish: "metal" });
export const ductPrimary = makeSurface({
  color: SCHEME.duct,
  finish: "metal",
  side: THREE.DoubleSide,
});
export const ductSecondary = makeSurface({
  color: SCHEME.ductDark,
  finish: "metal",
  side: THREE.DoubleSide,
});

// glass
export const glassCanopy = makeSurface({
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
