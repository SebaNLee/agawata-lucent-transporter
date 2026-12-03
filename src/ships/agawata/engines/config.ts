import { SHIP_TILT_ANGLE_DEG } from "../../core/params.js";

export const ENGINE_SCALE = 1.3;
export const ENGINE_TILT_ANGLE_DEG = SHIP_TILT_ANGLE_DEG;
export const ENGINE_TILT_RAD = (ENGINE_TILT_ANGLE_DEG * Math.PI) / 180;
export const ENGINE_MOUNT_Y = 2.15;
export const ENGINE_MOUNT_Z = 0.8;
export const ENGINE_CONTACT_X = 1.25;
export const ENGINE_STANDOFF = 1.5;
export const ENGINE_CENTER_X = ENGINE_CONTACT_X + ENGINE_STANDOFF;
export const ENGINE_TURBINE_RADIUS = 0.69 * ENGINE_SCALE;
