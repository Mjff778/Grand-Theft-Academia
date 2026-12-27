import type { Slopes } from './baldwin-north-gables.ts';
import { rect, type AB, type House, type Piece, type Row } from './baldwin-north-plan.ts';
import type { Garage } from './cecil-south-plan.ts';

export const BEVERLEY_E: Row = { deg: 286.1, origin: [12.1, 512.5] };
const box = (a0: number, b0: number, a1: number, b1: number, top: number): Piece => ({ outline: rect(a0, b0, a1, b1), top });
const low = (a0: number, b0: number, a1: number, b1: number): Piece => box(a0, b0, a1, b1, 0.1);

export const H243 = {
  a0: 0, a1: 5.1, wall: 0, eave: 9.05, ridge: { b: -3.5, y: 11.4 }, gable: { a: 3.25, half: 2.0, y: 11.4, foot: 7.3, tip: 1.25 }, pier: { a0: 2.4, a1: 4.0, b: 0.6 }, back: -8.6, flat: { b: -12.2, y: 9.05 },
  deck: { b: -17.4, y: 8.1 }, wing: { b: -21.7, y: 6.2 }, block: { b: -26.6, eave: 6.75, ridge: 7.95 }, porch: { a0: -0.2, a1: 1.72, b: 1.3, floor: 1.15, y: 3.8 }, steps: { a0: 0.18, a1: 1.45, n: 5, tread: 0.27 },
} as const;
export const BAY_243: readonly AB[] = [[1.75, 0], [2.4, 0.6], [4.0, 0.6], [4.9, 0]];
export const NO_243: House = {
  osm: 'w198548521', centre: [24.98882, 511.82731], row: BEVERLEY_E, pieces: [
    { outline: [...BAY_243, [4.9, -0.8], [1.75, -0.8]], top: 7.15 }, box(4.0, -8.6, 5.1, 0, 7.3), box(0, -8.6, 4.0, 0, 8.95), box(0, -12.2, 5.1, -8.6, 9.0), box(0.1, -17.4, 5.0, -12.2, 8.1), box(0.3, -21.7, 5.0, -17.4, 6.2), box(0, -26.6, 5.1, -21.7, 6.65),
    low(0, 0, 1.72, 2.4), low(1.72, 0, 5.1, 2.3), low(5.2, -15.5, 6.95, 2.4),
  ],
};

export const BLOCK = {
  party: 13.6, a0: 7.15, a1: 20.05, wall: -2.4, back: -16.7, top: 10.3, slopes: { front: [-2.42, 7.9], back: [-4.5, 10.35], ridge: [-4.0, 11.0] } as Slopes, gables: [9.2, 12.2, 15.1, 18.2], gable: { half: 1.62, y: 10.1, foot: 6.95 },
  porch: { a0: 10.9, a1: 16.2, b: -4.0, floor: 1.1, clear: 3.62, edge: -1.9 }, steps: { a0: 11.6, a1: 14.75, n: 6, tread: 0.3 }, tower: { a0: 11.0, a1: 16.3, b: -20.7, top: 9.0 }, balcony: { b: -19.6, floors: [1.2, 3.8, 6.35] },
} as const;
const B = BLOCK, T = BLOCK.tower;
export const NO_241: House = {
  osm: 'w198548278', centre: [25.17092, 519.38054], row: BEVERLEY_E, pieces: [
    box(B.porch.a0, B.porch.b, B.party, B.wall, 6.85), box(B.a0, B.porch.b, B.porch.a0, B.wall, 6.85), box(B.a0, B.back, B.party, B.porch.b, B.top), box(T.a0, T.b, B.party, B.back, T.top), low(11.35, B.wall, B.party, 2.0), low(B.a0, B.wall, 11.35, 0.75), low(7.6, 0.75, 11.35, 2.2), low(7.4, -20.0, T.a0, B.back),
  ],
  open: { at: [12.2, -3.2], clear: B.porch.clear, outline: rect(B.porch.a0, B.porch.b, B.party + 0.3, B.wall + 0.3) },
};
export const NO_239: House = {
  osm: 'w431777921', centre: [26.88036, 525.53649], row: BEVERLEY_E, pieces: [
    box(B.party, B.porch.b, B.porch.a1, B.wall, 6.85), box(B.porch.a1, B.porch.b, B.a1, B.wall, 6.85), box(B.party, B.back, B.a1, B.porch.b, B.top), box(B.party, T.b, T.a1, B.back, T.top), low(B.party, B.wall, 15.3, 2.0), low(15.3, B.wall, B.a1, 0.75), low(15.3, 0.75, B.a1, 2.2), low(T.a1, -20.0, 19.8, B.back),
  ],
  open: { at: [15, -3.2], clear: B.porch.clear, outline: rect(B.party - 0.3, B.porch.b, B.porch.a1, B.wall + 0.3) },
};

