import { rect, type AB, type House, type Piece, type Row } from './baldwin-north-plan.ts';

const ORIGIN = [-211, 733] as const;
export const CECIL: Row = { deg: 15.6, origin: ORIGIN }, WEST: Row = { deg: 106.1, origin: ORIGIN }, EAST: Row = { deg: 286.1, origin: ORIGIN };
const box = (a0: number, b0: number, a1: number, b1: number, top: number): Piece => ({ outline: rect(a0, b0, a1, b1), top });
const low = (a0: number, b0: number, a1: number, b1: number): Piece => box(a0, b0, a1, b1, 0.1);

export const C58 = {
  tower: { a0: -29.05, a1: -24.45, b0: -16.2, b1: -11.6, top: 10.2 }, main: { a0: -25.7, a1: -5.05, b0: -31.9, b1: -12.3, top: 7.95 }, bay: { a0: -17.0, a1: -8.2, b: -11.6, top: 9.2 }, end: { b: -11.8 },
  peak: { a: -15, b: -21.7, y: 16 }, south: { a: -12.6, half: 4.75, foot: 9.0, y: 14.2 }, west: { a: -29.0, b0: -28, b1: -20.5, y: 11.8 }, east: { b: -20.4, half: 4.3, y: 11.6 }, turret: { a0: -11.1, b1: -25.5, top: 9.4, y: 14.4 },
  wing: { a0: -10.6, a1: -4.9, b0: -41.5, top: 4.0 }, floor: 0.85,
} as const;
export const NO_58: House = {
  osm: 'w292084660', centre: [-233.71957, 716.40594], row: CECIL,
  pieces: [
    box(C58.tower.a0, C58.tower.b0, C58.tower.a1, C58.tower.b1, C58.tower.top), box(C58.bay.a0, -15, C58.bay.a1, C58.bay.b, C58.bay.top), box(C58.turret.a0, C58.main.b0, C58.main.a1, C58.turret.b1, C58.turret.top),
    box(C58.bay.a1 - 0.2, -14, C58.main.a1, C58.end.b, 7.95), box(C58.main.a0, C58.main.b0, C58.main.a1, C58.main.b1, C58.main.top), box(C58.west.a, C58.west.b0, C58.main.a0 + 0.2, C58.west.b1, 7.95), box(C58.west.a, C58.west.b1 - 0.2, C58.main.a0 + 0.2, C58.tower.b0 + 0.2, 5.9),
    box(C58.west.a, C58.main.b0, C58.main.a0 + 0.2, C58.west.b0 + 0.2, 5.9), box(C58.wing.a0, C58.wing.b0, C58.wing.a1, C58.main.b0 + 0.2, C58.wing.top), low(-28.4, -11.8, -25.0, -7.8), low(-8.5, -12.0, -6.4, -9.4), low(-21.5, -7.1, -19.6, -6.3),
  ],
};

export interface Bayed { a0: number; a1: number; wall: number; gable: { a: number; half: number; foot: number; y: number; b: number }; bay: readonly [AB, AB, AB, AB]; eave: number; flat: number; back: number }
export const C56 = { a0: 1.3, a1: 7.25, wall: -11.0, floor: 1.65, eave: 8.5, flat: 11.2 } as const, C54 = { a0: 7.25, a1: 15.1, porch: 9.9, wall: -11.85, floor: 1.65, eave: 8.5 } as const;
const bayed = (a0: number, a1: number, wall: number, face: number, c: number, over: number, half: number, foot: number, y: number, eave: number, flat: number, back: number, r = 0.63, q = 1.5): Bayed =>
  ({ a0, a1, wall, gable: { a: c, half, foot, y, b: over }, bay: [[c - q, wall], [c - r, face], [c + r, face], [c + q, wall]], eave, flat, back });
