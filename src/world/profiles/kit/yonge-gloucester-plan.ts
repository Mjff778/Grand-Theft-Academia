import { rect, type AB, type House, type Piece, type Row } from './baldwin-north-plan.ts';

export const YONGE: Row = { deg: 16.4, origin: [837.8, -461] };
const box = (a0: number, b0: number, a1: number, b1: number, top: number): Piece => ({ outline: rect(a0, b0, a1, b1), top });
type Span = readonly [a0: number, b0: number, a1: number, b1: number, top: number];
const of = (s: Span): Piece => box(...s);

export const N601 = {
  front: 1.35, shop: 1.05, b0: 11.25, b1: 43.4, end: 16.2, roof: 18.9, bays: [11.25, 15.38, 19.83, 24.37, 28.87, 33.59, 37.95, 43.4], frieze: 16.55,
  south: { a1: 6.7, b0: 38.0, top: 21.6 }, north: { a1: 5.6, b1: 15.4, top: 20.6 },
} as const;
const M = N601;
export const NO_601: House = {
  osm: 'w147496397', centre: [853.7171, -437.36875], row: YONGE,
  pieces: [box(M.front, M.south.b0, M.south.a1, M.b1, M.south.top), box(M.front, M.b0, M.north.a1, M.north.b1, M.north.top), box(M.front, M.b0, M.end, M.b1, M.roof)],
};

export const N615 = { front: 0.95, b0: 0.2, b1: 11.2, end: 28.1, notch: { a0: 9.6, a1: 17, b: 8.6 }, roof: 20.2, head: 20.9 } as const;
const Q = N615;
export const NO_615: House = {
  osm: 'w147496461', centre: [852.72131, -459.65384], row: YONGE,
  pieces: [box(Q.front, Q.b0, Q.notch.a0, Q.b1, Q.roof), box(Q.notch.a1, Q.b0, Q.end, Q.b1, Q.roof), box(Q.notch.a0, Q.b0, Q.notch.a1, Q.notch.b, Q.roof)],
};

export const N617 = {
  low: { front: 0.85, b0: -24.7, b1: 0.15, top: 7.6 }, high: { front: 0.75, b0: -51.15, b1: -24.7, end: 27, top: 12.5 }, corner: { a1: 6.1, b1: -46.7, top: 13.4 }, pier: -37.35,
  door: { a1: 29.8, b0: -50.9, top: 5.3 }, rear: { a0: 29.8, a1: 45.5, b0: -51.2, top: 8.7 }, plant: { a0: 25.6, a1: 29.6, b0: -30, b1: -24.8, top: 14.2 },
} as const;
const { low, high, corner, door, rear, plant } = N617;
export const NO_617: House = {
  osm: 'w147496462', centre: [852.41143, -492.94747], row: YONGE,
  pieces: [
    box(plant.a0, plant.b0, plant.a1, plant.b1, plant.top), box(high.front, high.b0, corner.a1, corner.b1, corner.top), box(high.front, high.b0, high.end, high.b1, high.top), box(rear.a0, rear.b0, rear.a1, low.b1, rear.top),
    box(high.end, door.b0, door.a1, low.b0, door.top), box(low.front, low.b0, rear.a0, low.b1, low.top),
  ],
};

export const N8G = {
  old: [28.2, 0.2, 45.5, 10.8, 20.2] as Span, head: [31.5, 1.6, 40.5, 7.6, 23.2] as Span, crown: [19.5, 17.5, 37, 31, 112.6] as Span, main: [17.2, 14.3, 31.9, 40.6, 108.2] as Span, east: [31.9, 14.3, 45, 33, 103.4] as Span,
  front: [21.2, 38, 31.9, 43.6, 14.5] as Span, lane: [17.2, 10.9, 45.5, 33.8, 13.5] as Span, link: [16.25, 38, 21.2, 41.2, 14.2] as Span, stair: [17.5, 41, 19.9, 43.1, 19.2] as Span, pair: [32.4, 33.7, 45.4, 41, 6.6] as Span,
  gables: [36.45, 41.6], ridge: { b: 37.3, y: 9.2 }, peak: 9.5, bay: { half: 1.75, flat: 0.95, deep: 0.85, top: 3.2 }, floor: 2.95,
} as const;
const T = N8G;
export const BAYS_8G: readonly (readonly [AB, AB, AB, AB])[] = T.gables.map((a) => [[a - T.bay.half, T.pair[3]], [a - T.bay.flat, T.pair[3] + T.bay.deep], [a + T.bay.flat, T.pair[3] + T.bay.deep], [a + T.bay.half, T.pair[3]]]);
export const NO_8G: House = {
  osm: 'w993266578', centre: [875.00283, -466.2948], row: YONGE,
  pieces: [of(T.crown), of(T.main), of(T.east), of(T.head), of(T.old), of(T.stair), of(T.link), of(T.front), of(T.lane), ...BAYS_8G.map((q): Piece => ({ outline: [...q, [q[3][0], T.pair[3] - 1], [q[0][0], T.pair[3] - 1]], top: T.bay.top })), of(T.pair)],
};
