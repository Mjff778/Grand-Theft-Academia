import { rect, type AB, type House, type Piece, type Row } from './baldwin-north-plan.ts';
import { H568 } from './spadina-crescent-plan.ts';

const low = 0.1;
const walk = (a0: number, b0: number, a1: number, b1: number): Piece => ({ outline: rect(a0, b0, a1, b1), top: low });
const back = (q: readonly AB[]): AB[] => [...q].reverse();

export const RN: Row = { deg: 106.5, origin: [-466, 229.9] };
export const WALL = -1.5, FACE = -0.55;
export interface BayHouse {
  a0: number; a1: number; bay: readonly [number, number, number, number]; eave: number; floor: number;
  roof: { front: readonly [number, number]; back: readonly [number, number]; ridge: readonly [number, number] };
  gable: { a: number; half: number; y: number; foot: number };
  wing?: { b: number; ridge: number; eave: number };
}
const high = { front: [-1.05, 8.0], back: [-10.4, 8.0], ridge: [-5.75, 12.05] } as const, wing = { b: -14.45, ridge: 10.1, eave: 7.95 } as const;
const pairRoof = { front: [-1.05, 8.3], back: [-13.75, 9.2], ridge: [-6.1, 11.9] } as const;
export const H592: BayHouse = { a0: 26.5, a1: 33.0, bay: [29.1, 30.1, 31.7, 32.6], eave: 8, floor: 1.05, roof: high, gable: { a: 30.9, half: 1.95, y: 12.1, foot: 7.9 }, wing };
export const H590: BayHouse = { a0: 19.95, a1: 26.0, bay: [22.05, 22.95, 24.55, 25.45], eave: 8, floor: 1.0, roof: high, gable: { a: 23.75, half: 1.95, y: 12.1, foot: 7.9 }, wing: { ...wing, b: -14.3 } };
export const H588: BayHouse = { a0: 12.87, a1: 19.5, bay: [15.1, 16.0, 17.55, 18.45], eave: 8, floor: 0.9, roof: high, gable: { a: 16.77, half: 1.98, y: 12.1, foot: 7.85 }, wing };
export const H586: BayHouse = { a0: 6.25, a1: 12.7, bay: [8.6, 9.5, 11.1, 12.0], eave: 8, floor: 1.0, roof: high, gable: { a: 10.3, half: 1.95, y: 12.0, foot: 7.9 }, wing };
export const H584: BayHouse = { a0: 0, a1: 6.05, bay: [2.3, 3.15, 4.75, 5.6], eave: 8.3, floor: 1.2, roof: pairRoof, gable: { a: 3.95, half: 1.9, y: 12.0, foot: 8.35 } };
export const H582: BayHouse = { a0: -5.95, a1: 0, bay: [-5.5, -4.65, -3.05, -2.2], eave: 8.3, floor: 1.2, roof: pairRoof, gable: { a: -3.85, half: 1.9, y: 12.0, foot: 8.35 } };
export const bayPath = (h: BayHouse): AB[] => [[h.bay[0], WALL], [h.bay[1], FACE], [h.bay[2], FACE], [h.bay[3], WALL]];
const bayHouse = (h: BayHouse, depth: number): Piece[] => [
  { outline: back([[h.bay[0], WALL - 0.8], ...bayPath(h), [h.bay[3], WALL - 0.8]]), top: h.eave - 0.05 }, { outline: rect(h.a0, depth, h.a1, WALL), top: h.eave - 0.1 },
];

