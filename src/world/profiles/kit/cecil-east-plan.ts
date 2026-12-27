import { rect, type AB, type House, type Piece, type Row } from './baldwin-north-plan.ts';
import { lone, type Garage } from './cecil-south-plan.ts';

export const CECIL: Row = { deg: 195.9, origin: [45, 671] };
const box = (a0: number, b0: number, a1: number, b1: number, top: number): Piece => ({ outline: rect(a0, b0, a1, b1), top });
const low = (a0: number, b0: number, a1: number, b1: number): Piece => box(a0, b0, a1, b1, 0.1);
const bed = (a: number, b = 2.9): Piece => low(a - 0.45, b - 0.42, a + 0.45, b + 0.42);
const bay = (top: number, q: readonly AB[], wall: number): Piece => ({ outline: [...q, [q[q.length - 1]![0], wall - 0.7], [q[0]![0], wall - 0.7]], top });

export const BEDS = { 39: [129.4, 132.4], 41: [138.2, 141.2, 145.3], 43: [147.5, 151.6, 154.8], 45: [159.4, 162.8] } as const;
export interface Villa { osm: string; centre: House['centre']; door: number; k: 1 | -1; wall: number; face: number; rear?: readonly Piece[]; yard: readonly Piece[] }
export const VILLA = { wide: 7.75, bay: [2.87, 3.72, 5.5, 6.35], gable: 4.61, joint: -9.6, back: -19.6, wing: 9.05, floor: 0.85, deck: 7.4, eave: 8.3, over: 0.55, ridge: 11.65, wingEave: 7.0, wingRidge: { b: -14.6, y: 11.5 } } as const;
export const across = (v: Pick<Villa, 'door' | 'k'>, d: number): number => v.door + v.k * d;
export const villaBay = (v: Villa): AB[] => { const [p, q, r, s] = VILLA.bay, l: AB[] = [[across(v, p), v.wall], [across(v, q), v.face], [across(v, r), v.face], [across(v, s), v.wall]]; return v.k > 0 ? l : l.reverse(); };
export const villa = (v: Villa): House => {
  const V = VILLA, span = (d0: number, d1: number): [number, number] => { const p = across(v, d0), q = across(v, d1); return p < q ? [p, q] : [q, p]; }, [m0, m1] = span(0, V.wide), [w0, w1] = span(0, V.wing);
  return { osm: v.osm, centre: v.centre, row: CECIL, pieces: [bay(V.deck - 0.1, villaBay(v), v.wall), box(m0, V.joint - 0.3, m1, v.wall, V.eave - 0.2), box(w0, V.back, w1, V.joint, V.wingEave - 0.1), ...(v.rear ?? []), ...v.yard] };
};
export const V37: Villa = { osm: 'w103096653', centre: [-67.27497, 715.68469], door: 124.05, k: -1, wall: -3.3, face: -2.0, rear: [box(114.6, -23.2, 121.2, -19.5, 3.7)], yard: [low(121.3, -3.5, 123.95, -1.45)] };
export const V39: Villa = { osm: 'w103096649', centre: [-77.26926, 717.24168], door: 125.7, k: 1, wall: -2.8, face: -1.55, rear: [box(130.2, -24.6, 134.6, -19.5, 6.9)], yard: [low(125.6, -3.0, 133.6, 1.1), low(126.2, 1.0, 128.0, 2.9), ...BEDS[39].map((a) => bed(a))] };
export const V41: Villa = { osm: 'w103096651', centre: [-87.64518, 721.50693], door: 145.35, k: -1, wall: -3.0, face: -1.5, rear: [box(139.3, -22.7, 145.0, -19.5, 6.6)], yard: [low(142.85, -3.2, 144.8, -1.0), ...BEDS[41].map((a) => bed(a))] };
export const V43: Villa = { osm: 'w103096647', centre: [-97.77956, 722.95917], door: 147.47, k: 1, wall: -2.8, face: -1.5, rear: [box(150.2, -22.6, 155.3, -19.5, 7.0)], yard: [low(147.85, -3.0, 150.0, -1.05), ...BEDS[43].map((a) => bed(a))] };
export const V45: Villa = { osm: 'w103096657', centre: [-108.15779, 726.13382], door: 166.9, k: -1, wall: -3.2, face: -1.8, rear: [box(164.0, -21.9, 166.4, -19.5, 2.6)], yard: [low(164.0, -3.4, 166.8, 0.6), ...BEDS[45].map((a) => bed(a))] };
export const NO_37 = villa(V37), NO_39 = villa(V39), NO_41 = villa(V41), NO_43 = villa(V43), NO_45 = villa(V45);