export interface Half {
  k: 1 | -1; party: number; end: number; step: number; wall: number; inner: number; back: number; rear: number; gable: { a: number; half: number; y: number; foot: number }; slopes: Slopes;
  porch: { end: number; b: number; edge: number; floor: number; beam: number; y: number; high: number; cols: readonly number[]; base: number };
}
const ROOF_A: Slopes = { front: [-1.9, 7.8], back: [-12.7, 8.1], ridge: [-7, 12.3] }, ROOF_B: Slopes = { front: [-2.5, 8.1], back: [-13.1, 8.2], ridge: [-7.7, 12.0] };
const PORCH_A = { b: 0.35, edge: 0.75, floor: 0.7, beam: 3.55, y: 4.0, high: 4.4, base: 1.7 } as const, PORCH_B = { b: -0.6, edge: -0.05, floor: 0.68, beam: 3.55, y: 4.12, high: 4.5, base: 1.45 } as const;
export const H237: Half = { k: -1, party: 28.45, end: 23.0, step: 26.25, wall: -2.2, inner: -2.9, back: -12.5, rear: 8.0, gable: { a: 24.65, half: 1.82, y: 12.45, foot: 8.5 }, slopes: ROOF_A, porch: { ...PORCH_A, end: 22.4, cols: [23.17, 26.65] } };
export const H235: Half = { k: 1, party: 28.45, end: 34.4, step: 31.1, wall: -2.2, inner: -2.9, back: -12.5, rear: 8.0, gable: { a: 32.7, half: 1.72, y: 12.47, foot: 8.55 }, slopes: ROOF_A, porch: { ...PORCH_A, end: 35.0, cols: [30.5, 34.2] } };
export const H233: Half = { k: -1, party: 44.5, end: 38.2, step: 42.0, wall: -3.1, inner: -3.5, back: -12.9, rear: 8.1, gable: { a: 40.08, half: 1.98, y: 12.05, foot: 8.5 }, slopes: ROOF_B, porch: { ...PORCH_B, end: 37.5, cols: [38.3, 42.8] } };
export const H231: Half = { k: 1, party: 44.5, end: 51.1, step: 47.05, wall: -3.1, inner: -3.5, back: -12.9, rear: 8.1, gable: { a: 48.9, half: 2.02, y: 12.2, foot: 8.5 }, slopes: ROOF_B, porch: { ...PORCH_B, end: 51.45, cols: [44.68, 46.75, 50.8] } };
const main = (h: Half): Piece[] => {
  const across = (p: number, q: number, b0: number, b1: number, top: number): Piece => box(Math.min(p, q), b0, Math.max(p, q), b1, top), mid = h.slopes.ridge[0];
  return [across(h.end, h.step, -4, h.wall, h.gable.foot - 0.08), across(h.end, h.party, mid, h.inner, h.slopes.front[1] - 0.2), across(h.end, h.party, h.back, mid, h.rear)];
};
export const REAR = {
  237: { a0: 23.4, a1: 28.3, b: -19.4, y: 7.3, room: { a0: 23.6, a1: 27.0, b: -21.6, y: 2.9 } }, 235: { a0: 29.3, a1: 34.2, c: 31.75, b: -15.6, tip: -17.6, eave: 8.1, ridge: 11.9 },
  233: { a0: 39.4, a1: 44.5, b: -21.4, y: 7.6 }, 231: { a0: 45.1, a1: 49.7, b: -22.0, y: 7.4, end: -24.1, low: 3.2 },
} as const;
export const HIP_235: readonly AB[] = [[29.3, -12.5], [29.3, -15.6], [30.4, -17.5], [33.1, -17.5], [34.2, -15.6], [34.2, -12.5]];
const R = REAR;
export const NO_237: House = { osm: 'w1521090767', centre: [28.1, 533.95], row: BEVERLEY_E, pieces: [...main(H237), box(R[237].a0, R[237].b, R[237].a1, H237.back, R[237].y), box(R[237].room.a0, R[237].room.b, R[237].room.a1, R[237].b, R[237].room.y), low(26.85, -2.9, 28.45, 2.1), low(22.3, -2.2, 26.85, 2.1)] };
export const NO_235: House = { osm: 'w371379664', centre: [30.00869, 540.18555], row: BEVERLEY_E, pieces: [...main(H235), { outline: HIP_235, top: R[235].eave }, low(28.45, -2.9, 30.6, 2.1), low(30.6, -2.2, 32.1, 2.0)] };
export const NO_233: House = { osm: 'w371379665', centre: [35.57127, 549.11808], row: BEVERLEY_E, pieces: [...main(H233), box(R[233].a0, R[233].b, R[233].a1, H233.back, R[233].y), low(42.75, -3.5, 44.5, 1.9), low(40.4, -3.1, 42.75, 1.9)] };
export const BAY_231: readonly AB[] = [[47.4, -3.1], [48.3, -2.3], [49.65, -2.3], [50.6, -3.1]];
export const NO_231: House = {
  osm: 'w371379666', centre: [36.41098, 555.43409], row: BEVERLEY_E,
  pieces: [{ outline: [...BAY_231, [50.6, -3.8], [47.4, -3.8]], top: 3.75 }, ...main(H231), box(R[231].a0, R[231].b, R[231].a1, H231.back, R[231].y), box(R[231].a0, R[231].end, R[231].a1, R[231].b, R[231].low), low(44.5, -3.5, 46.85, 1.9), low(46.85, -3.1, 51.7, 1.9)],
};

export const G237: Garage = { osm: 'w1521090762', centre: [49.95781, 528.57062], row: BEVERLEY_E, a0: 22.75, a1: 29.25, b0: -35.3, b1: -28.35, top: 2.7 };
export const G235: Garage = { osm: 'w1521090763', centre: [51.92933, 535.55793], row: BEVERLEY_E, a0: 29.35, a1: 37.0, b0: -35.35, b1: -28.3, top: 2.75 };
