import type { LocalXZ } from '../../appearance/profile.ts';
import { lot, rect, type AB, type House } from './baldwin-north-plan.ts';
import { SUSSEX } from './spadina-sussex-plan.ts';

export interface Lift { at: AB; clear: number; outline: readonly AB[] }
const holds = (q: readonly AB[], [a, b]: AB): boolean => q.reduce((odd, [c, d], i) => { const [e, f] = q[(i + 1) % q.length]!; return (d > b) !== (f > b) && a < c + ((b - d) * (e - c)) / (f - d) ? !odd : odd; }, false);
function own(h: House, i: number): AB {
  const clear = (q: readonly AB[], [a, b]: AB, inside: boolean): boolean => ([[0, 0], [0.25, 0], [-0.25, 0], [0, 0.25], [0, -0.25]] as const).every(([u, v]) => holds(q, [a + u, b + v]) === inside);
  const q = h.pieces[i]!.outline, as = q.map((p) => p[0]), bs = q.map((p) => p[1]), a0 = Math.min(...as), b0 = Math.min(...bs), n = 24, steps = Array.from({ length: n }, (_, k) => (k + 0.5) / n);
  const at = steps.flatMap((u) => steps.map((v): AB => [a0 + (Math.max(...as) - a0) * u, b0 + (Math.max(...bs) - b0) * v])).find((p) => clear(q, p, true) && h.pieces.slice(0, i).every((r) => clear(r.outline, p, false)));
  if (!at) throw new Error(`${h.osm}: piece ${i} lies under the ones before it`);
  return at;
}
export function raised(h: House, lifts: readonly Lift[] = []) {
  const { corner, ab } = lot(h), out = (q: readonly AB[]): LocalXZ[] => q.map((p) => corner(...p));
  return {
    osm: h.osm, clips: [[[-90, -90], [90, -90], [90, 90], [-90, 90]]] as LocalXZ[][], adds: h.pieces.map(({ outline, top }) => ({ outline: out(outline), top })), flats: h.pieces.map((_, i) => ab(...own(h, i))),
    ...(lifts.length ? { passages: lifts.map(({ at, clear, outline }) => ({ at: corner(...at), clear, outline: out(outline) })) } : {}),
  };
}

