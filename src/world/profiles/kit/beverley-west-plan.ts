import type { Slopes } from './baldwin-north-gables.ts';
import { rect, type AB, type House, type Piece, type Row } from './baldwin-north-plan.ts';
import { lone, type Garage } from './cecil-south-plan.ts';

export const BEVERLEY_W: Row = { deg: 105.9, origin: [27, 652] };
const box = (a0: number, b0: number, a1: number, b1: number, top: number): Piece => ({ outline: rect(a0, b0, a1, b1), top });
const low = (a0: number, b0: number, a1: number, b1: number): Piece => box(a0, b0, a1, b1, 0.1);
const shape = (top: number, ...outline: AB[]): Piece => ({ outline, top });

export const HALL = {
  a0: -0.6, a1: 18.3, b0: -30.5, b1: 0, roof: 9.3, crest: 10.05, sill: 4.35, ledge: [0.95, 1.98], out: 0.68, east: [-0.45, 5.8, 12.05, 18.15], south: [-0.15, -5.85, -11.85, -17.95, -24.05, -30.35],
  loft: { a0: 4.9, a1: 17.9, b0: -30.3, b1: -3.2, top: 11.6 }, stair: { floor: 2.0, b0: 0.7, b1: 2.5, a0: 2.95, a1: 6.05, n: 12, tread: 0.25 },
} as const;
export const NO_206: House = {
  osm: 'w23143847', centre: [9.69096, 647.27926], row: BEVERLEY_W,
  pieces: [
    shape(HALL.loft.top, [4.9, -30.3], [17.9, -30.3], [17.9, -3.2], [4.9, -2.7], [4.9, -5.8], [3.4, -5.8], [2.2, -11.8], [2.2, -17.9], [4.9, -17.9]), box(HALL.a0, HALL.b0, HALL.a1, HALL.b1, HALL.roof),
    low(-0.6, -0.1, 9.5, 2.75), low(-1.9, 0.6, -0.5, 6.6), low(9.3, 0.6, 10.6, 6.6), low(-3.9, -7.0, -2.5, -5.8), low(-4.0, -25.6, -2.6, -24.4),
  ],
};

export const H210 = { a0: 19.9, a1: 28.9, wall: 2.7, mid: -9.9, back: -21.2, eave: 9.5, wing: 10.25, c: 24.4, ridge: 13.45, cross: { b: -7.4, y: 12.7, f: -3.2, r: -10.4, foot: 9.5 }, floor: 1.35, oriels: [23.05, 26.3], arches: [21.55, 24.75, 27.45], way: { a0: 20.7, a1: 22.4, b: 1.3, clear: 3.86 } } as const;
export const NO_210: House = {
  osm: 'w198548346', centre: [11.17993, 630.83148], row: BEVERLEY_W,
  pieces: [
    box(H210.a0, H210.mid, H210.a1, H210.wall, H210.eave), box(H210.a0, H210.back, H210.a1, H210.mid + 0.1, H210.wing), box(20.6, -22.9, 25.2, H210.back + 0.1, 2.9), low(20.1, 2.6, 24.7, 6.6), low(27.0, 2.6, 28.8, 3.5),
  ],
  open: { at: [21.55, 2.0], clear: H210.way.clear, outline: rect(H210.way.a0, H210.way.b, H210.way.a1, H210.wall + 0.3) },
};

export const H214 = { a0: 30.9, a1: 38.3, wall: 1.85, back: -15.2, eave: 7.35, c: 34.6, ridge: 12.0, floor: 0.6, side: { b0: -11.2, b1: -5.4, ridge: 10.6 } } as const;
export const NO_214: House = {
  osm: 'w198548362', centre: [11.1108, 620.55897], row: BEVERLEY_W,
  pieces: [box(H214.a0, H214.back, H214.a1, H214.wall, H214.eave), box(31.3, -17.6, 35.2, H214.back + 0.1, 2.6), low(36.0, 1.7, 38.3, 4.1), low(36.5, 4.0, 37.8, 6.7), low(31.0, 1.7, 35.8, 2.7)],
};

