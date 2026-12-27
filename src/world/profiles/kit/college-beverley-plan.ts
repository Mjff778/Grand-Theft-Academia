import type { LocalXZ } from '../../appearance/profile.ts';
import { lot, rect, type AB, type House, type Piece, type Row } from './baldwin-north-plan.ts';
import type { Lift } from './elm-street-plan.ts';
import { raised } from './spadina-bloor-plan.ts';

const box = (a0: number, b0: number, a1: number, b1: number, top: number): Piece => ({ outline: rect(a0, b0, a1, b1), top });
export const collegeMassing = (h: House, lifts: readonly Lift[] = [], drops: LocalXZ[] = []) => ({ ...raised(h), passages: lifts.map(({ at, clear }) => ({ at: lot(h).ab(...at), clear })), drops });

export const HURON: Row = { deg: 195.8, origin: [-135.4, 513.2] };
export const C231 = {
  podium: { a0: 27.2, a1: 51.2, b0: -20.9, b1: 0.3, cut: 1.6, top: 13.6 }, tower: { a0: 29.5, a1: 49.2, b0: -33, b1: -2.5, top: 57 }, mid: { a1: 44.3, b1: -1.3, top: 25.5 },
  east: { a0: 22.5, b0: -32.5, b1: -1.3, top: 25.8, notch: { a: 25.5, b0: -19.5, b1: -15.5 } }, west: { a1: 51.2, b0: -33, top: 25.8 }, plant: { a0: 35, a1: 47.5, b0: -25, b1: -8, top: 60.2 }, strip: { a0: 44.3, b0: -8, b1: -2.3, top: 60 },
  corner: { a0: 45, b1: -27, top: 50 }, rear: { a0: 22, a1: 32, b0: -43, top: 5 }, first: 14.35, floor: 2.87,
} as const;
const { podium: P, tower: T, mid: M, east: E, west: W, plant: L, strip: R, corner: Q, rear: B } = C231;
export const PODIUM_231: readonly AB[] = [[P.a0, P.b1], [P.a1 - P.cut, P.b1], [P.a1, P.b1 - P.cut], [P.a1, P.b0]];
export const NO_231: House = {
  osm: 'w985019125', centre: [-164.611, 541.141], row: HURON, pieces: [
    box(L.a0, L.b0, L.a1, L.b1, L.top), box(R.a0, R.b0, T.a1, R.b1, R.top), box(Q.a0, T.b0, T.a1, Q.b1, Q.top), box(T.a0, T.b0, T.a1, T.b1, T.top),
    box(T.a0, T.b1, M.a1, M.b1, M.top), box(E.a0, E.notch.b1, T.a0, E.b1, E.top), box(E.notch.a, E.notch.b0, T.a0, E.notch.b1, E.top), box(E.a0, E.b0, T.a0, E.notch.b0, E.top), box(T.a1, W.b0, W.a1, P.b0, W.top),
    { outline: [...PODIUM_231, [P.a0, P.b0]], top: P.top }, box(B.a0, B.b0, B.a1, T.b0, B.top),
  ],
};
export const C229 = { a1: 21.7, front: -13.8, top: 22.4, wing: { a1: 20.1, b0: -42.6, top: 19.4 }, stair: { a0: 8, a1: 11.3, b0: -48.3, top: 19 }, room: { a0: 12.3, a1: 15.4, b0: -13.4, b1: -7, top: 24.8 }, mid: 11, base: 2.1, floor: 1.5 } as const;
export const NO_229: House = {
  osm: 'w30758945', centre: [-139.453, 536.657], row: HURON, pieces: [
    box(C229.room.a0, C229.room.b0, C229.room.a1, C229.room.b1, C229.room.top), box(0, C229.front, C229.a1, 0, C229.top), box(0, C229.wing.b0, C229.wing.a1, C229.front, C229.wing.top), box(C229.stair.a0, C229.stair.b0, C229.stair.a1, C229.wing.b0, C229.stair.top),
  ],
};

export const GAGE_ROW: Row = { deg: 194.8, origin: [-113.3, 508.2] };
export const GB = { a1: 17.4, b0: -22.6, top: 15.7, parapet: 16.7, mid: 8.7, side: -11.3, floor: 1.45 } as const;
export const NO_GB: House = { osm: 'w23433986', centre: [-118.779, 521.29], row: GAGE_ROW, pieces: [box(0, GB.b0, GB.a1, 0, GB.top)] };

