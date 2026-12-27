import { rect, type AB, type House, type Piece, type Row } from './baldwin-north-plan.ts';

export const WEST: Row = { deg: 195.61, origin: [-157, 731] }, EAST: Row = { deg: 195.04, origin: [-157, 731] };
const low = (a0: number, b0: number, a1: number, b1: number): Piece => ({ outline: rect(a0, b0, a1, b1), top: 0.1 });

export interface Pair {
  party: number; k: 1 | -1; end: number;
  wall: number; face: number; over: number; back: number;
  bay: { in: number; f0: number; f1: number; out: number };
  gable: { d: number; half: number; y: number; foot: number };
  ridge: { b: number; y: number }; eave: number;
  wing: { d0: number; d1: number; b: number; eave: number; ridge: number };
  shed: { d0: number; d1: number; b: number; top: number };
  floor: number;
}
const pair = (party: number, k: 1 | -1, shed: Pair['shed']): Pair => ({
  party, k, end: 6.0, wall: -1.1, face: 0.35, over: 0.72, back: -12.1, bay: { in: 1.75, f0: 2.65, f1: 4.72, out: 6.0 }, gable: { d: 3.65, half: 2.62, y: 12.1, foot: 8.33 }, ridge: { b: -6.2, y: 12.1 }, eave: 8.3,
  wing: { d0: 0, d1: 5.45, b: -17.6, eave: 7.3, ridge: 10.95 }, shed, floor: 0.95,
});
export const H53 = pair(9.77, -1, { d0: 1.05, d1: 5.25, b: -20.4, top: 3.3 }), H55 = pair(9.77, 1, { d0: 1.35, d1: 3.2, b: -19.1, top: 3.3 });
export const H57 = pair(22.45, -1, { d0: 1.2, d1: 3.85, b: -19.4, top: 3.3 }), H59 = pair(22.45, 1, { d0: 1.45, d1: 3.45, b: -19.5, top: 3.3 });
export const H61: Pair = {
  party: 35.4, k: -1, end: 6.1, wall: -1.1, face: 0.4, over: 0.75, back: -12.1, bay: { in: 1.9, f0: 2.78, f1: 4.94, out: 6.1 }, gable: { d: 3.86, half: 2.6, y: 12.1, foot: 8.36 }, ridge: { b: -5.6, y: 12.1 }, eave: 8.3,
  wing: { d0: 0.3, d1: 5.6, b: -17.7, eave: 7.6, ridge: 10.6 }, shed: { d0: 0.4, d1: 5.4, b: -21.1, top: 3.5 }, floor: 1.1,
};
export const along = ({ party, k }: Pair, d: number): number => party + k * d;
const box = (h: Pair, d0: number, b0: number, d1: number, b1: number): AB[] => { const p = along(h, d0), q = along(h, d1); return rect(Math.min(p, q), b0, Math.max(p, q), b1); };
export const bayLine = (h: Pair): AB[] => { const { in: i, f0, f1, out } = h.bay; return [[i, h.wall], [f0, h.face], [f1, h.face], [out, h.wall]]; };
const half = (h: Pair, yard: readonly Piece[]): Piece[] => {
  const w = h.wing, s = h.shed, bay = bayLine(h).map(([d, b]): AB => [along(h, d), b]), inner: AB[] = [[along(h, h.bay.out), h.wall - 1], [along(h, h.bay.in), h.wall - 1]];
  return [{ outline: [...bay, ...inner], top: 8.25 }, { outline: box(h, 0, h.back, h.end, h.wall), top: 8.2 }, { outline: box(h, w.d0, w.b, w.d1, h.back + 0.3), top: w.eave - 0.05 }, { outline: box(h, s.d0, s.b, s.d1, w.b + 0.3), top: s.top }, ...yard];
};
export const NO_53: House = { osm: 'w1351271793', centre: [-160.99616, 741.79832], row: EAST, pieces: half(H53, [low(7.4, 2.5, 8.75, 7.5), low(3.6, 4.6, 4.6, 5.6)]) };
export const NO_55: House = { osm: 'w1351271792', centre: [-167.14234, 742.68584], row: EAST, pieces: half(H55, [low(10.55, 2.5, 12.1, 7.5), low(14.6, 4.6, 15.6, 5.6)]) };
export const NO_57: House = { osm: 'w1351271790', centre: [-173.6963, 744.67234], row: EAST, pieces: half(H57, [low(20.1, 2.5, 21.7, 4.2), low(16.9, 4.4, 17.9, 5.4)]) };
export const NO_59: House = { osm: 'w1351271791', centre: [-179.56567, 746.20232], row: EAST, pieces: half(H59, [low(23.2, 2.5, 24.8, 4.2), low(26.1, 4.0, 27.1, 4.9)]) };
export const NO_61: House = { osm: 'w1351271789', centre: [-186.19076, 748.03342], row: WEST, pieces: half(H61, [low(33.3, 4.3, 35.1, 7.5), low(30.0, 3.7, 32.0, 4.6)]) };

