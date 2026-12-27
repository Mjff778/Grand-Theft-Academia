import type { LocalXZ } from '../../appearance/profile.ts';
import { lot, rect, type AB, type House, type Piece, type Row } from './baldwin-north-plan.ts';
import type { Lift } from './elm-street-plan.ts';
import { flatMassing } from './spadina-sussex-plan.ts';

const box = (a0: number, b0: number, a1: number, b1: number, top: number): Piece => ({ outline: rect(a0, b0, a1, b1), top });
const round = (ca: number, cb: number, r: number, from: number, to: number, n = 3): AB[] => Array.from({ length: n + 1 }, (_, i): AB => { const t = ((from + ((to - from) * i) / n) * Math.PI) / 180; return [ca + r * Math.cos(t), cb + r * Math.sin(t)]; });
export const eastMassing = (h: House, lifts: readonly Lift[] = [], drops: LocalXZ[] = []) =>
  ({ ...flatMassing(h), clips: [[[-150, -150], [150, -150], [150, 150], [-150, 150]]] as LocalXZ[][], passages: lifts.map(({ at, clear }) => ({ at: lot(h).ab(...at), clear })), drops });

export const MARS: Row = { deg: 17.1, origin: [464.7, 356.4] };
export const MT = {
  a0: 1.4, a1: 31.5, b0: 6.5, b1: 75.6, roof: 92, skin: { a: -0.6, b0: 4.6, b1: 77.9, foot: 18.9, top: 96.4, floor: 4.54 }, core: { a0: 9.5, b0: 12.5, top: 100 },
  east: { a1: 59.4, b0: 34.2, b1: 83.5, jog: 41, top: 101.8 }, glass: { a0: -0.9, b0: 1.7, a1: 29.7, b1: 19.2, open: 7.3, top: 19.2 },
  frame: { a: -0.6, b0: 24.5, b1: 87.2, a1: 30, open: 8.6, top: 18.5, in: 85.2 }, wing: { a1: 41, b1: 83.6, top: 16.1 }, link: { a1: 66.1, b0: 33.4, b1: 43.3, top: 16.1 },
} as const;
const { glass: GL, frame: FR, east: EA } = MT;
export const NO_MT: House = {
  osm: 'w232841977', centre: [503.91, 394.557], row: MARS, pieces: [
    box(14, 41, 47, 55, 105), box(MT.core.a0, MT.core.b0, MT.a1, MT.b1, MT.core.top), box(MT.a1, EA.b0, EA.a1, MT.b1, EA.top), box(EA.jog, MT.b1, EA.a1, EA.b1, EA.top), box(MT.a0, MT.b0, MT.a1, MT.b1, MT.roof),
    box(GL.a0, GL.b0, GL.a1, MT.b0, GL.top), box(GL.a0, MT.b0, MT.a0, GL.b1, GL.top),
    box(FR.a, FR.b0, MT.a0, FR.b1, FR.top), box(MT.a0, FR.in, FR.a1, FR.b1, FR.top), box(MT.a0, MT.b1, FR.a1, FR.in, FR.top), box(FR.a1, MT.b1, MT.wing.a1, MT.wing.b1, MT.wing.top), box(EA.a1, MT.link.b0, MT.link.a1, MT.link.b1, MT.link.top),
  ],
};
export const DROP_MT = [[15, 87], [15, 86.2]].map(([a, b]) => lot(NO_MT).ab(a!, b!));
export const LIFT_MT: readonly Lift[] = [{ at: [15, 4], clear: GL.open }, { at: [0.2, 12], clear: GL.open }, { at: [0.4, 50], clear: FR.open }, { at: [15, 86.2], clear: FR.open }];

export const BR = { a0: 41.6, a1: 46.2, b0: 83.6, b1: 101.7, y0: 24.5, y1: 31.5 } as const;
export const NO_BR: House = { osm: 'w984141060', centre: [533.901, 432.035], row: MARS, pieces: [] };

export const QS = { a0: -10.3, a1: -5.2, b0: -11.3, b1: 2.7, wall: 2.9, top: 4, shut: -1.6 } as const;
export const NO_QS: House = { osm: 'w110121058', centre: [455.949, 354.583], row: MARS, pieces: [box(QS.a0 + 0.9, QS.b0 + 0.9, QS.a1 - 0.7, QS.shut, QS.wall), box(QS.a0 + 0.2, QS.shut, QS.a1 - 0.2, QS.b1 - 0.1, 0.1)] };
export const QN = { a0: -1.3, a1: 10.8, b0: -48.6, b1: -42.5, eave: 3.2, crown: 5.7 } as const;
export const NO_QN: House = { osm: 'w110122087', centre: [455.864, 311.419], row: MARS, pieces: [box(QN.a0, QN.b0, QN.a1, QN.b1, QN.eave)] };