export const TAIL_592 = { a0: 26.7, a1: 31.8, b: -19.7, eave: 7.1, ridge: 8.3 } as const, TAIL_588 = { a0: 13.3, a1: 18.05, b: -19.8, eave: 6.9, ridge: 8.35 } as const;
export const TAIL_590 = { a0: 20.0, a1: 24.7, b: -19.85, top: 7.2, end: -22.5, low: 3.2 } as const, TAIL_586 = { a0: 6.6, a1: 11.55, b: -19.85, top: 7.1 } as const;
export const FLAT_584 = { step: -13.6, b: -21.2, top: 7.75, end: -24.5, low: 3.7 } as const, FLAT_582 = { step: -13.6, b: -21.0, top: 7.75 } as const;
export const PORCH_592 = { a: 33.2, b0: -19.4, b1: -15.0, floor: 0.6, eave: 3.3, top: 4.2 } as const;
export const NO_592: House = {
  osm: 'w108403349', centre: [-483.61269, 203.98725], row: RN,
  pieces: [...bayHouse(H592, -14.5), { outline: rect(TAIL_592.a0, TAIL_592.b, TAIL_592.a1, -14.2), top: TAIL_592.eave - 0.05 }, walk(27.0, 1.4, 28.6, 6.65), walk(31.0, 3.7, 32.0, 4.5), walk(33.9, 3.4, 34.8, 4.2), walk(34.0, -4.4, 34.9, -3.5), walk(34.0, -10.6, 34.9, -9.7), walk(34.0, -17.2, 34.9, -16.4)],
};
export const NO_590: House = {
  osm: 'w108403338', centre: [-482.91896, 211.10491], row: RN,
  pieces: [...bayHouse(H590, -14.3), { outline: rect(TAIL_590.a0, TAIL_590.b, TAIL_590.a1, -14.0), top: TAIL_590.top }, { outline: rect(20.45, TAIL_590.end, 24.7, TAIL_590.b + 0.3), top: TAIL_590.low }, walk(20.4, 1.6, 21.9, 6.75), walk(24.0, 3.7, 25.0, 4.5)],
};
export const NO_588: House = {
  osm: 'w108403336', centre: [-479.6661, 217.0878], row: RN,
  pieces: [...bayHouse(H588, -14.45), { outline: rect(TAIL_588.a0, TAIL_588.b, TAIL_588.a1, -14.2), top: TAIL_588.eave - 0.05 }, walk(13.3, 1.5, 14.7, 6.75), walk(17.2, 3.7, 18.1, 4.5)],
};
export const NO_586: House = {
  osm: 'w108403345', centre: [-477.89307, 223.57805], row: RN,
  pieces: [...bayHouse(H586, -14.5), { outline: rect(TAIL_586.a0, TAIL_586.b, TAIL_586.a1, -14.2), top: TAIL_586.top }, walk(6.9, 1.6, 8.4, 6.75), walk(10.6, 3.7, 11.6, 4.5)],
};
export const NO_584: House = {
  osm: 'w108403346', centre: [-478.64603, 230.48399], row: RN,
  pieces: [...bayHouse(H584, FLAT_584.step), { outline: rect(0, FLAT_584.b, 6.05, FLAT_584.step + 0.3), top: FLAT_584.top }, { outline: rect(0, FLAT_584.end, 6.05, FLAT_584.b + 0.3), top: FLAT_584.low }, walk(0.35, 2.0, 2.2, 6.75), walk(4.0, 3.7, 5.0, 4.5)],
};
export const NO_582: House = {
  osm: 'w1346451433', centre: [-475.20714, 235.71654], row: RN,
  pieces: [...bayHouse(H582, FLAT_582.step), { outline: rect(-5.95, FLAT_582.b, 0, FLAT_582.step + 0.3), top: FLAT_582.top }, walk(-2.0, 2.0, 0.3, 6.75), walk(-4.8, 3.7, -3.8, 4.5)],
};

export const H580 = {
  a0: -12.95, a1: -6.75, wall: -2.3, back: -9.6, eave: 7.0, ridge: { b: -5.4, y: 10.4 }, gable: { a: -10.55, half: 2.55, y: 10.5, foot: 6.95 }, floor: 0.55, porch: { a0: -12.45, mid: -8.95, a1: -6.8, b: 0, deck: 3.85 },
  oriel: { a0: -8.95, a1: -6.8, y0: 3.85, y1: 5.9, peak: 6.75 }, wing: { a0: -11.25, a1: -6.75, b: -20.95, eave: 6.3, ridge: 7.6 }, shed: { b: -24.9, top: 3.7 },
} as const;
export const NO_580: House = {
  osm: 'w108403340', centre: [-473.58088, 242.17571], row: RN, pieces: [
    { outline: rect(H580.oriel.a0, H580.wall - 0.3, H580.oriel.a1, -0.05), top: 5.95 }, { outline: rect(H580.a0, H580.back, H580.a1, H580.wall), top: H580.eave - 0.05 }, { outline: rect(H580.a0, -12.05, H580.a1, H580.back + 0.3), top: 6.2 },
    { outline: rect(H580.wing.a0, H580.wing.b, H580.wing.a1, -11.8), top: H580.wing.eave - 0.05 }, { outline: rect(H580.wing.a0, H580.shed.b, H580.wing.a1, H580.wing.b + 0.3), top: H580.shed.top }, walk(-8.6, 1.0, -7.1, 6.6), walk(-11.6, 2.9, -10.6, 3.7),
  ],
  open: { at: [-7.9, -1.2], clear: H580.oriel.y0 - 0.3, outline: rect(H580.oriel.a0 - 0.3, H580.wall, H580.oriel.a1 + 0.3, 0.3) },
};