export const H216 = {
  a0: 39.95, a1: 51.2, step: 43.35, wall: 2.2, wall1: 1.95, front: -4.6, tower: 8.95, top: 8.75, floor: 1.05, old: { a0: 42.4, a1: 51.1, c: 46.7, ridge: 12.2, eave: 8.55, b1: -3.4, cross: -13.9, back: -17.8 }, wing: { a0: 42.3, a1: 51.1, b: -24.3, top: 9.35 },
} as const;
export const NO_216: House = {
  osm: 'w431587393', centre: [4.19944, 610.85987], row: BEVERLEY_W,
  pieces: [
    box(H216.a0, -9.2, H216.step, H216.wall, H216.tower - 0.35), box(H216.step - 0.1, H216.front, H216.a1, H216.wall1, H216.top - 0.35), box(H216.step - 0.1, H216.old.back, H216.a1, H216.front + 0.1, H216.old.eave), box(40.1, H216.old.back, H216.step, -9.1, H216.old.eave),
    box(H216.wing.a0, H216.wing.b, H216.wing.a1, H216.old.back + 0.1, H216.wing.top), low(40.0, 2.1, 43.4, 5.0), low(43.4, 1.85, 51.4, 4.6), low(40.4, 4.9, 43.0, 6.9),
  ],
};

export interface Villa {
  a0: number; a1: number; rear: number; wall: number; step: number; back: number; eave: number; c: number; ridge: number; hip: number; cross: number; tail: number;
  front: { a: number; half: number; foot: number; y: number; w0: number; w1: number; face: number }; floor: number; bay: readonly AB[]; bayTop: number;
}
export const H218: Villa = {
  a0: 53.95, a1: 61.1, rear: 52.2, wall: -1.05, step: -10.5, back: -18.5, eave: 8.3, c: 57.0, ridge: 12.3, hip: -4.3, cross: -4.6, tail: -14,
  front: { a: 56.6, half: 2.15, foot: 8.35, y: 11.25, w0: 55.1, w1: 58.1, face: -0.45 }, floor: 0.75, bay: [[54.95, -0.45], [55.5, 0.25], [57.65, 0.25], [58.2, -0.45]], bayTop: 3.35,
};
export const H220: Villa = {
  a0: 63.2, a1: 71.05, rear: 61.9, wall: -0.95, step: -10.4, back: -18.2, eave: 8.3, c: 66.8, ridge: 12.3, hip: -4.3, cross: -4.6, tail: -14,
  front: { a: 66.6, half: 2.25, foot: 8.2, y: 11.05, w0: 64.75, w1: 68.45, face: -0.55 }, floor: 0.75, bay: [[64.95, -0.55], [65.6, 0.15], [67.45, 0.15], [68.1, -0.55]], bayTop: 3.75,
};
const villa = (h: Villa): Piece[] => [
  shape(h.bayTop, ...h.bay, [h.bay[3]![0], h.front.face - 0.5], [h.bay[0]![0], h.front.face - 0.5]), box(h.front.w0, h.wall - 0.6, h.front.w1, h.front.face, h.eave), box(h.a0, h.step, h.a1, h.wall, h.eave), box(h.rear, h.back, h.a1, h.step + 0.1, h.eave),
];
export const NO_218: House = { osm: 'w431587394', centre: [1.44968, 599.87734], row: BEVERLEY_W, pieces: [...villa(H218), box(54.6, -23.7, 60.2, H218.back + 0.1, 3.45), low(57.9, -1.15, 60.8, 2.6), low(58.9, 2.5, 60.3, 6.5), low(53.9, -0.5, 57.95, 2.75)] };
export const NO_220: House = { osm: 'w431587396', centre: [-0.8249, 590.3615], row: BEVERLEY_W, pieces: [...villa(H220), box(66.8, -21.8, 70.5, H220.back + 0.1, 5.6), low(68.75, -1.05, 71.0, 2.9), low(69.2, 2.8, 70.6, 6.3), low(63.4, -0.6, 68.4, 1.4)] };