export const C52 = bayed(15.1, 20.3, -12.3, -11.5, 18.15, -11.0, 2.0, 7.5, 11.0, 7.6, 10.5, -14.2, 0.66, 1.7);
export const C50 = bayed(20.75, 26.3, -12.3, -11.45, 22.6, -10.95, 1.85, 8.1, 10.9, 7.8, 10.2, -13.9), C48 = bayed(26.3, 31.95, -12.3, -11.45, 29.88, -10.95, 1.85, 8.1, 10.9, 7.8, 10.4, -13.9);
export const C46 = bayed(32.75, 38.2, -12.95, -11.75, 35.15, -11.2, 2.1, 7.5, 10.3, 7.5, 10.4, -14.4, 0.6, 1.8), C44 = bayed(38.2, 43.45, -12.95, -11.4, 40.95, -10.85, 2.0, 7.5, 10.2, 7.5, 10.4, -14.4, 0.6, 1.75);
const bayPiece = ({ bay: [p, q, r, s], wall, eave }: Bayed): Piece => ({ outline: [p, q, r, s, [s[0], wall - 0.8], [p[0], wall - 0.8]], top: eave - 0.05 });
export const NO_52: House = {
  osm: 'w804457335', centre: [-206.10191, 710.02845], row: CECIL,
  pieces: [
    box(1.3, -29.2, 2.4, -11.0, 8.5), box(2.2, -13.3, C54.porch, -11.0, 8.5), box(C54.porch - 0.2, -13.3, 15.1, C54.wall, 8.5), box(2.2, -26, 14.6, -13.1, 11.2), box(2.2, -29.2, 12.45, -25.8, 9.3),
    bayPiece(C52), box(C52.a0, C52.back, C52.a1, C52.wall, C52.eave - 0.05), box(14.4, -22, 19.4, C52.back + 0.2, C52.flat), box(14.3, -29.5, 19.3, -21.8, 8.4), box(14.3, -34.4, 19.3, -29.3, 6.3),
    low(5.4, -11.2, 7.15, -6.7), low(7.65, -11.2, 9.4, -6.7), low(14.7, -12.4, 16.2, -7.6),
  ],
};
export const NO_50: House = {
  osm: 'w804457384', centre: [-192.26694, 703.22428], row: CECIL,
  pieces: [
    bayPiece(C50), bayPiece(C48), box(C50.a0, C50.back, C48.a1, C50.wall, C50.eave - 0.05), box(20.75, -32.5, 26.3, C50.back + 0.2, C50.flat), box(21.0, -36.7, 26.2, -32.3, 9.4),
    box(26.3, -22.3, 31.95, C48.back + 0.2, C48.flat), box(26.0, -29, 30.9, -22.1, 7.8), box(26.0, -36.2, 30.9, -28.8, 6.8), low(23.2, -11.6, 24.4, -8.5), low(28.1, -11.6, 29.3, -8.5),
  ],
};
export const NO_46: House = {
  osm: 'w804457436', centre: [-181.47317, 699.67894], row: CECIL,
  pieces: [
    bayPiece(C46), bayPiece(C44), box(C46.a0, C46.back, C44.a1, C46.wall, C46.eave - 0.05), box(32.75, -26, 38.2, C46.back + 0.2, C46.flat), box(38.2, -22, 43.4, C44.back + 0.2, C44.flat),
    box(32.75, -30.05, 38.2, -25.8, 6.6), box(38.2, -30.1, 43.3, -21.8, 6.4), box(32.6, -39.8, 37.6, -29.85, 3.0), low(36.6, -13.2, 39.5, -8.9),
  ],
};

