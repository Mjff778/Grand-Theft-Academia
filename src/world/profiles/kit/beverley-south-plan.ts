import { rect, type AB, type House, type Piece } from './baldwin-north-plan.ts';
import { BEVERLEY_W } from './beverley-west-plan.ts';
import { lone, type Garage } from './cecil-south-plan.ts';

const box = (a0: number, b0: number, a1: number, b1: number, top: number): Piece => ({ outline: rect(a0, b0, a1, b1), top });
const low = (a0: number, b0: number, a1: number, b1: number): Piece => box(a0, b0, a1, b1, 0.1);
const shape = (top: number, ...outline: AB[]): Piece => ({ outline, top });

export const H202 = { a0: -49.2, a1: -40.3, wall: 1.25, back: -14.9, top: 9.55, wing: { b: -17.4, top: 7.0 }, eave: { a0: -50.0, a1: -39.5, b0: -15.7, b1: 2.05, y: 9.75 }, ridge: { a: -44.75, b0: -11.2, b1: -3.4, y: 11.7 }, porch: { a0: -49.3, a1: -40.5, b: 3.1, floor: 1.22 } } as const;
export const NO_202: House = {
  osm: 'w132598573', centre: [31.6, 697.05], row: BEVERLEY_W,
  pieces: [box(H202.a0, H202.back, H202.a1, H202.wall, H202.top), box(H202.a0, H202.wing.b, H202.a1, H202.back + 0.1, H202.wing.top), box(H202.porch.a0, H202.wall - 0.1, H202.porch.a1, H202.porch.b, H202.porch.floor - 0.06), low(-44.0, 3.0, -42.4, 7.3), low(-49.2, 3.0, -44.1, 7.3), low(-42.3, 3.0, -40.6, 7.3)],
};

export const H200 = {
  a0: -59.0, bay: -56.15, a1: -50.1, wall: 1.35, porch: 1.1, inner: -0.9, back: -13.4, tower: 10.6, eave: 7.6, deck: 4.05, floor: 0.75, gable: { a: -53.1, half: 3.35, foot: 10.95, y: 14.3 }, main: { front: [2.0, 7.7], back: [-14.7, 8.35], ridge: [-9.0, 14.0] },
  wing: { a0: -57.5, a1: -51.2, b: -18.1, eave: 8.3, ridge: 12.1 }, way: { a0: -58.88, a1: -56.4, b: -0.9, clear: 3.55 },
} as const;
export const NO_200: House = {
  osm: 'w132598576', centre: [33.89787, 706.62072], row: BEVERLEY_W,
  pieces: [
    box(H200.bay, H200.main.ridge[0], H200.a1, H200.wall, H200.tower), box(H200.a0, H200.back, H200.a1, H200.inner, H200.eave), box(H200.a0, H200.inner - 0.1, H200.bay, H200.porch, H200.deck), box(H200.wing.a0, H200.wing.b, H200.wing.a1, H200.back + 0.1, H200.wing.eave),
    low(-57.7, 1.0, -56.2, 7.3), low(-56.1, 1.3, -50.2, 7.3), low(-59.0, 1.0, -57.8, 7.3),
  ],
  open: { at: [-57.6, 0.6], clear: H200.way.clear, outline: rect(H200.way.a0, H200.way.b, H200.way.a1, H200.porch + 0.3) },
};

export const H198 = {
  a0: -70.4, a1: -60.3, wall: 1.3, back: -15.2, eave: 7.7, wing: { a1: -62.5, b: -18.2, top: 5.6 }, roof: { a0: -70.8, a1: -60.0, b0: -15.6, b1: 1.85, y: 7.95, a: -65.6, r0: -11.5, r1: -3.9, top: 13.0 }, cross: { b: -8.0, half: 4.0, foot: 7.95, y: 12.3 },
  turret: { a: -69.0, b: 0.85, r: 1.3, foot: 3.95, top: 10.05 }, gable: { a: -62.4, half: 2.55, foot: 8.05, y: 10.8 }, way: { a0: -69.7, a1: -65.35, b: -0.9, clear: 3.3 }, floor: 0.75,
} as const;
export const NO_198: House = {
  osm: 'w132598577', centre: [37.14988, 716.94634], row: BEVERLEY_W,
  pieces: [box(H198.a0, H198.back, H198.a1, H198.wall, H198.eave), box(H198.a0, H198.wing.b, H198.wing.a1, H198.back + 0.1, H198.wing.top), low(-67.3, 1.2, -65.3, 7.3), low(-70.3, 1.2, -67.4, 7.3), low(-65.2, 1.2, -60.4, 7.3)],
  open: { at: [-66.4, 0.6], clear: H198.way.clear, outline: rect(H198.way.a0, H198.way.b, H198.way.a1, H198.wall + 0.3) },
};

