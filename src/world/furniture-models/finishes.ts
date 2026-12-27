/** What street furniture is made of, shared by the models. */
import type { Finish } from './shapes.ts';

/** Galvanised steel gone dull. */
export const GALVANISED: Finish = { colour: '#9da2a5', roughness: 0.5, metalness: 0.45 };
/** Cast iron and aluminium under black paint. */
export const BLACK_PAINT: Finish = { colour: '#17191b', roughness: 0.42, metalness: 0.1 };
export const RUBBER: Finish = { colour: '#131415', roughness: 0.85 };
export const BRIGHT_STEEL: Finish = { colour: '#c3c7ca', roughness: 0.25, metalness: 0.85 };
/** Hardwood slats, oiled and a few winters old. */
export const WOOD: Finish = { colour: '#7a5a3d', roughness: 0.62, grain: -1 };