export const H49 = {
  a0: 167.7, a1: 178.05, end: 180.5, wall: -2.9, joint: -6.5, back: -15.95, eave: 8.45, ridge: { b: -11.22, y: 13.75 }, foot: { front: -5.95, back: -16.5 }, front: { a: 172.88, half: 5.5, foot: 8.35, clip: 11.6, y: 13.7, tip: -4.4 },
  bays: [[[169.8, -2.9], [170.45, -2.0], [172.35, -2.0], [173.0, -2.9]], [[173.95, -2.9], [174.6, -2.0], [176.75, -2.0], [177.45, -2.9]]] as readonly (readonly AB[])[], bayTop: 4.75,
  loggia: { a1: 180.3, b0: -6.5, b1: -3.1, floor: 1.2, panel: 4.65, sill: 5.7, top: 7.55 }, porch: { a0: 166.98, a1: 169.6, b: -0.35, floor: 1.4, beam: 4.45 }, lean: { a0: 168.0, a1: 175.4, b: -20.3, top: 3.1 }, oriel: [[180.5, -11.35], [181.05, -11.9], [181.05, -13.95], [180.5, -14.5]] as readonly AB[],
} as const;
export const NO_49: House = {
  osm: 'w103096646', centre: [-120.02227, 727.70788], row: CECIL,
  pieces: [
    ...H49.bays.map((q) => bay(H49.bayTop, q, H49.wall)), box(H49.a0, H49.joint - 0.3, H49.a1, H49.wall, H49.eave - 0.1), box(H49.a0, H49.back, H49.end, H49.joint, H49.eave - 0.1), box(H49.lean.a0, H49.lean.b, H49.lean.a1, H49.back + 0.2, H49.lean.top),
    low(H49.a1 - 0.2, H49.loggia.b0 - 0.1, H49.loggia.a1, H49.loggia.b1), low(178.5, -3.2, 179.7, -1.85), low(H49.porch.a0, H49.wall - 0.1, H49.porch.a1, H49.porch.b), low(167.55, -0.5, 168.5, 1.0), low(H49.lean.a1 - 0.1, H49.lean.b, 178.8, H49.back + 0.2),
  ],
};

export interface Duplex { osm: string; centre: House['centre']; a0: number; party: number; a1: number; wall: number; back: number; eave: number; ridge: { a0: number; a1: number; b: number; y: number }; wings: readonly { a0: number; a1: number; b: number; y: number }[]; yard: readonly Piece[] }
const duplex = (d: Duplex): House => ({ osm: d.osm, centre: d.centre, row: CECIL, pieces: [box(d.a0, d.back, d.a1, d.wall, d.eave - 0.15), ...d.wings.map((w) => box(w.a0, w.b, w.a1, d.back + 0.1, d.eave - 0.35)), ...d.yard] });
export const D17: Duplex = {
  osm: 'w804457428', centre: [35.00446, 680.5893], a0: 5.4, party: 12.1, a1: 19.7, wall: -0.35, back: -9.7, eave: 6.85, ridge: { a0: 9.6, a1: 15.3, b: -4.3, y: 9.75 }, wings: [{ a0: 5.5, a1: 10.8, b: -13.7, y: 9.0 }, { a0: 14.3, a1: 18.3, b: -13.0, y: 8.3 }],
  yard: [low(7.5, -0.5, 10.5, 0.25), low(17.85, -0.5, 18.85, 1.45), low(3.8, -5.95, 5.5, -4.65)],
};
export const D19: Duplex = {
  osm: 'w804457415', centre: [18.95905, 684.76544], a0: 21.8, party: 28.85, a1: 35.7, wall: -0.35, back: -9.7, eave: 6.75, ridge: { a0: 26.0, a1: 31.5, b: -4.3, y: 9.4 }, wings: [{ a0: 23.4, a1: 27.0, b: -12.8, y: 7.9 }, { a0: 30.4, a1: 34.2, b: -12.8, y: 7.9 }],
  yard: [low(23.6, -0.5, 24.6, 1.3), low(33.1, -0.5, 34.1, 1.3)],
};
export const D21: Duplex = {
  osm: 'w804457416', centre: [3.63035, 689.12975], a0: 37.7, party: 44.7, a1: 51.6, wall: -0.35, back: -9.8, eave: 6.75, ridge: { a0: 41.9, a1: 47.4, b: -4.3, y: 9.4 }, wings: [{ a0: 38.9, a1: 42.7, b: -12.8, y: 7.9 }, { a0: 47.7, a1: 51.6, b: -12.8, y: 7.9 }],
  yard: [low(38.6, -0.5, 39.6, 1.3), low(48.6, -0.5, 49.6, 1.5)],
};
export const NO_17 = duplex(D17), NO_19 = duplex(D19), NO_21 = duplex(D21);

