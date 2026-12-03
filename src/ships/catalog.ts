import { ENGINE_IDS, type EngineId } from "./agawata/engines/index.js";
import { WEAPON_IDS, type WeaponId } from "./agawata/weapons/index.js";
import { WING_IDS, type WingId } from "./agawata/wings/index.js";
import { DEFAULT_ENGINE_PARAMS, DEFAULT_WEAPON_PARAMS, DEFAULT_WING_PARAMS } from "./core/params.js";

export type FamilyId = "wing" | "engine" | "weapon";

export type ParamValue = number | string | boolean;

export interface RangeParamSpec {
  readonly kind: "range";
  readonly key: string;
  readonly label: string;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly unit?: string;
  readonly pending?: boolean;
}

export interface SelectParamSpec {
  readonly kind: "select";
  readonly key: string;
  readonly label: string;
  readonly options: ReadonlyArray<{ readonly value: string; readonly label: string }>;
  readonly pending?: boolean;
}

export type ParamSpec = RangeParamSpec | SelectParamSpec;

export interface VariantMeta {
  readonly id: string;
  readonly label: string;
  readonly params: ReadonlyArray<ParamSpec>;
  readonly defaults: Readonly<Record<string, ParamValue>>;
}

export interface FamilyMeta {
  readonly id: FamilyId;
  readonly label: string;
  readonly variants: ReadonlyArray<VariantMeta>;
  readonly emptyHint?: string;
}

function wingParams(): ReadonlyArray<ParamSpec> {
  return [
    {
      kind: "range",
      key: "width",
      label: "Width",
      min: 3.5,
      max: 6.5,
      step: 0.1,
    },
    {
      kind: "range",
      key: "curvature",
      label: "Curvature",
      min: 0,
      max: 1,
      step: 0.05,
    },
    {
      kind: "range",
      key: "thickness",
      label: "Thickness",
      min: 0.08,
      max: 0.28,
      step: 0.01,
    },
  ];
}

function engineParams(): ReadonlyArray<ParamSpec> {
  return [
    {
      kind: "range",
      key: "length",
      label: "Length",
      min: 0.7,
      max: 1.4,
      step: 0.05,
    },
    {
      kind: "range",
      key: "radius",
      label: "Radius",
      min: 0.75,
      max: 1.3,
      step: 0.05,
    },
  ];
}

function weaponParams(): ReadonlyArray<ParamSpec> {
  return [
    {
      kind: "range",
      key: "length",
      label: "Length",
      min: 0.6,
      max: 1.6,
      step: 0.05,
    },
    {
      kind: "range",
      key: "radius",
      label: "Radius",
      min: 0.6,
      max: 1.6,
      step: 0.05,
    },
  ];
}

const WING_META: Record<WingId, Omit<VariantMeta, "id">> = {
  alpha: {
    label: "Alpha",
    params: wingParams(),
    defaults: { ...DEFAULT_WING_PARAMS },
  },
  beta: {
    label: "Beta",
    params: wingParams(),
    defaults: { ...DEFAULT_WING_PARAMS, width: 4.85 },
  },
  charlie: {
    label: "Charlie",
    params: wingParams(),
    defaults: { ...DEFAULT_WING_PARAMS },
  },
};

const ENGINE_META: Record<EngineId, Omit<VariantMeta, "id">> = {
  alpha: {
    label: "Alpha",
    params: engineParams(),
    defaults: { ...DEFAULT_ENGINE_PARAMS },
  },
  beta: {
    label: "Beta",
    params: engineParams(),
    defaults: { ...DEFAULT_ENGINE_PARAMS },
  },
};

const WEAPON_META: Record<WeaponId, Omit<VariantMeta, "id">> = {
  alpha: {
    label: "Cannon",
    params: weaponParams(),
    defaults: { ...DEFAULT_WEAPON_PARAMS },
  },
  beta: {
    label: "Lance",
    params: weaponParams(),
    defaults: { ...DEFAULT_WEAPON_PARAMS },
  },
};

export const UI_FAMILIES: readonly FamilyMeta[] = [
  {
    id: "wing",
    label: "Wings",
    variants: WING_IDS.map((id) => ({ id, ...WING_META[id] })),
  },
  {
    id: "engine",
    label: "Engines",
    variants: ENGINE_IDS.map((id) => ({ id, ...ENGINE_META[id] })),
  },
  {
    id: "weapon",
    label: "Weapons",
    variants: WEAPON_IDS.map((id) => ({ id, ...WEAPON_META[id] })),
  },
];
