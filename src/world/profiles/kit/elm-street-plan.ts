import type { LocalXZ } from '../../appearance/profile.ts';
import { lot, rect, type AB, type House, type Piece, type Row } from './baldwin-north-plan.ts';
import { flatMassing } from './spadina-sussex-plan.ts';

export const ELM: Row = { deg: 16.4, origin: [301.91, 773.71] };
const box = (a0: number, b0: number, a1: number, b1: number, top: number): Piece => ({ outline: rect(a0, b0, a1, b1), top });
export interface Lift { at: AB; clear: number }
export const elmMassing = (h: House, lifts: readonly Lift[] = [], drops: LocalXZ[] = []) =>
  ({ ...flatMassing(h), passages: lifts.map(({ at, clear }) => ({ at: lot(h).ab(...at), clear })), drops });

export const W222 = { a1: 19.45, b0: -62.8, set: -2.6, open: 4.3, top: 38.2, first: 1.9, bay: 5.9, floor: 2.42, head: 6.5 } as const;
export const NO_222: House = { osm: 'w150901600', centre: [302.333, 740.875], row: ELM, pieces: [box(6, -12.5, 19.4, -3.5, 42.4), box(1.5, -31.5, 5.5, -25.5, 41), box(0, W222.b0, W222.a1, W222.set, W222.top), box(0, W222.set, W222.a1, 0, W222.top)] };
export const LIFT_222: readonly Lift[] = [{ at: [10, -1.3], clear: W222.open }];

export const E200 = { a0: 19.45, a1: 66.65, cut: 60.05, back: -15.65, rear: -18.5, set: -1.6, deep: -5, top: 36, high: 38.9, lattice: [13.4, 16.6], first: 2, bay: 6.4 } as const;
export const NO_200: House = {
  osm: 'w62057653', centre: [341.58, 753.106], row: ELM, pieces: [
    box(50, -14.4, 62.4, -6.5, 43), box(29, -9.5, 35, -5, 42), box(E200.a0, E200.back, E200.cut, E200.set, E200.high), box(E200.a0, E200.set, E200.cut, 0, E200.top),
    box(E200.cut, E200.back, E200.a1, E200.deep, E200.high), box(E200.cut, E200.deep, E200.a1, 0, E200.lattice[1]), box(53.5, E200.rear, E200.a1, E200.back, E200.top),
  ],
};

export const P180 = { a0: 70.96, stair: 74.6, a: 78, a1: 109.6, b0: -29.7, b1: 3.4, in: 1.6, open: 4.5, top: 9.2, tower: { a0: 90.1, a1: 105.2, b1: 3.4, top: 28.3, foot: 10.4 } } as const;
const T = P180.tower;
export const NO_180: House = {
  osm: 'w61760422', centre: [384.803, 734.507], row: ELM, pieces: [
    box(93, -17, 101.4, -7.5, 33), box(T.a0, P180.b0, T.a1, P180.in, T.top), box(T.a0, P180.in, T.a1, T.b1, T.top), box(P180.stair, -2.5, P180.a, 4.1, 11.4), box(P180.a0, P180.b0, P180.stair, 1.4, 8),
    box(P180.stair, P180.b0, 107.9, P180.in, P180.top), box(P180.a, P180.in, T.a0, P180.b1, P180.top), box(T.a1, P180.in, 107.9, P180.b1, P180.top), box(107.9, P180.b0, P180.a1, P180.b1, P180.top),
  ],
};
export const LIFT_180: readonly Lift[] = [{ at: [97, 2.6], clear: P180.open }, { at: [84, 2.5], clear: P180.open }, { at: [106.5, 2.5], clear: P180.open }, { at: [108.8, -12], clear: P180.open }];

