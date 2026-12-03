export interface WingParams {
  width?: number;
  curvature?: number;
  thickness?: number;
}

export interface EngineParams {
  length?: number;
  radius?: number;
}

export interface WeaponParams {
  length?: number;
  radius?: number;
}

export const WING_BASE_WIDTH = 4.8;

export const DEFAULT_WING_PARAMS: Required<WingParams> = {
  width: WING_BASE_WIDTH,
  curvature: 0.35,
  thickness: 0.2,
};

export const DEFAULT_ENGINE_PARAMS: Required<EngineParams> = {
  length: 1,
  radius: 1,
};

export const DEFAULT_WEAPON_PARAMS: Required<WeaponParams> = {
  length: 1,
  radius: 1,
};

export const SHIP_TILT_ANGLE_DEG = 16;