export const HALL = { a0: 62.7, a1: 97, front: -4.6, back: -18.5, top: 14.55, tower: { a1: 99.7, b0: -16.1, b1: -11.8, top: 14.5 }, core: { a0: 62.7, a1: 66.0, b: -22.9 }, rear: { a1: 95, b: -22.6, top: 3.3 }, recess: { a0: 63.3, a1: 86.5, b: -6.1, y: 3.15 }, entry: { a0: 93.9, a1: 96.9, b: -7.2, y: 2.95 }, bands: [[3.57, 5.35], [7.05, 8.85], [10.6, 12.6]] } as const;
export const NO_25: House = {
  osm: 'w103096656', centre: [-27.95353, 707.03509], row: CECIL,
  pieces: [
    box(HALL.a0, HALL.back, HALL.a1, HALL.front, HALL.top), box(HALL.a1 - 0.2, HALL.tower.b0, HALL.tower.a1, HALL.tower.b1, HALL.tower.top), box(HALL.core.a0, HALL.core.b, HALL.core.a1, HALL.back + 0.2, HALL.top), box(HALL.core.a1, HALL.rear.b, HALL.rear.a1, HALL.back + 0.2, HALL.rear.top),
    low(94.0, -4.8, 96.8, -2.2),
  ],
};
export const LYCEUM = { a0: 100.3, a1: 112.8, front: -17.1, back: -53.2, top: 8.35 } as const;
export const NO_33: House = {
  osm: 'w103096652', centre: [-47.38283, 733.79351], row: CECIL,
  pieces: [box(LYCEUM.a0, LYCEUM.back, LYCEUM.a1, LYCEUM.front, LYCEUM.top), low(103.0, -17.3, 112.6, -15.0), low(104.6, -7.4, 107.4, -5.4)],
};
export const SHOP = { a0: 166.9, a1: 180.1, b0: -35.2, b1: -23.8, top: 6.25 } as const;
export const WORKSHOP: House = { osm: 'w103096655', centre: [-113.68333, 746.23413], row: CECIL, pieces: [box(SHOP.a0, SHOP.b0, SHOP.a1, SHOP.b1, SHOP.top), box(170.5, SHOP.b1 - 0.2, 179.0, -21.9, 2.95)] };

export const LANE: Record<'g37' | 'g39' | 'g41' | 'g43', Garage> = {
  g37: { osm: 'w103096650', centre: [-60.6, 732.95], row: CECIL, a0: 114.2, a1: 122.9, b0: -34.6, b1: -26.7, top: 3.75 },
  g39: { osm: 'w103096648', centre: [-71.32019, 736.50423], row: CECIL, a0: 125.0, a1: 134.7, b0: -34.4, b1: -27.9, top: 2.75 },
  g41: { osm: 'w1346514953', centre: [-81.26875, 739.66746], row: CECIL, a0: 135.2, a1: 145.2, b0: -34.1, b1: -28.9, top: 3.15 },
  g43: { osm: 'w1346514954', centre: [-92.02995, 741.82921], row: CECIL, a0: 146.0, a1: 156.5, b0: -34.2, b1: -27.0, top: 3.65 },
};
export { lone };