export const OAK = {
  south: { a0: 183.5, a1: 197.6, b0: -35, b1: -5.1, top: 78.8 }, core: { a0: 185, b0: -33.6, b1: -6.4 }, soffit: 18.6,
  slot: { a0: 197.6, a1: 200.2, b0: -33.4, b1: -6.8, top: 76.5 }, north: { a0: 200.2, a1: 213.9, b0: -34.2, b1: -2.4, top: 84 },
  lines: [18.6, 24.85, 31.1, 37.35, 43.6, 49.85, 56.1, 62.35, 68.9],
  podium: { a0: 194.4, a1: 224, b0: -34.2, b1: -2.4, roof: 13.2, top: 14.7 }, boxes: { b: -0.7, clear: 4.1, top: 14.6, at: [[194.4, 203.65], [204.55, 213.8], [214.75, 224]] },
  shop: { a0: 180.6, a1: 188.2, b0: -19, b1: -0.4, top: 13.9 }, wing: { a0: 177.5, b0: -34.2, b1: -19 },
} as const;
const { south, core, slot, north, podium, boxes, shop, wing } = OAK, box = ([a0, a1]: readonly [number, number]): AB[] => rect(a0, podium.b1, a1, boxes.b);
export const NO_700: House = {
  osm: 'w1383202632', centre: [-610.21917, -210.50252], row: SUSSEX, pieces: [
    { outline: rect(north.a0, north.b0, north.a1, north.b1), top: north.top }, { outline: rect(core.a0, core.b0, south.a1, core.b1), top: south.top }, { outline: rect(slot.a0, slot.b0, slot.a1, slot.b1), top: slot.top },
    ...boxes.at.map((p) => ({ outline: box(p), top: boxes.top })), { outline: rect(shop.a0, shop.b0, shop.a1, shop.b1), top: shop.top },
    { outline: rect(podium.a0, podium.b0, podium.a1, podium.b1), top: podium.roof }, { outline: rect(wing.a0, wing.b0, podium.a0, wing.b1), top: podium.roof },
  ],
};
export const LIFTS_700: Lift[] = boxes.at.map((p) => ({ at: [(p[0] + p[1]) / 2, -1.5], clear: boxes.clear, outline: box(p) }));
export const ANNEX = { a0: 181.4, a1: 204.2, b0: -57, b1: -42, top: 9.7, bays: [[184.2, 187.4], [191.2, 194.4], [198.2, 201.4]], out: 0.9 } as const;
export const NO_54: House = {
  osm: 'w1383202633', centre: [-638.55, -194.7], row: SUSSEX, pieces: [
    ...ANNEX.bays.map(([a0, a1]) => ({ outline: rect(a0, ANNEX.b0 - ANNEX.out, a1, ANNEX.b0), top: 10.3 })), { outline: rect(ANNEX.a0, ANNEX.b0, ANNEX.a1, ANNEX.b1), top: ANNEX.top },
  ],
};
export const LIFTS_54: Lift[] = ANNEX.bays.map(([a0, a1]) => ({ at: [(a0 + a1) / 2, ANNEX.b0 - 0.5], clear: 4.0, outline: rect(a0, ANNEX.b0 - ANNEX.out, a1, ANNEX.b0) }));
export const T710 = { a0: 226.2, a1: 239.6, b0: -43.7, b1: -8.7, edge: -6.9, rear: -45.5, first: 3.25, floor: 2.85, top: 20.7, plant: { a0: 230, a1: 234, b0: -22, b1: -18, top: 24.8 } } as const;
export const NO_710: House = {
  osm: 'w32022566', centre: [-627.1, -239.45], row: SUSSEX, pieces: [
    { outline: rect(T710.plant.a0, T710.plant.b0, T710.plant.a1, T710.plant.b1), top: T710.plant.top }, { outline: rect(T710.a0, T710.b0, T710.a1, T710.b1), top: T710.top },
  ],
};
export const T720 = {
  podium: { a0: 250.6, a1: 264, b0: -48.8, b1: -9.6, mid: -28, low: 15.6, high: 18.6 }, tower: { a0: 264, a1: 287, b0: -48.8, b1: -9.6, top: 52 }, block: { a0: 269.5, a1: 282, b0: -38, b1: -20, top: 57.5 },
  wing: { a0: 287, a1: 296.4, b0: -46.4, b1: -11, top: 15 }, slot: { a0: 279, a1: 280.4 }, floors: [4.5, 7.85, 11.35],
} as const;
const { podium: Q, tower: U, block: O, wing: Z } = T720;
export const NO_720: House = {
  osm: 'w32022573', centre: [-640.1, -272.95], row: SUSSEX, pieces: [
    { outline: rect(O.a0, O.b0, O.a1, O.b1), top: O.top }, { outline: rect(U.a0, U.b0, U.a1, U.b1), top: U.top }, { outline: rect(Q.a0, Q.mid, Q.a1, Q.b1), top: Q.low }, { outline: rect(Q.a0, Q.b0, Q.a1, Q.mid), top: Q.high },
  ],
};
export const NO_720N: House = { osm: 'w317741773', centre: [-646, -296.05], row: SUSSEX, pieces: [{ outline: rect(Z.a0, Z.b0, Z.a1, Z.b1), top: Z.top }] };
export const T736 = {
  front: -2.5, north: -4.2, corner: -5.6, low: 16.6, block: { a0: 303.1, a1: 332.6, b: -5.4, top: 22.9 }, floor: 3, first: 5,
  steps: [{ a0: 313.9, a1: 333, b0: -14.2, b1: -7, top: 44.5 }, { a0: 313.9, a1: 333.8, b0: -20.2, b1: -14.2, top: 53.4 }], head: { a0: 315.5, a1: 331.4, b0: -46.7, b1: -25, top: 64.6 },
  main: [[312.4, -20.2], [310.5, -28], [310.4, -36], [311.2, -43.6], [315.2, -56.5], [331.8, -56.5], [334.6, -43.5], [336.5, -36], [336.5, -26], [334.5, -20.2]], top: 59.5, pilasters: [306.5, 311, 322.3, 326, 329.1, 332.6, 336.2],
} as const;
export const NO_736: House = {
  osm: 'w21671008', centre: [-655.48472, -324.14959], row: SUSSEX, pieces: [
    { outline: rect(T736.head.a0, T736.head.b0, T736.head.a1, T736.head.b1), top: T736.head.top }, { outline: T736.main, top: T736.top }, ...T736.steps.map(({ a0, a1, b0, b1, top }) => ({ outline: rect(a0, b0, a1, b1), top })),
    { outline: [[303.1, -15.6], [303.1, T736.block.b], [332.6, T736.block.b], [332.6, -15.6]], top: T736.block.top }, { outline: [[303.1, -57.7], [320, -57.7], [320, -45.8], [303.1, -45.8]], top: T736.block.top },
    { outline: [[305.4, -8], [305.4, T736.front], [325.5, T736.front], [325.5, T736.north], [333.8, T736.north], [333.8, T736.corner], [336.9, T736.corner], [336.9, -42], [330, -42], [330, -8]], top: T736.low },
    { outline: [[309.6, -22], [309.6, -15.6], [316, -15.6], [316, -22]], top: T736.low },
  ],
};
export const T750 = {
  wing: [[340.7, -22.3], [343.9, -6.4], [379.4, -13.4], [390.2, -15.4], [399.7, -16.3], [399.7, -28], [371, -28.3]], south: [343.9, -6.4], step: [379.4, -13.4], bend: [390.2, -15.4], corner: [399.7, -16.3], top: 12.6,
  spine: { a0: 371, a1: 397, b0: -34, b1: -27, top: 14.4 }, hall: { a0: 338, a1: 399.7, b0: -59.6, b1: -37, top: 9.9 },
} as const;
export const NO_750: House = {
  osm: 'w8103399', centre: [-674.9122, -369.30292], row: SUSSEX, pieces: [
    { outline: rect(T750.spine.a0, T750.spine.b0, T750.spine.a1, T750.spine.b1), top: T750.spine.top }, { outline: T750.wing, top: T750.top },
    { outline: [[T750.hall.a0, T750.hall.b0], [T750.hall.a1, T750.hall.b0], [T750.hall.a1, -27], [371, -27], [371, T750.hall.b1], [T750.hall.a0, T750.hall.b1]], top: T750.hall.top },
  ],
};
