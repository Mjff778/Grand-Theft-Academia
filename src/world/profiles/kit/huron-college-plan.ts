import type { Slopes } from './baldwin-north-gables.ts';
import { rect, type AB, type House, type Piece, type Row } from './baldwin-north-plan.ts';

const ORIGIN = [-146, 707] as const;
export const WEST: Row = { deg: 106.1, origin: ORIGIN }, EAST: Row = { deg: 286.9, origin: ORIGIN };
const box = (a0: number, b0: number, a1: number, b1: number, top: number): Piece => ({ outline: rect(a0, b0, a1, b1), top });
const low = (a0: number, b0: number, a1: number, b1: number): Piece => box(a0, b0, a1, b1, 0.1);
const shape = (top: number, ...outline: AB[]): Piece => ({ outline, top });

export const COTTAGES = { a0: 8.0, party: [14.75, 20.85, 26.95], a1: 33.0, wall: -8.45, back: -16.95, floor: 1.4, S: { front: [-8.1, 4.55], back: [-17.25, 4.4], ridge: [-12.6, 6.75] } as Slopes, wing: 3.7 } as const;
export const H152 = { a0: 33.0, a1: 39.2, wall: -8.45, back: -25.9, top: 7.45, floor: 1.25, split: 4.2 } as const;
export const NO_144: House = {
  osm: 'w804457336', centre: [-167.18774, 688.28775], row: WEST,
  pieces: [
    box(H152.a0, -15.3, H152.a1, H152.wall, H152.top), box(34.15, H152.back, H152.a1, -15.1, H152.top - 0.4), box(COTTAGES.a0, COTTAGES.back, COTTAGES.a1, COTTAGES.wall, 4.5),
    box(6.9, -20.6, 9.3, -16.8, 3.0), box(9.2, -24.05, 14.1, -16.8, COTTAGES.wing), box(15.7, -20.55, 19.35, -16.8, COTTAGES.wing), box(20.4, -20.65, 25.4, -16.8, COTTAGES.wing), box(26.5, -22.1, 31.65, -16.8, COTTAGES.wing),
    low(6.8, -13.4, 8.2, -9.6), low(16.6, -8.6, 18.7, -3.9), low(19.4, -7.0, 20.6, -5.8), low(12.6, -5.6, 14.0, -4.6), low(22.8, -8.6, 24.9, -3.9), low(28.3, -8.6, 31.4, -3.9), low(33.3, -8.6, 35.0, -3.7), low(36.0, -7.2, 37.4, -5.8), low(38.4, -5.9, 39.8, -4.9),
  ],
};
export const H154 = { a0: 40.6, a1: 46.45, wall: -8.95, back: -17.05, floor: 0.7, bay: [[42.85, -8.95], [43.6, -7.9], [45.2, -7.9], [45.95, -8.95]] as readonly AB[], gable: { a: 44.35, half: 1.95, foot: 8.2, y: 10.9 }, S: { front: [-8.6, 7.2], back: [-17.35, 7.1], ridge: [-12.8, 9.6] } as Slopes, porch: { a0: 40.45, a1: 43.0, b: -7.15 } } as const;
export const NO_154: House = {
  osm: 'w804457412', centre: [-173.89257, 670.12632], row: WEST,
  pieces: [
    shape(7.9, ...H154.bay, [45.95, -9.7], [42.85, -9.7]), box(H154.a0, H154.back, H154.a1, H154.wall, 7.1), box(40.6, -26.4, 44.9, -16.9, 6.0), low(H154.porch.a0, -9.1, H154.porch.a1, H154.porch.b), low(43.2, -8.1, 44.4, -3.7),
  ],
};
export const H156 = { a0: 48.15, a1: 55.65, wall: -8.1, back: -26.9, top: 8.75, bay: [[48.15, -8.0], [48.8, -7.35], [50.4, -7.35], [51.15, -8.1]] as readonly AB[], cant: [[53.65, -8.1], [55.65, -9.4]] as readonly AB[], floor: 0.2, roof: { eaves: [47.55, -27.5, 56.25, -6.9], y0: 8.75, deck: [50.1, -24.4, 53.8, -10.4], y1: 10.7 } } as const;
export const NO_156: House = {
  osm: 'w804457427', centre: [-176.97941, 661.98466], row: WEST,
  pieces: [shape(H156.top, ...H156.bay, ...H156.cant, [H156.a1, H156.back], [H156.a0, H156.back]), low(48.9, -7.5, 50.4, -3.9), low(53.2, -5.2, 54.6, -3.9)],
};
export const H160 = {
  a0: 61.5, a1: 73.1, wall: -8.55, back: -45.6, top: 13.0, floor: 0.7, base: 1.75, bays: [[[62.2, -8.55], [62.95, -7.6], [64.95, -7.6], [65.7, -8.55]], [[68.35, -8.55], [69.1, -7.6], [71.1, -7.6], [71.85, -8.55]]] as readonly (readonly AB[])[],
  loft: { a0: 67.0, b0: -44.2, a1: 72.9, b1: -20.6, top: 15.4 }, rear: { a0: 65.1, a1: 77.05, b0: -56.2, b1: -45.4, eave: 8.6, ridge: 11.4 },
} as const;
export const NO_160: House = {
  osm: 'w292084632', centre: [-196.10874, 650.46278], row: WEST,
  pieces: [
    box(H160.loft.a0, H160.loft.b0, H160.loft.a1, H160.loft.b1, H160.loft.top), ...H160.bays.map((q) => shape(H160.top, ...q, [q[3]![0], -9.4], [q[0]![0], -9.4])), box(H160.a0, H160.back, H160.a1, H160.wall, H160.top), box(H160.rear.a0, H160.rear.b0, H160.rear.a1, H160.rear.b1, H160.rear.eave),
    low(65.6, -8.8, 68.5, -3.4), low(71.6, -5.4, 73.4, -3.6),
  ],
};
export const H162 = { a0: 81.8, a1: 87.75, wall: -9.85, back: -38.1, top: 10.6, front: { b: -20.3, top: 12.6 }, porch: { a1: 83.0, b: -13.2, floor: 2.15, y: 4.9 }, bay: [[83.0, -9.85], [83.8, -8.85], [85.6, -8.85], [86.45, -9.85]] as readonly AB[], balcony: 8.15 } as const;
export const NO_162: House = {
  osm: 'w217103701', centre: [-192.58721, 632.18578], row: WEST,
  pieces: [
    shape(H162.balcony, ...H162.bay, [86.45, -10.6], [83.0, -10.6]), box(H162.porch.a1, H162.front.b, H162.a1, H162.wall, H162.top), box(H162.a0, H162.front.b, H162.porch.a1 + 0.2, H162.porch.b, H162.top), box(H162.a0, H162.back, H162.a1, H162.front.b + 0.2, H162.top),
    low(H162.a0, H162.porch.b - 0.1, H162.porch.a1 + 0.1, -7.2), low(81.8, -7.4, 83.2, -3.8),
  ],
};
export const RED_PAIR = {
  a0: 87.95, party: 93.5, a1: 99.2, wall: -10.0, back: -20.1, floor: 0.6, S: { front: [-9.65, 6.75], back: [-20.4, 6.6], ridge: [-15.0, 9.5] } as Slopes, porch: { a0: 90.9, a1: 98.95, b: -7.5, y: 3.3 },
  bays: [[[88.1, -10.0], [88.75, -8.95], [90.35, -8.95], [91.05, -10.0]], [[95.3, -10.0], [95.95, -8.75], [98.0, -8.75], [98.65, -10.0]]] as readonly (readonly AB[])[], gables: [{ a: 89.6, half: 1.85, foot: 7.0, y: 10.0 }, { a: 96.95, half: 2.0, foot: 7.0, y: 10.1 }],
} as const;
export const H168 = { a0: 99.25, a1: 106.15, wall: -9.45, back: -22, floor: 0.95, S: { front: [-9.1, 7.6], back: [-24.65, 7.0], ridge: [-15.8, 10.7] } as Slopes, bay: [[100.45, -9.45], [101.15, -8.65], [102.8, -8.65], [103.7, -9.45]] as readonly AB[], gable: { a: 102.15, half: 2.05, foot: 7.65, y: 10.85 }, porch: { a0: 99.85, a1: 106.35, b: -7.0, y: 3.75 } } as const;
export const NO_168: House = {
  osm: 'w804457343', centre: [-193.33235, 613.67897], row: WEST,
  pieces: [
    ...RED_PAIR.bays.map((q) => shape(6.9, ...q, [q[3]![0], -10.7], [q[0]![0], -10.7])), box(RED_PAIR.a0, RED_PAIR.back, RED_PAIR.a1, RED_PAIR.wall, 6.6), box(88.9, -30.2, 93.6, -19.9, 5.6), box(93.6, -29.05, 98.0, -19.9, 5.6),
    shape(7.5, ...H168.bay, [103.7, -10.1], [100.45, -10.1]), box(H168.a0, -24.35, H168.a1, H168.wall, 6.95), box(100.05, -30.35, H168.a1, -24.15, 5.2),
    low(RED_PAIR.porch.a0, -10.2, RED_PAIR.porch.a1, RED_PAIR.porch.b), low(92.2, -7.7, 95.0, -4.3), low(H168.porch.a0, -9.6, H168.porch.a1, H168.porch.b), low(103.9, -7.2, 106.2, -4.3), low(101.3, -7.2, 102.7, -5.5), low(96.9, -5.6, 98.2, -4.6),
  ],
};
export const H170 = { a0: 106.75, party: 111.9, a1: 117.2, wall: -9.2, back: -21.0, floor: 0.75, S: { front: [-8.85, 6.65], back: [-21.3, 6.5], ridge: [-15.4, 9.45] } as Slopes, gables: [{ a: 108.75, half: 1.5, foot: 6.75, y: 9.5 }, { a: 114.95, half: 1.55, foot: 6.75, y: 9.5 }], porch: { a0: 106.85, a1: 117.05, b: -6.95, y: 3.6 }, wing: { a0: 108.6, a1: 115.6, b: -28.9, eave: 5.0, ridge: 7.4 } } as const;
export const NO_170: House = {
  osm: 'w804457435', centre: [-194.40385, 604.61079], row: WEST,
  pieces: [box(H170.a0, H170.back, H170.a1, H170.wall, 6.5), box(H170.wing.a0, H170.wing.b, H170.wing.a1, H170.back + 0.2, H170.wing.eave), box(H170.a0, -29.55, 108.7, H170.back + 0.2, 3.0), low(H170.porch.a0, -9.4, H170.porch.a1, H170.porch.b), low(110.4, -7.2, 113.1, -4.0)],
};