export const TERRACE = { wall: 1.45, back: -7.65, ridge: -3 } as const;
const main = (a0: number, a1: number, top: number): Piece => ({ outline: rect(a0, TERRACE.back, a1, TERRACE.wall), top });
export const H63 = {
  a0: 35.5, a1: 41.45, eave: 6.8, ridge: 9.8, gable: { a: 37.45, half: 2.05, y: 9.5, foot: 6.5 }, step: 39.55, front: 2.25, bay: [[35.65, 2.25], [36.6, 3.1], [38.15, 3.1], [39.0, 2.25]] as readonly AB[], room: { a0: 37.75, a1: 40.8, b: 4.0, top: 3.4 },
  wing: { a0: 36.8, a1: 40.7, b: -14.0, top: 5.9 }, shed: { a0: 35.4, a1: 39.9, b0: -27.2, b1: -20.5, top: 2.4, ridge: 3.2 },
} as const;
export const NO_63: House = {
  osm: 'w1351271788', centre: [-192.88449, 747.00468], row: WEST,
  pieces: [
    { outline: rect(H63.a0, 0, H63.step, H63.front), top: 6.45 }, main(H63.a0, H63.a1, 6.6), { outline: rect(H63.room.a0, 1.2, H63.room.a1, H63.room.b), top: H63.room.top }, { outline: [...H63.bay, [39.0, 1.2], [35.65, 1.2]], top: 3.7 },
    { outline: rect(H63.wing.a0, H63.wing.b, H63.wing.a1, TERRACE.back + 0.3), top: H63.wing.top }, { outline: rect(37.4, -16.0, 40.7, H63.wing.b + 0.3), top: 2.9 }, { outline: rect(H63.shed.a0, H63.shed.b0, H63.shed.a1, H63.shed.b1), top: H63.shed.top }, low(39.1, 4.9, 40.2, 7.5), low(36.6, 5.0, 37.4, 5.8),
  ],
};
export const H65 = { a0: 41.45, a1: 45.4, eave: 6.75, ridge: 9.8, porch: { b: 3.2, floor: 0.45 }, wing: { a0: 42.15, a1: 45.4, b: -14.05, top: 5.9 }, shed: { a0: 40.0, a1: 45.2, b0: -27.3, b1: -22.0, top: 2.35, ridge: 2.8 } } as const;
export const NO_65: House = {
  osm: 'w1351271787', centre: [-197.8237, 747.95961], row: WEST,
  pieces: [main(H65.a0, H65.a1, 6.55), { outline: rect(H65.wing.a0, H65.wing.b, H65.wing.a1, TERRACE.back + 0.3), top: H65.wing.top }, { outline: rect(43.6, -16.6, 45.35, H65.wing.b + 0.3), top: 2.9 }, { outline: rect(H65.shed.a0, H65.shed.b0, H65.shed.a1, H65.shed.b1), top: H65.shed.top }, low(44.4, 4.2, 45.5, 7.5)],
};
export const TWO = { party: 50.7, eave: 7.4, ridge: 10.5, gable: { a: 50.6, half: 2.62, y: 10.96, foot: 7.35, clip: 8.95, b: 2.0 }, face: 2.85 } as const;
export const BAY_67: readonly AB[] = [[47.7, 1.45], [48.55, 2.85], [49.85, 2.85], [50.7, 1.45]], BAY_69: readonly AB[] = [[50.7, 1.45], [51.55, 2.85], [52.9, 2.85], [53.75, 1.45]];
export const H67 = { a0: 45.4, a1: 50.7, porch: { b: 3.2, floor: 0.35 }, wing: { a0: 45.4, a1: 49.5, b: -14.0, top: 6.5 }, shed: { a0: 46.8, a1: 50.25, b0: -27.0, b1: -21.0, top: 2.7 } } as const;
export const NO_67: House = {
  osm: 'w1351271786', centre: [-201.6556, 749.86464], row: WEST,
  pieces: [{ outline: [...BAY_67, [50.7, 0.4], [47.7, 0.4]], top: 7.3 }, main(H67.a0, H67.a1, 7.2), { outline: rect(H67.wing.a0, H67.wing.b, H67.wing.a1, TERRACE.back + 0.3), top: H67.wing.top }, { outline: rect(45.4, -17.8, 49.45, H67.wing.b + 0.3), top: 2.9 }, { outline: rect(H67.shed.a0, H67.shed.b0, H67.shed.a1, H67.shed.b1), top: H67.shed.top }, low(46.0, 4.2, 47.1, 7.5), low(48.9, 4.7, 49.7, 5.5)],
};
export const H69 = { a0: 50.7, a1: 55.7, porch: { a0: 52.73, a1: 55.55, b: 2.6, floor: 0.8 }, wing: { a0: 51.8, a1: 55.7, b: -10.4, top: 6.3, b2: -14.2, low: 5.1 }, shed: { a0: 50.35, a1: 55.5, b0: -27.0, b1: -21.0, top: 2.7 } } as const;
export const NO_69: House = {
  osm: 'w1351271785', centre: [-207.017, 751.45948], row: WEST,
  pieces: [{ outline: [...BAY_69, [53.75, 0.4], [50.7, 0.4]], top: 7.3 }, main(H69.a0, H69.a1, 7.0), { outline: rect(H69.wing.a0, H69.wing.b, H69.wing.a1, TERRACE.back + 0.3), top: H69.wing.top }, { outline: rect(H69.wing.a0, H69.wing.b2, H69.wing.a1, H69.wing.b + 0.3), top: H69.wing.low }, { outline: rect(51.85, -16.25, 55.65, H69.wing.b2 + 0.3), top: 2.8 }, { outline: rect(H69.shed.a0, H69.shed.b0, H69.shed.a1, H69.shed.b1), top: H69.shed.top }, low(54.0, 3.6, 55.2, 4.4)],
};
export const BLUE = { eave: 6.6, ridge: 9.35 } as const;
export const H71 = { a0: 55.7, a1: 60.45, porch: { b: 3.0, floor: 0.4 }, wing: { a0: 55.75, a1: 59.1, b: -12.4, top: 6.0 } } as const;
export const NO_71: House = { osm: 'w804457346', centre: [-211.53016, 752.15045], row: WEST, pieces: [main(H71.a0, H71.a1, 6.4), { outline: rect(H71.wing.a0, H71.wing.b, H71.wing.a1, TERRACE.back + 0.3), top: H71.wing.top }, { outline: rect(55.75, -16.25, 59.05, H71.wing.b + 0.3), top: 2.8 }, low(55.8, 3.8, 56.9, 4.4)] };
export const H73 = {
  a0: 60.45, a1: 66.3, gable: { a: 63.7, half: 2.2, y: 9.35, foot: 6.55 }, step: 61.6, front: 1.95, bay: [[62.0, 1.95], [62.73, 2.75], [64.03, 2.75], [64.8, 1.95]] as readonly AB[], porch: { b: 3.6, floor: 0.55 },
  wing: { a0: 60.45, a1: 64.4, b: -13.7, top: 6.1 }, deck: { b: -16.2, top: 3.1 }, shed: { a0: 60.5, a1: 66.0, b0: -27.3, b1: -18.6, top: 2.6 },
} as const;
export const NO_73: House = {
  osm: 'w1351271784', centre: [-216.55442, 753.50139], row: WEST,
  pieces: [
    { outline: rect(H73.step, 0, H73.a1, H73.front), top: 6.45 }, main(H73.a0, H73.a1, 6.4), { outline: [...H73.bay, [64.8, 1.0], [62.0, 1.0]], top: 3.5 },
    { outline: rect(H73.wing.a0, H73.wing.b, H73.wing.a1, TERRACE.back + 0.3), top: H73.wing.top }, { outline: rect(H73.wing.a0, H73.deck.b, H73.wing.a1, H73.wing.b + 0.3), top: H73.deck.top }, { outline: rect(H73.shed.a0, H73.shed.b0, H73.shed.a1, H73.shed.b1), top: H73.shed.top },
  ],
};