export const H578 = {
  a0: -25.05, a1: -14.05, front: -1.25, left: -1.85, right: -2.08, step: { a0: -23.75, a1: -15.1 }, back: -16.8, top: 8.9, gable: { a: -21.45, y: 12.5, left: { a: -25.45, y: 9.2 }, right: { a: -19.1, y: 10.95 } }, block: { a0: -19.2, a1: -16.35, b: -4.6, top: 11.0 }, attic: 10.0,
  cross: { b: -13.3, b0: -17.0, y: 12.4 }, floor: 1.35, porch: { a0: -18.35, a1: -14.3, b: 0.95, y0: 4.1, y1: 4.7 }, box: { a0: -22.75, a1: -19.75, b: -0.75, y0: 1.0, y1: 4.55 },
} as const;
export const NO_578: House = {
  osm: 'w108403327', centre: [-469.27213, 251.46064], row: RN, pieces: [
    { outline: rect(H578.block.a0, H578.block.b, H578.block.a1, H578.front), top: H578.block.top }, { outline: rect(H578.block.a0, -11.2, -14.9, -2.3), top: H578.attic + 0.9 },
    { outline: [[-26.15, H578.back], [H578.a1, H578.back], [H578.a1, H578.right], [H578.step.a1, H578.right], [H578.step.a1, H578.front], [H578.step.a0, H578.front], [H578.step.a0, H578.left], [H578.a0, H578.left], [H578.a0, -11.7], [-26.15, -11.7]], top: H578.top },
    walk(-21.6, 1.2, -20.0, 6.3), walk(-24.6, 1.4, -23.4, 2.3), walk(-16.8, 3.1, -15.8, 3.9),
  ],
};
export const COACH = { a0: -26.95, a1: -14.35, terrace: { b0: -22.38, b1: -16.8, top: 8.0 }, link: { a0: -20.33, b0: -37.0, top: 5.7 }, block: { b0: -44.8, b1: -37.0, a0: -27.05, top: 6.95 } } as const;
export const NO_COACH: House = {
  osm: 'w818073503', centre: [-490.15442, 257.31472], row: RN, pieces: [
    { outline: rect(COACH.a0, COACH.terrace.b0, COACH.a1, COACH.terrace.b1), top: COACH.terrace.top }, { outline: rect(COACH.block.a0, COACH.block.b0, COACH.a1, COACH.block.b1), top: COACH.block.top }, { outline: rect(COACH.link.a0, COACH.block.b1 - 0.3, COACH.a1, COACH.terrace.b0 + 0.3), top: COACH.link.top },
  ],
};