export const H196 = {
  a0: -80.6, a1: -72.6, wall: 1.45, back: -13.6, eave: 7.75, c: -76.65, half: 4.15, foot: 7.85, ridge: 12.25, over: 2.1, cross: { b: -9.0, half: 4.7, foot: 7.85, y: 12.9 }, wing: { a0: -80.2, a1: -73.6, b: -18.9, top: 6.3 }, way: { a0: -79.6, a1: -78.05, b: -0.2, clear: 3.08 }, floor: 0.95,
} as const;
export const NO_196: House = {
  osm: 'w132598575', centre: [39.71231, 727.93298], row: BEVERLEY_W,
  pieces: [box(H196.a0, H196.back, H196.a1, H196.wall, H196.eave), box(H196.wing.a0, H196.wing.b, H196.wing.a1, H196.back + 0.17, H196.wing.top), low(-80.1, 1.3, -77.7, 7.3), low(-77.6, 1.3, -72.8, 7.3)],
  open: { at: [-78.8, 0.9], clear: H196.way.clear, outline: rect(H196.way.a0, H196.way.b, H196.way.a1, H196.wall + 0.3) },
};

export const GARAGE_196: Garage = { osm: 'w1494114896', centre: [15.39318, 734.72934], row: BEVERLEY_W, a0: -81.2, a1: -71.8, b0: -38.5, b1: -29.3, top: 3.3 };
export const NO_GARAGE_196: House = lone(GARAGE_196);

export const H186 = {
  a0: -137.9, a1: -120.1, b0: -16.3, b1: 0.2, set: 0.25, brick: 9.45, cornice: 10.42, head: 12.55, top: 13.35, east: [-130.75, -127.05], south: [-10.2, -5.9], floor: 1.05, door: -128.6,
  bays: [-12.15, -3.95], bay: { half: 1.85, front: 1.0, out: 1.1, top: 4.35 }, wing: { a0: -137.6, a1: -130.6, b0: -22.5, brick: 7.85, cornice: 8.75, head: 10.75, top: 11.4 }, flat: { a1: -123.9, b0: -22.2, top: 8.45 },
  north: { a1: -117.4, b0: -7.2, b1: -2.8, top: 8.5 }, stoop: { a1: -117.2, b0: -11.5, b1: -8.1, top: 2.95 }, side: { a0: -141.6, b0: -17.8, b1: -15.3, top: 2.9 }, fence: { b: 6.6, a: -141.0, north: -118.5 },
} as const;
const G = H186;
export const ROUND_186: readonly AB[] = [
  [G.a0, G.b0], [G.a0, G.south[0]], [G.a0 + G.set, G.south[0]], [G.a0 + G.set, G.south[1]], [G.a0, G.south[1]], [G.a0, G.b1], [G.east[0], G.b1], [G.east[0], G.b1 - G.set], [G.east[1], G.b1 - G.set], [G.east[1], G.b1], [G.a1, G.b1], [G.a1, G.b0],
];
export const bay186 = (c: number): AB[] => [[G.a0, c - G.bay.half], [G.a0 - G.bay.out, c - G.bay.front], [G.a0 - G.bay.out, c + G.bay.front], [G.a0, c + G.bay.half]];
export const NO_186: House = {
  osm: 'w267070540', centre: [52.39124, 779.0071], row: BEVERLEY_W,
  pieces: [
    { outline: [...ROUND_186].reverse(), top: G.brick }, box(G.wing.a0, G.wing.b0, G.wing.a1, G.b0 + 0.1, G.wing.brick), box(G.wing.a1 - 0.1, G.flat.b0, G.flat.a1, G.b0 + 0.1, G.flat.top), box(G.a1 - 0.1, G.north.b0, G.north.a1, G.north.b1, G.north.top), box(G.side.a0, G.side.b0, G.a0 + 0.1, G.side.b1, G.side.top),
    ...G.bays.map((c): Piece => ({ outline: [...bay186(c), [G.a0 + 0.3, c + G.bay.half], [G.a0 + 0.3, c - G.bay.half]].reverse() as AB[], top: G.bay.top })),
    low(-129.8, 0.0, -127.4, 9.0), low(G.fence.a - 0.3, G.side.b1, G.fence.a + 0.3, 6.9), low(G.fence.a + 0.2, 6.3, -129.7, 6.9), low(-127.5, 6.3, -118.2, 6.9), low(-118.8, G.north.b1 - 0.1, -118.2, 6.4), low(G.a1 - 0.1, G.stoop.b0, G.stoop.a1, G.stoop.b1), low(-141.7, -22.7, -137.5, -17.7), low(-117.3, -20.0, -116.7, -7.1), low(-120.2, -12.6, -117.2, -11.4),
    low(-140.65, 0.3, -129.9, 6.2), low(-127.3, 0.3, -118.9, 6.2), low(-140.65, -15.2, -139.1, 0.2),
  ],
};

