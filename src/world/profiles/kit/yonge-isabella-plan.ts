import type { LocalXZ } from '../../appearance/profile.ts';
import { lot, massing, rect, type AB, type House, type Piece, type Row } from './baldwin-north-plan.ts';

export const YONGE: Row = { deg: 16.4, origin: [814.9, -537.3] };
const box = (a0: number, b0: number, a1: number, b1: number, top: number): Piece => ({ outline: rect(a0, b0, a1, b1), top });
const shape = (top: number, ...outline: AB[]): Piece => ({ outline, top });

export const N639 = { front: 0, end: 11.9, side: 7.65, belt: 4.6, cornice: 8.05, eave: 8.85, cap: 11.6, wing: { a1: 16.85, b0: 1.0, b1: 6.65, top: 7.1 } } as const;
const C = N639;
export const NO_639: House = { osm: 'w122082976', centre: [823.60572, -535.89024], row: YONGE, pieces: [box(C.front, 0, C.end, C.side, 8.5), box(C.end, C.wing.b0, C.wing.a1, C.wing.b1, C.wing.top)] };

export const N641 = { front: 0, north: -10.3, end: 26.55, step: 9.6, set: -1.35, top: 13.7, house: { a0: 21.7, a1: 25.95, b1: -6.7, top: 15.2 } } as const;
const D = N641;
export const NO_641: House = {
  osm: 'w122082974', centre: [825.65681, -546.23416], row: YONGE,
  pieces: [box(D.house.a0, D.north, D.house.a1, D.house.b1, D.house.top), shape(D.top, [D.front, D.north], [D.end, D.north], [D.end, D.set], [D.step, D.set], [D.step, 0], [D.front, 0])],
};
export const N643 = { front: 0.1, b0: -15.4, b1: -10.3, end: 11.8, top: 11.7, rear: { a1: 25.5, b0: -18.4, top: 5.2 } } as const;
const E = N643;
export const NO_643: House = { osm: 'w122082970', centre: [816.17049, -554.05638], row: YONGE, pieces: [box(E.front, E.b0, E.end, E.b1, E.top), box(E.end, E.rear.b0, E.rear.a1, E.b1, E.rear.top)] };

export const N645 = { front: 0.1, b0: -27.2, b1: -15.4, end: 11.8, top: 11.7, hall: { a: 9.6, b: -19.75 }, rear: { a0: 24.3, a1: 43, b0: -27.1, b1: -20.5, top: 12.3 }, link: { b0: -19.7, b1: -18.4, top: 7.4 } } as const;
const F = N645;
export const NO_645: House = {
  osm: 'w122082975', centre: [829.73283, -567.04978], row: YONGE,
  pieces: [
    shape(F.top, [F.front, F.b0], [F.hall.a, F.b0], [F.hall.a, F.hall.b], [F.end, F.hall.b], [F.end, F.b1], [F.front, F.b1]), box(F.rear.a0, F.rear.b0, F.rear.a1, F.rear.b1, F.rear.top), box(F.end, F.link.b0, F.rear.a0 + 0.1, F.link.b1, F.link.top),
  ],
};

export const N8 = { a0: 17.0, step: 20.7, a1: 26.45, back: -1.3, front: 7.35, deck: 3.2, eave: 3.95, attic: { a0: 21.55, b1: 6.45, top: 6.55 } } as const;
const G = N8;
export const NO_8: House = { osm: 'w122082971', centre: [837.9, -541], row: YONGE, pieces: [box(G.attic.a0, G.back, G.a1, G.attic.b1, G.attic.top), box(G.step, G.back, G.a1, G.front, G.eave), box(G.a0, G.back, G.step, G.front, G.deck)] };

export const N10 = {
  a0: 29.0, a1: 41.9, front: 5.85, back: -4.9, eave: 8.1, attic: { b0: -3.85, b1: 4.6, top: 11.2 }, bays: [31.5, 39.35], bay: { half: 1.4, flat: 0.8, deep: 0.9, top: 4.0 },
  porch: { a0: 33.0, a1: 37.85, b1: 8.2, floor: 1.08 }, steps: { a0: 35.95, a1: 37.8, n: 6, tread: 0.36 }, wing: { a0: 30.7, a1: 40.9, b0: -13.5, eave: 6.2, ridge: 8.5 }, shed: { a1: 42.1, b0: -13.3, b1: -5.1, top: 2.3 }, fence: 11.9,
} as const;
const P = N10;
export const BAYS_10: readonly (readonly [AB, AB, AB, AB])[] = P.bays.map((a) => [[a - P.bay.half, P.front], [a - P.bay.flat, P.front + P.bay.deep], [a + P.bay.flat, P.front + P.bay.deep], [a + P.bay.half, P.front]]);
export const NO_10: House = {
  osm: 'w122082973', centre: [848.11495, -550.45037], row: YONGE,
  pieces: [
    ...BAYS_10.map((q) => shape(P.bay.top, ...q, [q[3][0], P.front - 1], [q[0][0], P.front - 1])), box(P.a0, P.attic.b0, P.a1, P.attic.b1, P.attic.top), box(P.a0, P.back, P.a1, P.front, P.eave),
    box(P.wing.a0, P.wing.b0, P.wing.a1, P.back + 0.1, P.wing.eave), box(P.wing.a1, P.shed.b0, P.shed.a1, P.shed.b1, P.shed.top),
    box(P.porch.a0 + 0.1, P.front, P.porch.a1 - 0.1, P.porch.b1 - 0.1, P.porch.floor - 0.05), ...Array.from({ length: P.steps.n - 1 }, (_, i) => box(P.steps.a0 + 0.1, P.porch.b1 - 0.2, P.steps.a1 - 0.1, P.porch.b1 + P.steps.tread * (i + 1) - 0.1, (P.porch.floor * (P.steps.n - 1 - i)) / P.steps.n - 0.05)),
    box(P.a0 + 0.6, 9.2, P.a0 + 1.6, P.fence - 0.6, 0.08), box(P.a1 - 1.6, 9.2, P.a1 - 0.6, P.fence - 0.6, 0.08),
  ],
};

export const N14 = { a0: 45.2, party: 51.15, a1: 57.4, front: 6.8, wall: 1.0, back: -13.6, low: 5.7, high: 8.35, eave: 8.3, attic: { b1: -1.9, top: 11.0 }, rear: { a0: 50.8, b0: -20.1, top: 6.5 } } as const;
const Q = N14;
export const NO_14: House = {
  osm: 'w122082972', centre: [862.96332, -557.11188], row: YONGE,
  pieces: [
    box(Q.a0, Q.back, Q.a1, Q.attic.b1, Q.attic.top), box(Q.party, Q.wall, Q.a1, Q.front, Q.high), box(Q.a0, Q.attic.b1 - 0.1, Q.a1, Q.wall, Q.eave), box(Q.a0 + 0.3, Q.wall, Q.party, Q.front, Q.low), box(Q.rear.a0, Q.rear.b0, Q.a1, Q.back + 0.1, Q.rear.top),
  ],
};

export function flatMassing(h: House, flats: readonly AB[]) {
  const { corner } = lot(h);
  return { ...massing(h), flats: flats.map(([a, b]): LocalXZ => corner(a, b)) };
}
export const loose = (h: House, a: number, b: number): LocalXZ => lot(h).corner(a, b);