export const MD = {
  mid: 105.4, base: 1.6, cornice: 19.5, parapet: 20.4, attic: 23.8, b1: 18,
  pavilion: 18.9, link: 28.9, wing: { a: 28.9, end: 69, tower: 5.6, bay: [45.1, 53.7] }, hall: { a0: 124, a1: 174.2, b0: 18, b1: 27.6, top: 22.5 },
  lab: { a0: 68.5, a1: 123.5, b0: 30.2, b1: 65.6, top: 44, plant: 51 }, south: { a0: 119.2, a1: 171.4, b0: 42.9, b1: 65.1, top: 32.6 },
  tower: { a0: 180.2, a1: 210, b0: 8.3, b1: 85.5, low: 75.5, high: 80.4, step: 186.5 }, podium: { a0: 174.3, a1: 212, b0: 2.1, b1: 84.6, open: 5.2, top: 14.6 },
} as const;
const W = MD.wing, m = (d: number): number => MD.mid + d, both = (d0: number, b0: number, d1: number, b1: number, top: number): Piece[] => [box(m(d0), b0, m(d1), b1, top), box(m(-d1), b0, m(-d0), b1, top)];
export const NO_MD: House = {
  osm: 'r13233060', centre: [599.853, 350.694], row: MARS, pieces: [
    box(MD.tower.a0, MD.tower.b0, MD.tower.step, MD.tower.b1, MD.tower.low), box(MD.tower.step, MD.tower.b0, MD.tower.a1, 82.8, MD.tower.high), box(MD.podium.a0, 6.2, MD.tower.a0, 39.4, 22), box(MD.podium.a0, MD.podium.b0 + 3.2, 209, MD.tower.b0, MD.podium.top), box(MD.podium.a0, MD.podium.b0, MD.podium.a1, MD.podium.b0 + 3.2, MD.podium.top), box(MD.tower.a1, MD.podium.b0 + 3.2, MD.podium.a1, 82.8, MD.podium.top),
    box(m(-4.2), 0.2, m(4.2), 9, 25), box(m(-MD.pavilion), MD.base, m(MD.pavilion), MD.b1, MD.attic), box(m(-4.2), -3.2, m(4.2), 0.2, 1.4),
    ...both(MD.pavilion, 8.4, MD.link, MD.b1, 17), ...both(MD.pavilion, MD.base, MD.link, 8.4, 8.6), ...both(W.bay[0], -1, W.bay[1], MD.b1, 22.8), ...both(W.a, 1, W.a + W.tower, 8, 24.4), ...both(W.end - W.tower, 1, W.end, 8, 24.4), ...both(W.a, 2.2, W.end, MD.b1, MD.parapet),
    box(MD.lab.a0, MD.b1, MD.hall.a0, 24, 18), box(36.4, MD.b1, MD.lab.a0, 32.9, 16.5), box(MD.hall.a0, MD.hall.b0, MD.hall.a1, MD.hall.b1, MD.hall.top), box(74, 38, 118, 58, MD.lab.plant), box(MD.lab.a0, 24, MD.hall.a0, MD.lab.b1, MD.lab.top), box(MD.hall.a0, MD.south.b0, MD.south.a1, MD.south.b1, MD.south.top),
  ],
};
export const LIFT_MD: readonly Lift[] = [{ at: [195, 3.5], clear: MD.podium.open }];