export const MI = {
  a0: 29, a1: 69.4, b0: 20.9, b1: 54.2, west: 34.4, east: 63.2, pier: 59.5, core: 65.6, ribbon: 56.5, bridge: 39, shaft: { a0: 52.7, a1: 62.8, b0: 46.5, b1: 57.3, top: 72.5 },
  gapW: [28.2, 44.8], gapE: [28.6, 44], slitW: [46.9, 48.6], slitE: [25.1, 26.7], north: { a0: 37.6, a1: 58.7, b: 21.5 }, south: { a0: 38, a1: 52.7, b: 53.6 }, wing: { a0: -1.6, a1: 29, b0: 54.2, b1: 67.9, top: 21.9 },
} as const;
export const NO_MI: House = {
  osm: 'w62057772', centre: [353.324, 803.11], row: ELM, pieces: [
    box(MI.shaft.a0, MI.shaft.b0, MI.shaft.a1, MI.shaft.b1, MI.shaft.top), box(MI.west, 23.5, MI.east, 52.4, MI.core),
    box(MI.a0, MI.b0, MI.north.a0, MI.gapW[0], MI.pier), box(MI.a0, MI.gapW[1], MI.west, MI.slitW[0], MI.pier), box(MI.a0 + 0.8, MI.slitW[0], MI.west, MI.slitW[1], MI.pier - 0.6), box(MI.a0, MI.slitW[1], MI.south.a0, MI.b1, MI.pier),
    box(MI.north.a1, MI.b0, MI.a1, MI.slitE[0], MI.pier), box(MI.east, MI.slitE[0], MI.a1 - 0.8, MI.slitE[1], MI.pier - 0.6), box(MI.east, MI.slitE[1], MI.a1, MI.gapE[0], MI.pier), box(MI.shaft.a1, MI.gapE[1], MI.a1, 54.7, MI.pier),
    box(MI.a0 + 0.2, MI.gapW[0], MI.west, MI.gapW[1], MI.ribbon), box(MI.east, MI.gapE[0], MI.a1 - 0.2, MI.gapE[1], MI.ribbon),
    box(MI.north.a0, MI.north.b, MI.north.a1, 23.5, MI.ribbon), box(MI.south.a0, 52.4, MI.south.a1, MI.south.b, MI.ribbon), box(MI.wing.a0, MI.wing.b0, MI.wing.a1, MI.wing.b1, MI.wing.top),
    box(1.2, 21.2, 2.8, 35, 0.1),
  ],
};
export const LIFT_MI: readonly Lift[] = [{ at: [31.5, 36], clear: MI.bridge }, { at: [66.5, 36], clear: MI.bridge }];

export const H175 = { a0: 92.5, a1: 121.9, b0: 20.4, b1: 39.2, top: 38.3, first: 4.35, floor: 2.87 } as const;
export const NO_175: House = { osm: 'w61760419', centre: [413.239, 771.78], row: ELM, pieces: [box(104.5, 27.4, 112.8, 32.4, 45), box(94, 27.6, 98, 30.8, 40), box(116.7, 27.5, 120.8, 31, 40), box(H175.a0, H175.b0, H175.a1, H175.b1, H175.top)] };

export const S159 = { a0: 125.7, a1: 162.65, b0: 19.4, b1: 26.05, wing: 140, back: 32.4, shop: 3.7, top: 8.5 } as const;
export const NO_159: House = { osm: 'w804457462', centre: [444.479, 758.297], row: ELM, pieces: [box(S159.a0, S159.b0, S159.a1, S159.b1, S159.top), box(S159.a0, S159.b1, S159.wing, S159.back, 7.9)] };

export const OPL = {
  first: 3.1, floor: 2.8, west: 36.7, east: 45.1, turret: 49.3,
  westRing: [[93.72, 53.42], [105.01, 53.31], [105, 54.76], [115.56, 54.64], [115.55, 56.83], [122.78, 56.35], [122.88, 69.1], [113.99, 69.19], [113.99, 73.46], [105.1, 73.56], [105.12, 75.96], [93.92, 76.1]] as readonly AB[],
  eastRing: [[128.61, 43.26], [137.91, 43.18], [137.97, 41.22], [146.6, 41.26], [146.68, 39.93], [154.75, 39.8], [154.87, 40.46], [157.93, 40.32], [158.23, 61.99], [146.65, 62.02], [146.63, 60.66], [137.74, 60.75], [137.67, 58.86], [128.98, 59.01]] as readonly AB[],
  turretRing: [[122.78, 54.58], [124.71, 53.68], [125.96, 54.37], [126, 62.4], [128.94, 62.33], [129.05, 69.03], [122.88, 69.1]] as readonly AB[],
} as const;
export const NO_OPL: House = { osm: 'w61760418', centre: [438.749, 792.579], row: ELM, pieces: [] };

export const U522 = { a0: 183.75, a1: 217.8, b0: 38.15, b1: 84.1, deep: 0.8, clear: 10.7, sill: 13.1, floor: 3.86, floors: 13, top: 64.3, core: { a0: 195.5, a1: 205.4, b0: 51, b1: 73.5, top: 71.2 }, terrace: 0.9 } as const;
const U = U522;
export const NO_522: House = { osm: 'w61760382', centre: [512.385, 774.78], row: ELM, pieces: [box(U.core.a0, U.core.b0, U.core.a1, U.core.b1, U.core.top), box(U.a0 + U.deep, U.b0 + U.deep, U.a1 - U.deep, U.b1 - U.deep, U.top)] };
export const LIFT_522: readonly Lift[] = [{ at: [188, 42], clear: U.clear }];

export const GRID_G: Row = { deg: 17.4, origin: [301.91, 773.71] };
export const G = { a0: 32.6, a1: 115.9, b0: -58.4, front: -39.1, west: 70, back: -21.5, foot: -38.4, top: 16.9 } as const;
export const NO_G: House = { osm: 'w133596815', centre: [353.387, 712.045], row: GRID_G, pieces: [box(97.7, -51.6, 104, -42.2, 20.4), box(G.a0, G.b0, G.a1, G.front, G.top), box(G.a0, G.front, G.west, G.back, G.top), box(29.6, -43, G.a0, G.foot, 14)] };