export const RT: Row = { deg: 104.3, origin: [-457.7, 264.6] };
export const T574 = {
  party: 0.15, end: 6.3, front: -0.6, back: -13.4, band: 7.85, gable: { d: 2.3, half: 4.45, y: 12.6, foot: 7.95 }, deck: { b0: -13.2, b1: -3.4, y: 12.35 }, side: { d: 7.4, b0: -13.35, b1: -5.1, eave: 7.95, ridge: 12.0 },
  rear: { b: -17.8, d: 5.75, top: 8.4 }, low: { b: -20.8, d: 4.75, top: 5.5 }, floor: 1.25, terrace: { a0: -3.95, a1: 4.4, b: 1.6 }, steps: { a0: -1.25, a1: 1.35 },
} as const;
const half = (k: 1 | -1, osm: string, centre: House['centre'], more: Piece[]): House => {
  const T = T574, r = (b0: number, d: number, b1: number): AB[] => (k > 0 ? rect(T.party, b0, T.party + d, b1) : rect(T.party - d, b0, T.party, b1));
  const p = T.party, side = k > 0 ? rect(p + T.end - 0.3, T.side.b0, p + T.side.d, T.side.b1) : rect(p - T.side.d, T.side.b0, p - T.end + 0.3, T.side.b1);
  return { osm, centre, row: RT, pieces: [{ outline: r(T.back, T.end, T.front), top: T.band }, { outline: side, top: T.side.eave - 0.05 }, { outline: r(T.rear.b, T.rear.d, T.back + 0.3), top: T.rear.top }, { outline: r(T.low.b, T.low.d, T.rear.b + 0.3), top: T.low.top }, ...more] };
};
export const NO_574 = half(1, 'w108403329', [-468.36957, 263.83488], [walk(0.15, 3.1, 1.3, 7.95), walk(4.9, 1.6, 5.9, 2.5)]);
export const NO_572 = half(-1, 'w1346451434', [-466.96766, 270.35713], [walk(-1.2, 3.1, 0.15, 8.0), walk(-5.4, 1.6, -4.4, 2.5)]);

export const H570 = {
  party: H568.party, north: 11.1, corner: [[9.55, 0], [11.1, -1.55]], back: H568.back, eave: H568.eave, arch: { a: 5.03, half: 1.4, spring: 2.45, top: 3.6, b: -1.7 }, floor: 1.15, rear: { a0: 3.4, a1: 10.7, b: -19.4, top: 8.0 }, low: { a0: 7.9, a1: 10.65, b: -22.9, top: 4.6 },
} as const;
const { arch: X, corner: C } = H570;
export const NO_570: House = {
  osm: 'w1346451435', centre: [-461.50405, 277.44888], row: { deg: 104.2, origin: [-449.4, 282.1] }, pieces: [
    { outline: rect(X.a - X.half, X.b, X.a + X.half, 0), top: H570.eave },
    { outline: [[H570.party, H570.back], [H570.north, H570.back], [H570.north, C[1][1]], [C[0][0], 0], [X.a + X.half, 0], [X.a + X.half, X.b], [X.a - X.half, X.b], [X.a - X.half, 0], [H570.party, 0]], top: H570.eave },
    { outline: rect(H570.rear.a0, H570.rear.b, H570.rear.a1, H570.back + 0.3), top: H570.rear.top }, { outline: rect(H570.low.a0, H570.low.b, H570.low.a1, H570.rear.b + 0.3), top: H570.low.top }, walk(4.0, 1.7, 6.1, 4.75), walk(8.2, 1.4, 9.2, 2.3),
  ],
  open: { at: [X.a, X.b / 2], clear: X.top, outline: rect(X.a - X.half - 0.05, X.b, X.a + X.half + 0.05, 0.3) },
};

export const G590 = { a0: 20.65, a1: 26.8, b0: -31.3, b1: -24.95, top: 3.3 } as const, G588 = { a0: 13.05, a1: 19.95, b0: -31.0, b1: -24.75, top: 2.95, screen: 4.7 } as const, G586 = { a0: 6.65, a1: 12.3, b0: -31.6, b1: -24.45, top: 2.9 } as const, S592 = { a0: 26.93, a1: 29.85, b0: -29.0, b1: -25.3, eave: 2.35, ridge: 3.15 } as const;
const box = (osm: string, centre: House['centre'], g: { a0: number; a1: number; b0: number; b1: number }, top: number): House => ({ osm, centre, row: RN, pieces: [{ outline: rect(g.a0, g.b0, g.a1, g.b1), top }] });
export const NO_G590 = box('w108403339', [-499.7, 215.15], G590, G590.top), NO_G588 = box('w108403342', [-497.4, 222], G588, G588.top), NO_G586 = box('w1346451436', [-495.57873, 228.78501], G586, G586.top), NO_S592 = box('w1346451437', [-500.1, 210.4], S592, S592.eave);