export const COURT: Row = { deg: 195.1, origin: [-21, 483.9] };
export const SLABS = { top: 11.05, a: [[0, 9.7], [31.3, 41], [59.5, 69.2]], b: [[-52.4, 0], [-52.3, -0.6], [-52.7, -0.3]], boiler: { a0: 30.7, a1: 43.1, b0: -58.6, b1: -52.3, top: 7.7 } } as const;
const slab = (i: 0 | 1 | 2): Piece => box(SLABS.a[i][0], SLABS.b[i][0], SLABS.a[i][1], SLABS.b[i][1], SLABS.top);
export const NO_EAST: House = { osm: 'w30758957', centre: [-18.85, 510.45], row: COURT, pieces: [slab(0)] };
export const NO_MIDDLE: House = {
  osm: 'w30758956', centre: [-47.592, 523.332], row: COURT, pieces: [slab(1), box(SLABS.boiler.a0, SLABS.boiler.b0, SLABS.boiler.a1, SLABS.boiler.b1, SLABS.boiler.top), box(25.6, -57.6, SLABS.boiler.a0, -52.3, 1.5), box(SLABS.boiler.a1, -57.6, 44.4, -52.7, 2.4)],
};
export const NO_WEST: House = { osm: 'w30758955', centre: [-76.2, 526.25], row: COURT, pieces: [slab(2)] };

export const BEVERLEY: Row = { deg: 196.4, origin: [76.5, 454.6] };
export const C203 = {
  a0: 43, a1: 80.5, b0: -31, b1: 0, tower: { a0: 51, b0: -25.5, top: 95 }, open: 6.6, core: { a0: 47.2, a1: 78.6, b1: -1.6 }, low: 14.6, terrace: 22, plant: { a0: 54, a1: 77, b0: -14, b1: -2, top: 100.6 },
  rear: { a0: 48.7, a1: 65, b0: -36.3, top: 8 }, frame: { a0: 64, a1: 81, b0: -7.5, b1: 0.6, y0: 7.1, y1: 15.7 }, first: 14.6, floor: 2.95, floors: 27,
} as const;
const { tower: V, core: C, plant: F, rear: Z } = C203, { a0: A0, a1: A1, b0: B0, b1: B1, terrace, low } = C203;
export const NO_203: House = {
  osm: 'w680744187', centre: [21.248, 485.532], row: BEVERLEY, pieces: [
    box(F.a0, F.b0, F.a1, F.b1, F.top), box(V.a0, V.b0, C.a1, C.b1, V.top), box(C.a0, V.b0, V.a0, C.b1, terrace), box(C.a0, B0, C.a1, V.b0, low),
    box(V.a0, C.b1, A1, B1, V.top), box(C.a1, V.b0, A1, C.b1, V.top), box(A0, C.b1, V.a0, B1, terrace), box(A0, V.b0, C.a0, C.b1, terrace), box(A0, B0, C.a0, V.b0, low), box(C.a1, B0, A1, V.b0, low), box(Z.a0, Z.b0, Z.a1, B0, Z.top),
  ],
};
export const LIFT_203: readonly Lift[] = [[60, -0.8], [79.6, -12], [46, -0.8], [45, -12], [45, -28], [79.6, -28]].map(([a, b]) => ({ at: [a!, b!] as AB, clear: C203.open }));
export const DROP_203: LocalXZ[] = [lot(NO_203).ab(57, -33.7)];

export const PAIR = { half: 6, back: -10, front: -1.3, eave: 7.7, bay: { d0: 2, d1: 5.5, c: 3.95, top: 8.9 }, gable: { half: 2.25, foot: 8.95, peak: 11.95 }, ridge: { b: -5.7, y: 11.6 }, wing: { half: 4.75, b0: -18.8, eave: 7.2, ridge: 10.4 }, floor: 0.9 } as const;
export const bay = (mid: number, k: 1 | -1, square = false): AB[] => (square ? [[PAIR.bay.d0, PAIR.front], [2.35, 0], [5.4, 0], [PAIR.bay.d1, -0.25], [PAIR.bay.d1, PAIR.front]] : [[PAIR.bay.d0, PAIR.front], [3.05, 0], [4.85, 0], [PAIR.bay.d1, -0.9], [PAIR.bay.d1, PAIR.front]]).map(([d, b]): AB => [mid + k * d!, b!]);
const pair = (osm: string, centre: readonly [number, number], mid: number, square: boolean, extra: Piece[] = []): House => ({
  osm, centre, row: BEVERLEY, pieces: [
    ...([-1, 1] as const).map((k): Piece => ({ outline: [...bay(mid, k, square), [mid + k * PAIR.bay.d1, -2.6], [mid + k * PAIR.bay.d0, -2.6]], top: PAIR.bay.top })), box(mid - PAIR.half, PAIR.back, mid + PAIR.half, PAIR.front, PAIR.eave), ...extra, box(mid - PAIR.wing.half, PAIR.wing.b0, mid + PAIR.wing.half, PAIR.back, PAIR.wing.eave),
  ],
});
export const MID = { 191: 5.5, 195: 18.15, 199: 30.95 } as const;
export const HENRY = { a0: -0.5, a1: 3, b0: -13.4, b1: PAIR.back, top: 7.6, ridge: 10.5 } as const;
export const NO_191: House = pair('w249072744', [73.931, 464.851], MID[191], false, [box(HENRY.a0, HENRY.b0, HENRY.a1, HENRY.b1, HENRY.top)]);
export const NO_195: House = pair('w249072745', [61.708, 468.445], MID[195], true);
export const NO_199: House = pair('w249072743', [49.431, 472.141], MID[199], false);
