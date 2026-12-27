import { rect, type AB, type House } from './baldwin-north-plan.ts';
import { ROW } from './spadina-508-plan.ts';

export const T = { a0: -75.1, a1: -57.5, front: 0, base: -2.2, lift: 10.2, back: -39.9, low: { a0: -83, back: -12.2, top: 11.1 }, north: { a1: -55.5, back: -31.1, top: 4.9 } } as const;
export const TOWER: House = {
  osm: 'w1035824440', centre: [-412.0046, 511.49598], row: ROW, pieces: [
    { outline: rect(T.a0, T.base, T.a1, T.front), top: 29.5 }, { outline: [[-73.9, -33.6], [-58.7, -33.6], [-58.7, -7.6], [-73.9, -7.6]], top: 57.1 },
    { outline: [[T.a0, -31.7], [-72.2, -31.7], [-72.2, T.back], [T.a1, T.back], [T.a1, T.base], [T.a0, T.base]] as AB[], top: 51 }, { outline: rect(-72.2, -47.6, T.a1, T.back), top: 44.8 }, { outline: rect(-72.2, -55.2, T.a1, -47.6), top: 32.4 },
    { outline: rect(T.low.a0, T.low.back, T.a0, T.base), top: T.low.top }, { outline: rect(T.low.a0, -39.1, T.a0, T.low.back), top: 8.1 }, { outline: rect(T.a0, -55.2, -72.2, -31.7), top: 11.1 },
    { outline: [[-63.2, -56.7], [T.north.a1, -56.7], [T.north.a1, T.north.back], [T.a1, T.north.back], [T.a1, -55.2], [-63.2, -55.2]] as AB[], top: 8.1 }, { outline: rect(T.a1, T.north.back, T.north.a1, T.base), top: T.north.top },
  ],
  open: { at: [-66, -1.1], clear: T.lift, outline: rect(T.a0 - 0.3, T.base - 0.3, T.a1 + 0.3, T.front + 0.3) },
};
export const B = { a0: -102.5, a1: -83.6, b0: -29.8, b1: 0.3, top: 9.9 } as const;
export const BANK: House = { osm: 'w223902574', centre: [-392.53804, 530.47017], row: ROW, pieces: [{ outline: rect(B.a0, B.b0, B.a1, B.b1), top: B.top }] };
