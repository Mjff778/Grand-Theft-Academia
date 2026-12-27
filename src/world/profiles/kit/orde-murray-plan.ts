import { rect, type AB, type House, type Piece, type Row } from './baldwin-north-plan.ts';
import type { Lift } from './elm-street-plan.ts';

const box = (a0: number, b0: number, a1: number, b1: number, top: number): Piece => ({ outline: rect(a0, b0, a1, b1), top });
const pad = (a0: number, b0: number, a1: number, b1: number): Piece => box(a0, b0, a1, b1, 0.08);

export const ORDE: Row = { deg: 15.34, origin: [254.8, 472.9] };
export const OS = {
  top: 16.2, a0: 1.3, a1: 53.3, b0: 1.6, b1: 23.4, wide: { a0: 10.6, a1: 32, b: 28.9 }, stem: { a0: 12.8, a1: 29.7, b: 33 }, room: { a0: 13.5, a1: 29.4, b: 40.8, floor: 12, head: 15.7 },
  front: { a0: 14, a1: 29.1, b: 45.3, top: 9.5 }, tower: { a0: 9.2, b: 39, top: 6.9 }, court: { a0: 18.5, a1: 35.6, b: 10, floor: 12.2 }, yard: { a1: 53, b: 45.1 }, hut: { a0: 43.4, a1: 48.2, b0: 32.6, b1: 37.4 },
} as const;
export const NO_ORDE: House = {
  osm: 'w60244872', centre: [283.473378, 482.261754], row: ORDE, pieces: [
    box(OS.court.a0, OS.b0, OS.court.a1, OS.court.b, OS.court.floor), box(OS.a0, OS.b0, OS.a1, OS.b1, OS.top), box(OS.wide.a0, OS.b1 - 0.3, OS.wide.a1, OS.wide.b, OS.top), box(OS.stem.a0, OS.wide.b - 0.3, OS.stem.a1, OS.stem.b, OS.top),
    box(OS.room.a0, OS.stem.b - 0.3, OS.room.a1, OS.room.b, OS.room.floor), box(OS.front.a0, OS.room.b - 0.3, OS.front.a1, OS.front.b, OS.front.top), box(OS.tower.a0, OS.tower.b, OS.front.a0 + 0.3, OS.front.b, OS.tower.top),
    pad(OS.front.a1, OS.yard.b - 0.4, OS.yard.a1, OS.yard.b), pad(OS.yard.a1 - 0.4, OS.b1, OS.yard.a1, OS.yard.b), pad(OS.hut.a0, OS.hut.b0, OS.hut.a1, OS.hut.b1),
  ],
};

export const SINAI: Row = { deg: 16.2, origin: [276, 531.5] };
export const MS = {
  west: { a0: 0.4, a1: 32.5, b0: 1.3, b1: 67.1, glass: 9.4, stone: 2.7, top: 21.8 }, link: { a0: 32.5, a1: 38.5, b0: 3.7, b1: 21.1, top: 14.9, south: 57.2, end: 69.2 },
  old: { a0: 38.5, a1: 60.7, b0: 1.5, b1: 71.3, top: 23.1 }, wing: { a1: 66.6, b0: 14.9, b1: 57.8 }, tower: { a1: 67.2, b1: 22.75, c0: 49.95, top: 24 }, corner: { b0: 3.7, b1: 69, top: 15.1 }, dock: { a0: 12.5, a1: 32.9, b1: 71.3, top: 6.2 },
} as const;
const M = MS;
export const NO_60: House = {
  osm: 'w43809864', centre: [318.303908, 555.131976], row: SINAI, pieces: [
    box(38.6, 16, 47.4, 44, 28.6), box(52.6, 27.8, 61.6, 37, 27.7), box(52.6, 41.9, 61.6, 51.2, 27.7), box(44.4, 57.6, 54.6, 63.6, 26.4), box(14, 8.5, 31.4, 14, 26.7), box(24.6, 13.8, 31.4, 33, 26.8), box(16, 38, 19, 43, 28.5),
    box(M.west.a0, M.west.b0, M.west.glass, M.west.b1, M.west.top), box(M.west.glass - 0.2, M.west.stone, M.west.a1, M.west.b1, M.west.top), box(M.link.a0 - 0.2, M.link.b0, M.link.a1 + 0.2, M.link.b1, M.link.top), box(M.link.a0 - 0.2, M.link.b1 - 0.2, M.link.a1 + 0.2, M.link.south, 24.6), box(M.link.a0 - 0.2, M.link.south - 0.2, M.link.a1 + 0.2, M.link.end, M.link.top),
    box(M.old.a0, M.old.b0, M.old.a1, M.old.b1, M.old.top), box(M.old.a1 - 0.2, M.wing.b0, M.tower.a1, M.tower.b1, M.tower.top), box(M.old.a1 - 0.2, M.tower.c0, M.tower.a1, M.wing.b1, M.tower.top), box(M.old.a1 - 0.2, M.tower.b1 - 0.2, M.wing.a1, M.tower.c0 + 0.2, M.old.top),
    box(M.old.a1 - 0.2, M.corner.b0, M.wing.a1, M.wing.b0 + 0.2, M.corner.top), box(M.old.a1 - 0.2, M.wing.b1 - 0.2, M.wing.a1, M.corner.b1, M.corner.top), box(M.dock.a0, M.west.b1 - 0.2, M.dock.a1, M.dock.b1, M.dock.top),
  ],
};

