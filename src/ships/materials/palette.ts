export const SHIP_COLORS = {
  // hull
  white: 0xe9edf0,
  whiteAlt: 0xcfd6dc,
  blue: 0xced6d8,
  grey: 0x8c949c,
  greyDark: 0x6e767e,

  // accents
  orange: 0xd2611f,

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
  glowViolet: 0xc9a3ff,
  glowVioletEmissive: 0x8b3fe8,
  orangeEmissive: 0x903300,
} as const;

export const DASHBOARD_MAP_COLORS = {
  // hologram
  amber: 0xff9a3c,
  amberBright: 0xffc46a,
  beamCore: 0xffd28c,
  gridBright: 0xffbe6e,
  gridSoft: 0xffb964,
  gridTop: 0xffc878,
  warning: 0xffb14a,

  // screen
  screenBackground: 0x040b10,
  screenPanel: 0x07131b,
  screenLine: 0x80ebff,
  screenHot: 0xd8fbff,
  screenScan: 0x96f0ff,
  screenSweep: 0xb4faff,

  // markers
  marker: {
    ship: 0xeaffff,
    hangar: 0xaeb8c2,
    planet: 0x4b9dff,
    sun: 0xffd45e,
  },
  markerEmissive: {
    ship: 0x8fe8ff,
    hangar: 0x46515c,
    planet: 0x1558d6,
    sun: 0xffa000,
  },
} as const;

export function cssColor(color: number, alpha = 1): string {
  const r = (color >> 16) & 0xff;
  const g = (color >> 8) & 0xff;
  const b = color & 0xff;
  const a = Math.min(1, Math.max(0, alpha));

  if (a === 1) {
    return `#${color.toString(16).padStart(6, "0")}`;
  }

  return `rgba(${r}, ${g}, ${b}, ${a})`;
}
