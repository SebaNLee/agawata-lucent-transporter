import type { EngineId } from "./agawata/engines/index.js";
import type { WeaponId } from "./agawata/weapons/index.js";
import type { WingId } from "./agawata/wings/index.js";
import { UI_FAMILIES, type FamilyId, type ParamValue } from "./catalog.js";

export interface ShipConfig {
  readonly wing: WingId;
  readonly engine: EngineId;
  readonly weapon: WeaponId;
}

export interface ShipConfigStore {
  get(): ShipConfig;
  getParams(family: FamilyId): Readonly<Record<string, ParamValue>>;
  setVariant(family: FamilyId, variantId: string): void;
  setParam(family: FamilyId, key: string, value: ParamValue): void;
  isDirty(): boolean;
  markApplied(): void;
  subscribe(listener: () => void): () => void;
}

export function createShipConfigStore(initial: ShipConfig): ShipConfigStore {
  let config: ShipConfig = { ...initial };
  let dirty = false;
  const listeners = new Set<() => void>();
  const params: Record<FamilyId, Record<string, Record<string, ParamValue>>> = {
    wing: {},
    engine: {},
    weapon: {},
  };

  for (const family of UI_FAMILIES) {
    for (const variant of family.variants) {
      params[family.id][variant.id] = { ...variant.defaults };
    }
  }

  const notify = (): void => {
    for (const listener of listeners) {
      listener();
    }
  };

  return {
    get: () => config,
    getParams: (family) => params[family][config[family]] ?? {},
    setVariant(family, variantId) {
      const meta = UI_FAMILIES.find((candidate) => candidate.id === family);
      if (meta?.variants.some((variant) => variant.id === variantId) !== true) {
        return;
      }
      if (config[family] === variantId) {
        return;
      }

      config = { ...config, [family]: variantId } as ShipConfig;
      dirty = true;
      notify();
    },
    setParam(family, key, value) {
      const variantId = config[family];
      const variant = UI_FAMILIES.find((candidate) => candidate.id === family)?.variants.find(
        (candidate) => candidate.id === variantId,
      );
      if (variant === undefined || !variant.params.some((spec) => spec.key === key)) {
        return;
      }

      params[family][variantId][key] = value;
      dirty = true;
      notify();
    },
    isDirty: () => dirty,
    markApplied() {
      if (!dirty) {
        return;
      }
      dirty = false;
      notify();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