export interface Garage { osm: string; centre: House['centre']; row: Row; a0: number; a1: number; b0: number; b1: number; top: number;  tie?: readonly [a0: number, b0: number, a1: number, b1: number] }
export const G53: Garage = { osm: 'w1346514958', centre: [-155.70842, 759.6489], row: EAST, a0: 3.1, a1: 9.3, b0: -31.5, b1: -24.5, top: 2.9 };
export const G55: Garage = { osm: 'w1346514957', centre: [-161.85925, 761.39929], row: EAST, a0: 9.45, a1: 15.75, b0: -31.85, b1: -24.3, top: 2.6 };
export const G57: Garage = { osm: 'w1346514956', centre: [-168.40893, 763.18294], row: EAST, a0: 16.25, a1: 22.45, b0: -31.8, b1: -24.5, top: 3.1 };
export const G61: Garage = { osm: 'w1346514955', centre: [-181.07989, 766.38926], row: WEST, a0: 30.4, a1: 35.0, b0: -31.0, b1: -24.2, top: 2.5, tie: [25.7, -30.5, 26.7, -29.7] };
export const SHED: Garage = { osm: 'w804457337', centre: [-224.09075, 776.7921], row: WEST, a0: 72.3, a1: 81.6, b0: -28.45, b1: -23.6, top: 2.85 };
export const lone = ({ osm, centre, row, a0, a1, b0, b1, top, tie }: Garage): House => ({ osm, centre, row, pieces: [{ outline: rect(a0, b0, a1, b1), top }, ...(tie ? [low(...tie)] : [])] });
