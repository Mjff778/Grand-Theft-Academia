import type { LocalXZ } from '../../appearance/profile.ts';
import { lot, rect, type AB, type House, type Piece, type Row } from './baldwin-north-plan.ts';
import { raised, type Lift } from './spadina-bloor-plan.ts';

export const YONGE: Row = { deg: 17, origin: [929.9, -152.7] };
const box = (a0: number, b0: number, a1: number, b1: number, top: number): Piece => ({ outline: rect(a0, b0, a1, b1), top });
export const FRONT = 1.15, LANE = 39.8;

export const N525 = { b0: 28.4, b1: 36.4, end: 28.2, eave: 9.3, cap: 11.85, party: 31.95, door: { a1: 2.6, b0: 34.05, clear: 3.85 }, annex: 5.1 } as const;
const A = N525;
export const NO_525: House = {
  osm: 'w172887459', centre: [954.21332, -126.34846], row: YONGE,
  pieces: [box(FRONT, A.b0, A.end, A.b1, A.eave), box(A.end, A.b0, LANE, A.b1, A.annex)],
};
export const LIFT_525: readonly Lift[] = [{ at: [2, 35.2], clear: A.door.clear, outline: rect(FRONT - 0.3, A.door.b0, A.door.a1, A.b1 + 0.3) }];

export const N529 = { b0: 20.9, b1: 28.4, end: 15.7, eave: 9.3, cap: 11.85, mid: { a1: 27, top: 9.8 }, rear: 7.2 } as const;
const B = N529;
export const NO_529: House = {
  osm: 'w172887460', centre: [945.43366, -131.71658], row: YONGE, pieces: [box(B.end, B.b0, B.mid.a1, B.b1, B.mid.top), box(FRONT, B.b0, B.end, B.b1, B.eave), box(B.mid.a1, B.b0, LANE, B.b1, B.rear)],
};

export const N535 = { b0: 14.1, b1: 20.9, end: 14.3, roof: 11.9, mid: { a1: 27, b0: 16.9, top: 8.2 }, yard: 4.6, rear: 6.8 } as const;
const C = N535;
export const NO_535: House = {
  osm: 'w172887458', centre: [942.67684, -138.29322], row: YONGE,
  pieces: [box(FRONT, C.b0, C.end, C.b1, C.roof), box(C.end, C.mid.b0, C.mid.a1, C.b1, C.mid.top), box(C.mid.a1, C.b0, LANE, C.b1, C.rear), box(C.end, C.b0, C.mid.a1, C.mid.b0, C.yard)],
};

export const N539 = { b0: 7.0, b1: 14.1, end: 14.3, eave: 8.35, cap: 11.3, mid: { a1: 25.5, top: 8.2 }, rear: 6.9 } as const;
const D = N539;
export const NO_539: House = { osm: 'w172887456', centre: [940.67552, -144.91318], row: YONGE, pieces: [box(FRONT, D.b0, D.end, D.b1, D.eave), box(D.end, D.b0, D.mid.a1, D.b1, D.mid.top), box(D.mid.a1, D.b0, LANE, D.b1, D.rear)] };

export const N541 = { b0: 0, b1: 7.0, end: 13.4, roof: 11.8, rear: 9.0 } as const;
const E = N541;
export const NO_541: House = { osm: 'w172887457', centre: [937.79547, -151.42571], row: YONGE, pieces: [box(FRONT, E.b0, E.end, E.b1, E.roof), box(E.end, E.b0, LANE, E.b1, E.rear)] };

const TURN = 16, skew = Math.tan(Math.PI / 180), south = lot({ centre: YONGE.origin, row: YONGE }).ab(1.2, 0);
export const YONGE_543: Row = { deg: TURN, origin: [YONGE.origin[0] + south[0], YONGE.origin[1] + south[1]] };
export const N543 = { b0: -31.6, end: 38.6, roof: 14.3, head: 14.9, porch: { a1: 3.0, b0: -27.2, b1: -22.9, clear: 3.75 }, front: { a0: 3.4, a1: 9.8, b0: -3.4, b1: -0.4, top: 18.2 }, rear: { a0: 33, a1: 38.4, b0: -7.4, b1: -0.9, top: 18.6 } } as const;
const F = N543;
export const NO_543: House = {
  osm: 'w164717308', centre: [944.93136, -173.62162], row: YONGE_543,
  pieces: [
    box(F.front.a0, F.front.b0, F.front.a1, F.front.b1, F.front.top), box(F.rear.a0, F.rear.b0, F.rear.a1, F.rear.b1, F.rear.top),
    { outline: [[0, F.b0], [F.end, F.b0 - F.end * skew], [F.end, -F.end * skew], [0, 0]], top: F.roof },
  ],
};
export const LIFT_543: readonly Lift[] = [{ at: [1.5, -25], clear: F.porch.clear, outline: rect(-0.3, F.porch.b0, F.porch.a1, F.porch.b1) }];

export const N555 = {
  a0: 7.45, a1: 40.0, b0: -64.95, b1: -32.2, out: 0.5, top: 37.3, head: 37.7, crown: { a0: 9.6, a1: 36.4, b0: -61, b1: -36, top: 42.3 }, sill: 7.2, floor: 3.73, rows: 8,
  terrace: { a0: 2.6, b0: -63.6, b1: -31.7, y: 0.95, rail: 1.7 }, steps: { a1: 3.6, b0: -53.3, b1: -47.3 }, small: { a1: 3.6, b0: -43.7, b1: -42.4 },
} as const;
const G = N555, T = G.terrace;
export const NO_555: House = {
  osm: 'w55029513', centre: [938.29065, -205.81822], row: YONGE,
  pieces: [
    box(G.crown.a0, G.crown.b0, G.crown.a1, G.crown.b1, G.crown.top), box(G.a0, G.b0, G.a1, G.b1, G.top),
    { outline: [[T.a0, T.b0], [T.a0, G.steps.b0], [G.steps.a1, G.steps.b0], [G.steps.a1, G.steps.b1], [T.a0, G.steps.b1], [T.a0, G.small.b0], [G.small.a1, G.small.b0], [G.small.a1, G.small.b1], [T.a0, G.small.b1], [T.a0, T.b1], [G.a0, T.b1], [G.a0, T.b0]], top: T.y },
  ],
};
export const LOOSE: readonly AB[] = [[20, 23], [34, 22], [27, 4.5]];
export const loose = (h: House): LocalXZ[] => LOOSE.map(([a, b]) => lot(h).corner(a, b));
export function opened(h: House, lifts: readonly Lift[]) {
  const o = raised(h, lifts), { ab } = lot(h);
  return { ...o, flats: [...o.flats, ...lifts.map(({ at }): LocalXZ => ab(...at))] };
}