export const G = { wall: -6.75, back: -15.1, eave: 4.3, flat: 6.95, party: [41.9, 46.6, 50.6, 54.8, 58.95, 63.05, 67.2, 71.35, 75.9] as readonly number[], brick: { a1: 89.35, wall: -7.2, back: -14.3, top: 8.5 }, box8: { a0: 55.3, a1: 57.1, b: -4.8, top: 2.6 }, hall: [[60.0, -6.75], [61.1, -4.95], [65.5, -4.95], [66.5, -6.75]] as readonly AB[], room16: { a0: 69.7, a1: 72.5, b: -4.9, base: 0.8 }, room18: { a0: 76.0, a1: 78.8, b: -4.65, top: 3.2 } } as const;
export const NO_2: House = {
  osm: 'w804457471', centre: [-241.83585, 673.27795], row: WEST,
  pieces: [
    box(41.9, -7.7, 75.9, G.wall, G.eave), box(41.9, G.back, 75.9, -7.5, G.flat), box(75.9, G.brick.back, G.brick.a1, G.brick.wall, G.brick.top), box(G.box8.a0, -7, G.box8.a1, G.box8.b, G.box8.top), { outline: [...G.hall, [66.5, -7], [60.0, -7]], top: 3.0 },
    box(G.room18.a0, -7.4, G.room18.a1, G.room18.b, G.room18.top), box(42.85, -19.0, 48.85, -14.9, 5.4), box(51.3, -18.9, 57.2, -14.9, 5.4), box(59.55, -19.6, 66.7, -14.9, 5.4), box(66.75, -25.7, 70.8, -14.9, 3.0), box(70.7, -19.1, 74.2, -14.9, 5.4),
    box(75.1, -18.7, 80.1, -14.1, 5.6), box(82.2, -18.7, 88.4, -14.1, 5.6), low(81.85, -7.4, 85.55, -6.2),
  ],
};
export const G24 = { a0: 97.8, party: 102.9, a1: 105.6, wall: -5.4, back: -21.2, top: 7.2, floor: 1.0, porch: -3.9 } as const;
export const NO_24: House = { osm: 'w804457421', centre: [-252.40973, 638.81573], row: WEST, pieces: [box(G24.a0, G24.back, G24.a1, G24.wall, G24.top), low(102.2, -5.6, 103.6, -3.0)] };
export const G32 = { a0: 112.7, party: 117.7, a1: 122.9, wall: -5.9, back: -14.85, eave: 4.35, flat: 6.7, porch: -4.35, floor: 0.75 } as const;
export const NO_32: House = { osm: 'w804457348', centre: [-255.64007, 622.95433], row: WEST, pieces: [box(G32.a0, -6.75, G32.a1, G32.wall, G32.eave), box(G32.a0, G32.back, G32.a1, -6.55, G32.flat), box(114.05, -19.65, 121.85, -14.65, 5.6)] };

export const RED = { a0: -73.2, a1: -63.55, wall: -0.95, back: -9.05, eave: 5.5, ridge: { a: -68.4, y: 9.0 } } as const;
export const NO_RED: House = { osm: 'w804457409', centre: [-224.95685, 665.57524], row: EAST, pieces: [box(RED.a0, RED.back, RED.a1, RED.wall, RED.eave), box(-73.05, -10.4, -65.4, -8.85, 2.8)] };
export const PAIR = { a0: -97.7, a1: -86.3, wall: -7.4, back: -14.5, eave: 6.45, flat: 7.0, floor: 0.15 } as const, BROWN = { a0: -112.9, a1: -97.7, wall: -7.2, back: -14.5, eave: 6.8, ridge: { b: -10.9, y: 8.0 }, party: [-107.7, -103.0], floor: 0.4 } as const;
export const SUNROOM = { a0: -103.45, a1: -100.7, b: -5.5, top: 3.2 } as const;
export const NO_21: House = {
  osm: 'w804457354', centre: [-225.84259, 634.5611], row: EAST,
  pieces: [
    box(PAIR.a0, -8.1, PAIR.a1, PAIR.wall, PAIR.eave), box(PAIR.a0, PAIR.back, PAIR.a1, -7.9, PAIR.flat), box(BROWN.a0, BROWN.back, BROWN.a1, BROWN.wall, BROWN.eave - 0.1), box(SUNROOM.a0, -7.4, SUNROOM.a1, SUNROOM.b, SUNROOM.top),
    box(-92.4, -23.0, -86.5, -14.3, 6.6), box(-95.9, -18.9, -92.2, -14.3, 6.0), box(-106.4, -18.6, -98.6, -14.3, 5.2), box(-111.5, -18.3, -107.3, -14.3, 5.2),
  ],
};
export const G31 = { a0: -125.35, party: -119.55, a1: -113.6, wall: -4.55, back: -12.3, top: 6.7, ledge: 4.35, porch: { a0: -119.7, a1: -116.75, b: -3.1, floor: 1.2 } } as const;
export const NO_31: House = { osm: 'w804457418', centre: [-235.57069, 615.52763], row: EAST, pieces: [box(G31.a0, G31.back, G31.a1, G31.wall, G31.top), box(-122.9, -14.8, -115.6, -12.1, 3.4)] };