export interface Half {
  k: 1 | -1; party: number; end: number; c: number; wall: number; back: number; bay: readonly AB[]; eave: { b: number; y: number }; deck: { b: number; y: number }; gable: { half: number; foot: number; y: number; over: number }; floor: number;
}
const mirror = (party: number, q: readonly AB[]): AB[] => q.map(([a, b]): AB => [2 * party - a, b]).reverse();
const pair = (party: number, ends: readonly [number, number], bay: readonly AB[], h: Omit<Half, 'k' | 'party' | 'end' | 'c' | 'bay'>): readonly [Half, Half] => {
  const c = (bay[1]![0] + bay[2]![0]) / 2;
  return [{ ...h, k: -1, party, end: ends[0], c, bay }, { ...h, k: 1, party, end: ends[1], c: 2 * party - c, bay: mirror(party, bay) }];
};
export const [H222, H224] = pair(78.6, [72.1, 84.95], [[72.25, -2.3], [73.75, -0.55], [75.6, -0.55], [76.95, -2.3]], {
  wall: -2.3, back: -12.8, eave: { b: -1.95, y: 8.4 }, deck: { b: -5.8, y: 11.85 }, gable: { half: 2.6, foot: 7.7, y: 12.05, over: 0.95 }, floor: 0.9,
});
export const [H226, H228] = pair(93.85, [87.4, 100.4], [[87.65, -2.3], [88.4, -1.05], [90.8, -1.05], [92.0, -2.3]], {
  wall: -2.3, back: -12.9, eave: { b: -1.95, y: 8.4 }, deck: { b: -5.5, y: 11.35 }, gable: { half: 2.3, foot: 8.2, y: 11.8, over: 0.75 }, floor: 0.95,
});
const half = (h: Half, wing: Piece): Piece[] => {
  const top = h.gable.foot - 0.05, [q0, , , q3] = h.bay as readonly [AB, AB, AB, AB], [p, q] = h.k > 0 ? [h.party, h.end] : [h.end, h.party];
  return [shape(top, ...h.bay, [q3[0], h.wall - 0.6], [q0[0], h.wall - 0.6]), box(p, h.back, q, h.wall, top), wing];
};
export const NO_222: House = { osm: 'w431777918', centre: [-2.48035, 582.01846], row: BEVERLEY_W, pieces: [...half(H222, box(72.1, -17.8, 78.6, H222.back + 0.1, 7.4)), low(76.7, -2.4, 78.6, 1.5), low(76.9, 1.4, 78.2, 6.0), low(72.6, -0.6, 76.0, 1.8)] };
export const NO_224: House = { osm: 'w431777919', centre: [-4.32141, 575.83194], row: BEVERLEY_W, pieces: [...half(H224, box(78.6, -17.9, 84.95, H224.back + 0.1, 7.4)), low(78.6, -2.4, 80.7, 1.2), low(79.0, 1.1, 80.4, 6.0), low(81.2, -0.6, 84.8, 1.8)] };
export const NO_226: House = { osm: 'w431777920', centre: [-9.64385, 568.01092], row: BEVERLEY_W, pieces: [...half(H226, box(87.8, -20.3, 93.85, H226.back + 0.1, 8.4)), low(91.9, -2.4, 95.7, 2.9), low(92.6, 2.8, 95.2, 5.8), low(87.4, -1.1, 91.9, 1.6)] };
export const NO_228: House = { osm: 'w431587395', centre: [-11.30139, 561.66799], row: BEVERLEY_W, pieces: [...half(H228, box(93.85, -20.3, 100.4, H228.back + 0.1, 8.2)), low(95.7, -2.4, 97.4, 1.2)] };

export const H230 = {
  a0: 105.35, a1: 114.85, wall: 0.55, back: -15.3, top: 6.55, eave: { a0: 104.4, a1: 115.9, b0: -16.3, b1: 1.45, y: 6.85 }, ridge: { a: 110.1, b0: -10.5, b1: -3.6, y: 10.3 }, bow: [[105.6, 0.55], [106.35, 1.3], [107.45, 1.62], [108.55, 1.3], [109.3, 0.55]] as readonly AB[],
  porch: { a0: 109.55, a1: 114.85, b: 3.25, top: 3.3, eave: 3.42, ridge: 4.5 }, floor: 0.78,
} as const;
export const NO_230: House = {
  osm: 'w198548644', centre: [-9.53593, 547.54609], row: BEVERLEY_W,
  pieces: [
    shape(H230.top, ...H230.bow, [109.3, 0.0], [105.6, 0.0]), box(H230.a0, H230.back, H230.a1, H230.wall, H230.top), box(H230.porch.a0, 0.45, H230.porch.a1, H230.porch.b, H230.porch.top), low(111.3, 3.15, 113.6, 4.9), low(111.7, 4.8, 113.2, 5.7), low(104.8, 1.5, 111.2, 5.1),
  ],
};

export const GARAGE_230: Garage = { osm: 'w431777922', centre: [-30.22487, 556.96028], row: BEVERLEY_W, a0: 102.3, a1: 111.85, b0: -32.45, b1: -25.6, top: 3.2 };
export const NO_GARAGE_230: House = lone(GARAGE_230);

export const villaSlopes = (h: Villa): Slopes => ({ front: [h.wall + 0.35, h.eave], back: [h.back - 0.35, h.eave], ridge: [h.hip, h.ridge] });
