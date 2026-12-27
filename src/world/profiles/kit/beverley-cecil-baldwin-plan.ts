import type { Slopes } from './baldwin-north-gables.ts';
import { rect, type AB, type House, type Piece } from './baldwin-north-plan.ts';
import { BEVERLEY_E } from './beverley-east-plan.ts';

const box = (a0: number, b0: number, a1: number, b1: number, top: number): Piece => ({ outline: rect(a0, b0, a1, b1), top });
const low = (a0: number, b0: number, a1: number, b1: number): Piece => box(a0, b0, a1, b1, 0.1);

export const C203 = {
  a0: 159.3, split: 165.6, a1: 168.45, wall: -4.4, right: -4.7, back: -17.1, bay: [[160.8, -4.4], [161.5, -3.4], [163.2, -3.4], [163.9, -4.4]] as readonly AB[], eave: 7.2,
  gable: { a: 162.45, half: 3.5, y: 10.6, foot: 7.2 }, slopes: { front: [-4.3, 7.15], ridge: [-8.2, 9.75], back: [-11.2, 8.0] } as Slopes, second: { front: [-11.2, 8.0], ridge: [-14.3, 9.75], back: [-17.4, 7.15] } as Slopes,
  porch: { a0: 165.55, a1: 168.9, b: -2.1, floor: 0.51 },
} as const;
const C = C203;
export const NO_203: House = { osm: 'w122169403', centre: [67.632, 667.296], row: BEVERLEY_E, pieces: [box(C.a0, C.back, C.split, C.wall, 7.1), { outline: C.bay, top: 3.4 }, box(C.split, C.back, C.a1, C.right, 7.0), low(C.porch.a0, C.right, C.a1, 0.45)] };

export const HOODS = { party: 174.68, ends: [4.81, 4.78], wall: -4.5, attic: -7.4, flat: -14.6, back: -19.15, eave: 6.85, top: 10.25, rear: 7.2, porch: { b: -2.9, floor: 1.08, low: 3.48, high: 3.92 }, oriel: [[0.45, -4.5], [1.2, -3.95], [2.3, -3.95], [3.05, -4.5]] as readonly AB[] } as const;
const H = HOODS;
export const place = (party: number, k: 1 | -1) => (d: number): number => party + k * d;
const across = (party: number, k: 1 | -1) => (d0: number, b0: number, d1: number, b1: number, top: number): Piece => { const X = place(party, k); return box(Math.min(X(d0), X(d1)), b0, Math.max(X(d0), X(d1)), b1, top); };
const hooded = (k: 1 | -1): Piece[] => { const P = across(H.party, k), e = H.ends[k > 0 ? 1 : 0]; return [P(0, H.attic, e, H.wall, H.eave - 0.2), P(0, H.flat, e, H.attic, H.top), P(0, H.back, k > 0 ? 4.0 : e, H.flat, H.rear), P(0, H.wall, e, -3.5, 0.1), P(2.98, -3.5, 4.12, -2.4, 0.1)]; };
export const NO_203A: House = { osm: 'w1521090766', centre: [70.375, 675.082], row: BEVERLEY_E, pieces: hooded(-1) };
export const NO_201A: House = { osm: 'w1521090765', centre: [71.546, 679.527], row: BEVERLEY_E, pieces: hooded(1) };

export const FANS = {
  party: 187.45, end: 7.3, wall: -7.75, face: -6.4, back: -17.2, eave: 6.9, slopes: { front: [-7.35, 6.9], ridge: [-13.3, 11.9], back: [-17.4, 8.7] } as Slopes, bay: [[2.45, -7.75], [3.5, -6.4], [5.05, -6.4], [6.1, -7.75]] as readonly AB[],
  gable: { d: 4.28, half: 1.95, y: 11.4, foot: 7.8 }, rear: 7.6, porch: { b: -5.6, half: 2.3, floor: 0.7, y: 3.2, peak: 3.95 },
} as const;
const F = FANS;
const fanned = (k: 1 | -1): Piece[] => { const P = across(F.party, k), X = place(F.party, k), ring = F.bay.map(([d, b]): AB => [X(d), b]); return [{ outline: k > 0 ? ring : ring.reverse(), top: 7.0 }, P(0, -13.3, F.end, F.wall, F.eave), P(0, F.back, F.end, -13.3, 8.5)]; };
const middle = (k: 1 | -1): Piece[] => { const P = across(F.party, k); return [P(0, F.wall, F.porch.half + 0.05, F.porch.b, 0.1), P(0, F.porch.b, 1.35, 0.4, 0.1)]; };
export const NO_201: House = { osm: 'w1521090764', centre: [78.859, 684.553], row: BEVERLEY_E, pieces: [...fanned(-1), across(F.party, -1)(0, -25.9, F.end, F.back, F.rear), ...middle(-1)] };
export const NO_199: House = { osm: 'w132598569', centre: [82.571, 691.488], row: BEVERLEY_E, pieces: [...fanned(1), across(F.party, 1)(0, -24.1, 9.4, F.back - 0.6, F.rear), across(F.party, 1)(0, F.back - 0.6, F.end, F.back, F.rear), across(F.party, 1)(1.1, -29.8, 6.1, -24.1, 3.3), ...middle(1)] };