export const ELMU: Row = { deg: 16, origin: [578.6, 730.8] };
export const U5 = { a0: 3, a1: 46, b0: 1.1, b1: 31.6, in: 1.6, open: 8.9, low: 52.2, mid: 56, core: 59.6, crown: 62.2, pier: { r: 0.9, n: [7.4, 11.8], s: [21.1, 25.4], open: 8.4 }, bow: { b0: 11.8, b1: 21.1, out: -1.2, y0: 9.4, y1: 48 } } as const;
const P = U5.pier, pier = (a0: number, a1: number, b0: number, b1: number, west: boolean): AB[] => (west ? [...round(a0 + P.r, b0 + P.r, P.r, 180, 270), [a1, b0], [a1, b1], ...round(a0 + P.r, b1 - P.r, P.r, 90, 180)] : [[a0, b0], ...round(a1 - P.r, b0 + P.r, P.r, -90, 0), ...round(a1 - P.r, b1 - P.r, P.r, 0, 90), [a0, b1]]);
export const bow = (east = false): AB[] => { const { b0, b1, out } = U5.bow, c = (b0 + b1) / 2, h = (b1 - b0) / 2, d = U5.a0 - 2.6 - out, r = (h * h + d * d) / (2 * d); return Array.from({ length: 7 }, (_, i): AB => { const b = b0 + ((b1 - b0) * i) / 6, a = out + r - Math.sqrt(r * r - (b - c) ** 2); return [east ? 49 - a : a, b]; }); };
const B = U5.bow, piers = ([b0, b1]: AB): Piece[] => [{ outline: pier(0, U5.a0, b0, b1, true), top: U5.mid }, { outline: pier(U5.a1, 49, b0, b1, false), top: U5.mid }];
export const NO_U5: House = {
  osm: 'w61759777', centre: [605.95, 738.45], row: ELMU, pieces: [
    box(U5.a0, 10.2, U5.a1, 22.4, U5.core), box(U5.a0, P.n[0], U5.a1, P.s[1], U5.mid), box(9, 3.6, 40, 29, U5.mid), ...piers(P.n), ...piers(P.s),
    { outline: [[U5.a0, B.b0], ...bow(), [U5.a0, B.b1]], top: B.y1 }, { outline: [[U5.a1, B.b0], ...bow(true), [U5.a1, B.b1]], top: B.y1 },
    box(U5.a0 + U5.in, U5.b0 + U5.in, U5.a1 - 0.1, U5.b1 - U5.in, U5.low), box(U5.a0, U5.b0, U5.a1, U5.b0 + U5.in, U5.low), box(U5.a0, U5.b1 - U5.in, U5.a1, U5.b1, U5.low), box(U5.a0, U5.b0 + U5.in, U5.a0 + U5.in, P.n[0], U5.low), box(U5.a0, P.s[1], U5.a0 + U5.in, U5.b1 - U5.in, U5.low),
    box(U5.a1, 1.6, 57.7, P.n[0], 6.2), box(49, P.n[0], 57.7, 13, 6.2),
  ],
};
export const LIFT_U5: readonly Lift[] = [{ at: [1.5, 9.5], clear: P.open }, { at: [1.5, 23.2], clear: P.open }, { at: [1.2, 16.4], clear: B.y0 }, { at: [47.5, 9.5], clear: P.open }, { at: [47.5, 23.2], clear: P.open }, { at: [47.8, 16.4], clear: B.y0 }, { at: [20, 1.9], clear: U5.open }, { at: [20, 30.8], clear: U5.open }, { at: [3.8, 5], clear: U5.open }, { at: [3.8, 28], clear: U5.open }];

export const GERRARD: Row = { deg: 16, origin: [960.4, 478.7] };
export const CH = {
  deep: 1.5, floor: 2.7, foot: 6.35, west: { a0: 0.4, grid: 3.1, a1: 46.2, b0: 1.9, b1: 19.6, top: 71 }, joint: { a0: 46.2, a1: 54.2, b0: 0.4, b1: 21.4, top: 77.8 }, east: { a1: 106.6, grid: 97.2, b0: 0.2, b1: 21.4, top: 67.5, foot: 16.6 },
  south: { a0: 43, a1: 63.5, b0: 21.4, b1: 80.3, top: 77.8 }, back: 11.4,
} as const;
const { west: CW, joint: CJ, east: CE, south: CS } = CH;
export const NO_CH: House = {
  osm: 'w27778414', centre: [1019.489, 495.151], row: GERRARD, pieces: [
    box(47, 28, 60, 38, 81), box(28, 5, CJ.a0, 18, 76.4), box(CW.a0, CW.b0 + CH.deep, CJ.a0, CW.b1 - CH.deep, CW.top), box(CJ.a0, CJ.b0, CJ.a1, CJ.b1, CJ.top), box(CJ.a1, CE.b0 + CH.deep, CE.a1, CE.b1 - CH.deep, CE.top), box(CS.a0 + CH.deep, CS.b0, CS.a1 - CH.deep, CS.b1, CS.top),
    box(CW.a0, 0.1, CJ.a0, CW.b0 + CH.deep, CH.foot), box(CJ.a1, 0, CE.a1, CE.b0 + CH.deep, CE.foot), box(11.4, CW.b1 - CH.deep, CS.a0 + CH.deep, 62.8, 11.8), box(CJ.a1, CE.b1 - CH.deep, CE.a1, 23.3, CH.back),
    { outline: [[CS.a1 - CH.deep, 23.3], [96.3, 23.3], [96.3, 40.8], [CS.a1 - CH.deep, 74.8]], top: CH.back },
  ],
};