export interface Gabled { a0: number; party?: number; a1: number; wall: number; S: Slopes; flat: number; rear: number; floor: number; porch: number; gables: readonly { a: number; half: number; foot: number; y: number }[] }
const core = (h: Gabled): Piece[] => [box(h.a0, h.S.back[0] + 0.2, h.a1, h.wall, Math.min(h.S.front[1], h.S.back[1]) - 0.1), box(h.a0, h.rear, h.a1, h.S.back[0] + 0.4, h.flat)];
export const H175 = { a0: -137.8, a1: -132.05, wall: -18.0, S: { front: [-17.6, 6.7], back: [-27.6, 6.2], ridge: [-22.8, 9.6] }, flat: 6.0, rear: -34.4, floor: 0.55, porch: -15.9, gables: [{ a: -134.05, half: 1.62, foot: 6.7, y: 9.95 }] } as const satisfies Gabled;
export const NO_175: House = { osm: 'w204343694', centre: [-159.6, 570.1], row: EAST, pieces: [...core(H175), box(-137.7, -37.3, -132.1, -34.2, 2.4), low(H175.a0, -18.2, H175.a1, H175.porch), low(-137.5, -16.1, -135.9, -9.6), low(-134.6, -13.6, -133.2, -12.8)] };
export const H173 = { a0: -128.3, a1: -121.55, wall: -18.6, eave: 7.75, slope: { front: [-18.2, 7.75], b: -20.3, y: 10.0 }, back: -34.3, top: 9.95, floor: 1.2, gable: { a: -126.75, half: 1.72, foot: 7.7, y: 10.45 }, dormer: { a0: -124.75, a1: -122.55, eave: 9.35, y: 10.3 }, porch: { a0: -125.35, a1: -122.35, b: -17.0 } } as const;
export const NO_173: House = { osm: 'w804457420', centre: [-156.35598, 580.14036], row: EAST, pieces: [box(H173.a0, -20.4, H173.a1, H173.wall, 7.65), box(H173.a0, H173.back, H173.a1, -20.2, H173.top), box(-127.4, -38.2, -122.0, -34.1, 2.9), low(-125.4, -18.8, -122.3, -9.5), low(-128.2, -18.8, -125.3, -17.4)] };
export const H171 = { a0: -120.6, party: -113.95, a1: -107.35, wall: -17.65, S: { front: [-17.25, 7.45], back: [-29.7, 7.25], ridge: [-23.4, 10.4] }, flat: 7.05, rear: -33.6, floor: 0.75, porch: -15.6, gables: [{ a: -117.05, half: 1.65, foot: 7.55, y: 10.7 }, { a: -111.4, half: 1.65, foot: 7.55, y: 10.6 }] } as const satisfies Gabled;
export const NO_171: House = { osm: 'w804457460', centre: [-155.07133, 590.91833], row: EAST, pieces: [...core(H171), box(-117.6, -35.3, -115.6, -33.4, 2.6), box(-112.0, -36.3, -108.4, -33.4, 3.0), low(H171.a0, -17.9, H171.a1, H171.porch), low(-115.4, -15.8, -112.5, -9.5), low(-119.9, -10.4, -118.9, -9.6), low(-108.6, -10.4, -107.6, -9.6)] };
export const H167 = { a0: -104.9, party: -98.35, a1: -91.75, wall: -18.5, S: { front: [-18.1, 6.9], back: [-29.6, 6.6], ridge: [-23.5, 9.6] }, flat: 6.3, rear: -33.3, floor: 0.12, porch: -16.0, gables: [{ a: -102.05, half: 1.65, foot: 7.0, y: 9.75 }, { a: -95.85, half: 1.6, foot: 7.0, y: 9.95 }] } as const satisfies Gabled;
export const NO_167: House = { osm: 'w804457453', centre: [-148.64616, 605.32505], row: EAST, pieces: [...core(H167), box(-103.4, -37.1, -96.6, -33.1, 3.0), box(-96.6, -38.2, -91.7, -33.1, 4.6), low(H167.a0, -18.7, H167.a1, H167.porch), low(-100.6, -16.2, -98.5, -9.5), low(-104.6, -10.6, -103.4, -9.6), low(-93.2, -10.6, -92.0, -9.6)] };
export const H163 = { a0: -90.3, party: -83.4, a1: -76.45, wall: -17.95, S: { front: [-17.55, 7.3], back: [-29.7, 7.0], ridge: [-23.4, 10.1] }, flat: 6.75, rear: -33.4, floor: 0.75, porch: -15.5, gables: [{ a: -86.45, half: 1.68, foot: 7.4, y: 10.1 }, { a: -80.35, half: 1.78, foot: 7.4, y: 10.55 }] } as const satisfies Gabled;
export const ROOM_163 = { a0: -90.0, a1: -85.75, b: -15.6, top: 4.05 } as const;
export const NO_163: House = { osm: 'w804457443', centre: [-145.9518, 620.13923], row: EAST, pieces: [box(ROOM_163.a0, -18.2, ROOM_163.a1, ROOM_163.b, ROOM_163.top), ...core(H163), box(-83.1, -37.5, -79.2, -33.2, 3.6), box(-89.6, -36.0, -84.4, -33.2, 3.2), low(-85.8, -18.2, H163.a1, H163.porch), low(-85.5, -15.7, -80.9, -9.5), low(-78.0, -10.6, -76.9, -9.6)] };
export const H159 = { a0: -74.95, party: -68.1, a1: -61.2, wall: -17.6, S: { front: [-17.2, 7.05], back: [-30.0, 6.5], ridge: [-23.8, 9.65] }, flat: 6.3, rear: -33.3, floor: 0.6, porch: -15.5, gables: [{ a: -70.75, half: 1.7, foot: 7.15, y: 9.8 }, { a: -64.95, half: 1.7, foot: 7.15, y: 9.75 }] } as const satisfies Gabled;
export const NO_159: House = { osm: 'w804457446', centre: [-141.65123, 634.64509], row: EAST, pieces: [box(H159.a0, -30.2, H159.party, -23.6, 9.3), ...core(H159), box(-68.4, -37.35, -64.2, -33.1, 3.0), low(H159.a0, -17.8, H159.a1, H159.porch), low(-69.3, -15.7, -66.9, -9.5), low(-63.2, -10.6, -62.0, -9.6), low(-72.4, -13.0, -71.2, -12.2)] };
export const H155 = { a0: -59.6, party: -52.95, a1: -46.35, wall: -18.7, S: { front: [-18.3, 7.4], back: [-32.6, 7.3], ridge: [-25.4, 10.45] }, flat: 7.2, rear: -33.85, floor: 0.35, porch: -16.6, gables: [{ a: -56.2, half: 1.7, foot: 7.5, y: 9.95 }, { a: -50.2, half: 1.75, foot: 7.5, y: 10.35 }] } as const satisfies Gabled;
export const LOFT_155 = { a0: -59.3, a1: -53.25, b: -19.25, back: -33.7, eave: 10.15, y: 10.95, floor: 1.15 } as const;
export const NO_155: House = { osm: 'w804457334', centre: [-135.44935, 648.5149], row: EAST, pieces: [box(H155.a0, LOFT_155.back, LOFT_155.a1, LOFT_155.b, LOFT_155.eave), ...core(H155), box(-59.4, -36.2, -53.1, -33.6, 7.6), box(-52.4, -36.3, -48.9, -33.6, 3.0), box(-46.6, -33.8, -45.2, -28.2, 6.9), low(-56.7, -18.9, -50.4, H155.porch), low(-55.3, -16.8, -51.5, -9.5), low(-58.9, -10.4, -57.8, -9.6), low(-58.9, -14.0, -57.8, -13.2), low(-48.6, -10.4, -47.4, -9.6)] };