export const BOWS = {
  party: 207.4, end: 6.5, wall: -6.0, bow: { c: 4.6, half: 1.8, deep: 0.75 }, attic: { foot: -5.85, y0: 7.95, head: -7.0, y1: 10.85 }, flat: -16.1, back: -26.3, eave: 7.85, top: 11.1, rear: 7.6, porch: { b: -4.5, half: 2.5, floor: 0.51, low: 3.0, high: 3.8 },
} as const;
const B = BOWS;
export const bowed = (out = 0, n = 6): AB[] => { const { c, half: h, deep } = B.bow, r = (h * h + deep * deep) / (2 * deep), t0 = Math.asin(h / r); return Array.from({ length: n + 1 }, (_, i): AB => { const t = -t0 + (2 * t0 * i) / n; return [c + (r + out) * Math.sin(t), B.wall + deep - r + (r + out) * Math.cos(t)]; }); };
const bows = (k: 1 | -1): Piece[] => { const P = across(B.party, k), X = place(B.party, k), ring = bowed().map(([d, b]): AB => [X(d), +b.toFixed(3)]); return [{ outline: k > 0 ? ring : ring.reverse(), top: B.eave }, P(0, B.attic.head, B.end, B.wall, B.eave), P(0, B.flat, B.end, B.attic.head, B.top - 0.05), P(0, B.back, B.end, B.flat, B.rear), P(0, B.wall, B.porch.half, B.porch.b, 0.1), P(0, B.porch.b, 1.25, 0.1, 0.1)]; };
export const NO_197: House = { osm: 'w122169408', centre: [84.167, 704.2], row: BEVERLEY_E, pieces: bows(-1) };
export const NO_195: House = { osm: 'w1521090755', centre: [86.033, 710.4], row: BEVERLEY_E, pieces: bows(1) };

export const C193 = {
  a0: 216.1, a1: 226.6, wall: -6.2, mid: -13.2, back: -20.0, end: -24.2, eave: 7.7, top: 11.4, crest: { a1: 225.0, b0: -10.4, b1: -15.6 }, gable: { a: 223.6, half: 2.3, y: 11.7, foot: 8.1 }, balcony: { a0: 221.55, a1: 226.5, b: -5.0, y: 7.75 },
  oriel: [[222.15, -6.2], [223.05, -5.45], [224.35, -5.45], [225.25, -6.2]] as readonly AB[], porch: { a0: 219.45, a1: 223.45, b: -3.45, floor: 0.85 }, north: { a: 214.85, b0: -20.0, b1: -13.2, y: 7.6 }, south: { a: 229.3, b0: -19.6, b1: -13.9, y: 7.3 }, rear: 7.7,
} as const;
const D = C193;
export const NO_193: House = {
  osm: 'w132598571', centre: [88.145, 721.384], row: BEVERLEY_E,
  pieces: [box(D.a0, D.back, D.a1, D.wall, 7.5), box(D.north.a, D.north.b0, D.a0, D.north.b1, 7.5), box(D.a1, D.south.b0, D.south.a, D.south.b1, D.south.y), box(D.north.a, D.end, 227.2, D.back, D.rear), low(D.porch.a0, D.wall, D.porch.a1, D.porch.b), low(220.6, D.porch.b, 222.3, 0.0), low(D.a1, D.south.b1, D.south.a, -11.6)],
};

export const C191 = { a0: 231.2, a1: 238.6, wall: -5.6, attic: -8.4, flat: -16.4, back: -24.4, end: -26.6, eave: 7.5, top: 10.65, rear: 7.7, terrace: 4.4, porch: { a0: 235.1, a1: 238.35, b: -3.85, floor: 1.2, y: 4.0 } } as const;
const E = C191;
export const NO_191: House = { osm: 'w132598574', centre: [92.55, 733.75], row: BEVERLEY_E, pieces: [box(E.a0, E.attic, E.a1, E.wall, E.eave - 0.15), box(E.a0, E.flat, E.a1, E.attic, E.top), box(E.a0, E.back, E.a1, E.flat, E.rear), box(E.a0, E.end, E.a1, E.back, E.terrace), low(E.porch.a0, E.wall, E.porch.a1, E.porch.b), low(235.2, E.porch.b, 237.7, -0.15)] };

