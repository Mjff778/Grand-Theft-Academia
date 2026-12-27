import { rect, type House } from './baldwin-north-plan.ts';

export const ANNEX = { w: 3.75, l: 8.5, top: 6.6 } as const;
export const NO_ANNEX: House = { osm: 'w818073607', centre: [-493.546, 446.58802], row: { deg: 15.76, origin: [-492.9, 441.9] }, pieces: [{ outline: rect(-ANNEX.w, 0, 0, ANNEX.l), top: ANNEX.top }] };