export const SCHOOL = {
  wing: { top: 3.85, a0: -108, a1: -81.7, b: 1.2, ridge: { a: -98.0, y: 5.9, foot: -90.9, south: -99.1, b0: -29.6 } }, hall: { a0: -123.8, a1: -93.5, b0: -50.9, b1: -32.3, top: 5.2 }, gym: { a0: -111.2, a1: -87.0, b0: -67.1, b1: -50.4, top: 10.6 },
  south: { a: -129.5, b0: -70.1, b1: -61.3, top: 8.4 }, mid: { a0: -121.4, b1: -50.8, top: 8.0 }, entry: { a: -126.6, top: 4.35 }, sign: { a: -128.8, b0: -50.8, b1: -40.3, top: 4.35 }, dock: { a: -131.9, b0: -69.6, b1: -50.75, y: 0.95 }, hut: { a0: -140.6, a1: -138.4, b0: -37.9, b1: -34.2, top: 2.45 },
  mural: { a: -135.6, b0: -50.3, b1: -38.0 }, pavilion: [-111.2, -25.6], swings: [-125.5, -25.7], tower: [-111.7, -12.0], fence: 7.2,
  curve: [[-124.0, -40.0], [-128.9, -39.6], [-129.2, -34.1], [-130.7, -30.3], [-134.6, -26.9], [-141.1, -24.3]], kerb: [[-135.6, -38.0], [-136.6, -34.9], [-139.4, -32.6]],
} as const;
const C = SCHOOL;
const strip = (p: AB, q: AB, w = 0.6): Piece => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = ((q[0] - p[0]) / l) * (w / 2), v = ((q[1] - p[1]) / l) * (w / 2); return shape(0.1, [p[0] - v, p[1] + u], [p[0] + v, p[1] - u], [q[0] + v, q[1] - u], [q[0] - v, q[1] + u]); };
const round = (a: number, b: number, r: number, n = 8): Piece => shape(0.1, ...Array.from({ length: n }, (_, i): AB => [a + r * Math.cos(((i + 0.5) * 2 * Math.PI) / n), b + r * Math.sin(((i + 0.5) * 2 * Math.PI) / n)]));
export const NO_SCHOOL: House = {
  osm: 'w19854467', centre: [17.78934, 761.85729], row: BEVERLEY_W,
  pieces: [
    box(-114.6, C.south.b1, -111.1, -56.6, 11.1), box(C.gym.a0, C.gym.b0, C.gym.a1, C.gym.b1, C.gym.top), box(C.south.a, C.south.b0, C.gym.a0 + 0.1, C.south.b1, C.south.top), box(C.mid.a0, C.south.b1 - 0.1, C.gym.a0 + 0.1, C.mid.b1, C.mid.top), box(-90.0, -49.9, -83.9, -41.5, 5.4), box(C.hall.a0, C.hall.b0, C.hall.a1, C.hall.b1, C.hall.top),
    box(C.entry.a, C.south.b1 - 0.1, C.mid.a0 + 0.1, -50.7, C.entry.top), box(C.sign.a, C.sign.b0, C.hall.a0 + 0.1, C.sign.b1, C.sign.top), shape(4.4, [-93.6, -50.45], [-83.75, -50.45], [-83.75, -38.6], [-81.4, -38.6], [-81.4, -32.2], [-93.6, -32.2]),
    shape(C.wing.top, [-105.4, -32.4], [-81.4, -32.4], [-81.4, -25.5], [-84.9, -25.5], [-84.9, -13.9], [-81.7, -13.9], [-81.7, C.wing.b], [-108, C.wing.b], [-108, -5.95], [-105.4, -5.95]), box(C.hut.a0, C.hut.b0, C.hut.a1, C.hut.b1, C.hut.top), box(C.dock.a, C.dock.b0, C.entry.a + 0.1, C.dock.b1, C.dock.y),
    low(-98.6, 1.1, -95.6, 3.9), low(-112.5, 3.8, -92.0, 5.8), low(-109.6, 5.7, -107.8, 8.4), low(-118.0, 6.9, -109.7, 7.5), low(-107.7, 6.9, -81.9, 7.5), box(-104.5, 1.5, -98.5, 2.9, 0.2),
    round(C.pavilion[0], C.pavilion[1], 3.4), round(C.swings[0], C.swings[1], 4.1, 12), round(C.tower[0], C.tower[1], 2.6), strip([C.mural.a, C.mural.b0], [C.mural.a, C.mural.b1]), ...C.curve.slice(2).map((q, i) => strip(C.curve[i + 1]!, q)), strip(C.curve[0], C.curve[1]), ...C.kerb.slice(1).map((q, i) => strip(C.kerb[i]!, q)), low(-140.2, -53.8, -131.8, -50.5),
    low(-95.3, 1.3, -82.0, 3.7), low(-91.8, 3.8, -82.0, 6.8), low(-107.6, 5.9, -92.0, 6.8), low(-117.9, 3.9, -112.6, 6.8),
  ],
};