export const C189 = {
  a0: 242.4, a1: 252.8, wall: -5.4, face: -5.15, back: -21.7, end: -25.0, eave: 8.4, ridge: { a: 247.6, y: 13.3, b0: -7.9, b1: -19.4 }, cross: { b: -15.8, y: 12.6, half: 4.3 }, bay: { a0: 242.75, a1: 246.65 }, gable: { a: 244.7, half: 2.3, y: 11.7, foot: 8.65 },
  oriel: [[243.55, -5.15], [244.1, -4.45], [245.3, -4.45], [245.85, -5.15]] as readonly AB[], north: { a: 240.95, b0: -13.0, b1: -8.0 }, south: { a: 255.4, b0: -13.0, b1: -7.6 }, floor: 1.36, upper: 4.75, rear: 7.6,
} as const;
const G = C189;
export const NO_189: House = {
  osm: 'w804457441', centre: [94.949, 746.724], row: BEVERLEY_E,
  pieces: [box(G.bay.a0, -7, G.bay.a1, G.face, G.eave - 0.1), box(G.a0, G.back, G.a1, G.wall, G.eave - 0.1), box(G.a0, G.end, 246.7, G.back, G.rear), box(G.a1, G.back, G.south.a, G.south.b0, G.eave - 0.1), low(G.north.a, G.north.b0, G.a0, -5.6), low(G.a1, G.south.b0, G.south.a, -5.0), low(252.2, -5.0, 253.6, -0.3)],
};

export interface LongPair { party: number; end: number; wall: number; eave: number; back: number; notch?: { d: number; b: number }; porch: { b: number; edge: number; floor: number; low: number; high: number } }
export const ORIEL: readonly AB[] = [[0.55, 0], [1.2, 0.95], [2.45, 0.95], [3.2, 0]];
export const LONG_187: LongPair = { party: 262.3, end: 5.72, wall: -4.8, eave: 7.2, back: -21.1, notch: { d: 4.55, b: -15.65 }, porch: { b: -2.1, edge: -1.65, floor: 1.05, low: 3.95, high: 3.95 } };
export const LONG_183: LongPair = { party: 274.65, end: 5.8, wall: -4.9, eave: 7.2, back: -21.3, notch: { d: 4.55, b: -15.5 }, porch: { b: -1.9, edge: -1.45, floor: 1.19, low: 3.8, high: 4.2 } };
export const LONG = { ridge: { b: -9.7, y: 11.4 }, fall: { b: -14.0, y: 9.75 }, rear: 9.7, lean: 4.5 } as const;
const long = (L: LongPair, k: 1 | -1, whole: boolean, pads: readonly Piece[]): Piece[] => {
  const P = across(L.party, k), n = L.notch!;
  return [P(0, LONG.ridge.b, L.end, L.wall, L.eave - 0.1), P(0, LONG.fall.b, L.end, LONG.ridge.b, 9.6), ...(whole ? [P(0, L.back, LONG.lean, LONG.fall.b, LONG.rear), P(LONG.lean, L.back, L.end, LONG.fall.b, 8.1)] : [P(0, n.b, L.end, LONG.fall.b, LONG.rear), P(0, L.back, n.d, n.b, LONG.rear)]), ...pads];
};
export const NO_187: House = { osm: 'w804457434', centre: [95.798, 758.567], row: BEVERLEY_E, pieces: long(LONG_187, -1, false, [low(256.6, -4.8, 258.0, -3.7), low(258.0, -4.8, 261.3, -2.9)]) };
export const NO_185: House = { osm: 'w1521090754', centre: [97.227, 763.756], row: BEVERLEY_E, pieces: long(LONG_187, 1, false, [low(262.35, -4.8, 264.4, -4.1), low(265.4, -4.8, 267.0, -3.45), low(265.4, -3.45, 266.4, -2.9)]) };
export const NO_183: House = { osm: 'w804457439', centre: [99.241, 770.395], row: BEVERLEY_E, pieces: long(LONG_183, -1, false, [low(270.75, -4.9, 271.6, -2.85), low(271.6, -4.9, 274.5, -4.25)]) };
export const NO_181: House = { osm: 'w1513656729', centre: [101.255, 775.74], row: BEVERLEY_E, pieces: long(LONG_183, 1, true, [low(274.7, -4.9, 276.4, -4.25), low(278.5, -4.9, 280.6, -2.6)]) };
