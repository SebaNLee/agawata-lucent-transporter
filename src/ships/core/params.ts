export interface WingParams {
  span?: number;
  sweep?: number;
  thickness?: number;
}

export interface EngineParams {
  scale?: number;
}

export interface WeaponParams {
  count?: number;
}

// TODO more params

export const DEFAULT_WING_PARAMS: WingParams = {};
export const DEFAULT_ENGINE_PARAMS: EngineParams = {};
export const DEFAULT_WEAPON_PARAMS: WeaponParams = {};