export const LOT: Row = { deg: 16.5, origin: [258.5, 631.3] };
export const H7 = { b0: 0.9, b1: 8.0, a1: 9.7, eave: 6.95, ridge: { b: 4.45, y: 9.6 }, wing: { a1: 14.7, b1: 5.9, eave: 5.85, y: 7.75 }, shed: { a1: 14.9, top: 3.2 } } as const;
export const NO_207: House = {
  osm: 'w62057585', centre: [266.9, 632.95], row: LOT, pieces: [
    box(0, H7.b0, H7.a1, H7.b1, H7.eave), box(H7.a1 - 0.2, H7.b0, H7.wing.a1, H7.wing.b1, H7.wing.eave), box(H7.a1 - 0.2, H7.wing.b1 - 0.2, H7.shed.a1, H7.b1, H7.shed.top), pad(-2.4, 1.1, 0.1, 3.4), pad(-3.2, 4.3, -2.2, 8.4), pad(-0.6, 8.4, 9, 9.1),
  ],
};

export const BREAD: Row = { deg: 16.8, origin: [266.6, 669.3] };
export const BC = { a0: 0.1, a1: 30.2, b0: 0.6, b1: 45, set: 1.35, open: 6.2, top: 25.9, first: 7.35, floor: 3.0, pocket: { a1: 7.4, b0: 37.5, b1: 41.4 }, tower: { a0: 7.5, a1: 25.5, b0: 8, b1: 44.8, top: 65.2, first: 25.9, floor: 3.03, out: 1.9 }, plant: 68.2 } as const;
const B = BC;
export const NO_195: House = {
  osm: 'w1465731045', centre: [289.474719, 685.438995], row: BREAD, pieces: [
    box(10.4, 14, 23.6, 41, B.plant), box(B.tower.a0, B.tower.b0, B.tower.a1, B.tower.b1, B.tower.top), box(B.a0, B.pocket.b0, B.pocket.a1, B.pocket.b1, B.top), box(B.a0, B.b0, B.set, B.pocket.b0, B.top), box(B.a0, B.pocket.b1, B.set, B.b1, B.top), box(B.set, B.b0, B.a1, B.b1, B.top), box(B.a1 - 0.2, 37.6, 35.2, B.b1, 5),
  ],
};
export const LIFT_195: readonly Lift[] = [{ at: [0.7, 20], clear: B.open }, { at: [4, 39.4], clear: B.open }, { at: [0.7, 43], clear: B.open }];

export const PARK: Row = { deg: 17.5, origin: [294.2, 632.4] };
export const PK = { a0: 0, a1: 78.2, b0: 1, b1: 76.5, half: 48, lines: [20, 38, 57], low: 15.9, west: 17.2, east: 18.4, ramp: 16.2, tower: { a0: 75, a1: 81.3, b0: 33.6, b1: 44.4, top: 24, crown: 26.7 }, stairs: { north: [48.4, 53.5, -0.6], south: [47.4, 52.8, 78.1], west: [-5.6, 15.8, 21.3] } } as const;
const P = PK, [L0, L1, L2] = P.lines;
export const NO_40: House = {
  osm: 'w25095657', centre: [343.926373, 656.462725], row: PARK, pieces: [
    box(P.tower.a0, P.tower.b0, P.tower.a1, P.tower.b1, P.tower.top), box(P.stairs.north[0], P.stairs.north[2], P.stairs.north[1], P.b0 + 1.4, 21.6), box(P.stairs.south[0], P.b1 - 1.4, P.stairs.south[1], P.stairs.south[2], 20.9), box(P.stairs.west[0], P.stairs.west[1], P.a0 + 0.8, P.stairs.west[2], 18.6), box(-3.4, 74.2, 4.6, 78.1, 18.6),
    box(P.a0, P.b0, P.half, L0, P.west), box(P.half, P.b0, P.a1, L0, P.east), box(P.a0, L0, P.a1, L1, P.ramp), box(P.a0, L1, P.half, L2, P.low), box(P.half, L1, P.a1, L2, P.east), box(P.a0, L2, P.a1, P.b1, P.ramp),
  ],
};
export const LOOSE = { dock: [22, 69] as AB, sliver: [-1.4, 50] as AB } as const;
