import { rect, type House, type Row } from './baldwin-north-plan.ts';
import { twinOpen, twinPieces, walk, type TwinHouse } from './spadina-harbord-plan.ts';

export const RH: Row = { deg: 106.9, origin: [-528.1, 9.35] };
const white = {
  party: 7.2, end: 7.12, front: 0.2, back: -20.3, top: 8.85, floor: 1.3, arch: { d: 1.62, half: 1.1, spring: 3.25, top: 4.35, b: -1.4 }, window: { d: 5.05, w: 2.3, y0: 2.1, spring: 3.25 }, upper: { d0: 1.2, d1: 2.25, y0: 5.9, y1: 7.85 },
  oriel: { d0: 3.25, d1: 6.85, out: 0.8, y0: 5.1, sill: 5.9, y1: 7.95, top: 8.6 }, attic: { d: 5.1, half: 2.5, out: 1.05, y0: 8.6, rail: 9.5, y: 12.15, foot: 9.95 },
  roof: { eave: 9.1, over: 0.3, deck: { d: 3.6, b0: -20.3, b1: -4.0, y: 12.7 } },
} as const;
export const T644: TwinHouse = { ...white, k: -1 }, T646: TwinHouse = { ...white, k: 1 };
export const NO_644: House = { osm: 'w1346500326', centre: [-538.70043, 8.50649], row: RH, open: twinOpen(T644), pieces: [...twinPieces(T644), walk(4.6, 1.8, 6.5, 3.95), walk(-1.6, 0.4, -0.6, 1.4), walk(1.2, 1.0, 3.6, 1.8)] };
export const NO_646: House = { osm: 'w127478678', centre: [-540.93315, 1.87791], row: RH, open: twinOpen(T646), pieces: [...twinPieces(T646), { outline: rect(9.6, -21.7, 11.9, T646.back + 0.3), top: 2.7 }, walk(7.75, 1.8, 9.8, 3.6)] };
