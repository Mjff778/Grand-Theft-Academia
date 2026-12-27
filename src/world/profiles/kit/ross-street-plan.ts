import type { Slopes } from './baldwin-north-gables.ts';
import { rect, type AB, type House, type Piece, type Row } from './baldwin-north-plan.ts';
import { lone, type Garage } from './cecil-south-plan.ts';

const ORIGIN = [-47.6, 685.3] as const;
export const WEST: Row = { deg: 106.1, origin: ORIGIN }, EAST: Row = { deg: 285.6, origin: ORIGIN };
const box = (a0: number, b0: number, a1: number, b1: number, top: number): Piece => ({ outline: rect(a0, b0, a1, b1), top });
const low = (a0: number, b0: number, a1: number, b1: number): Piece => box(a0, b0, a1, b1, 0.1);
const shape = (top: number, ...outline: AB[]): Piece => ({ outline, top });
const bay = (top: number, q: readonly AB[], wall: number): Piece => shape(top, ...q, [q[q.length - 1]![0], wall - 0.7], [q[0]![0], wall - 0.7]);

export const H2 = {
  a0: 52.5, party: [57.75, 62.25], a1: 67.3, wall: -12.3, back: -23.7, floor: 0.17, S: { front: [-11.95, 6.2], back: [-24.0, 6.15], ridge: [-18.2, 9.7] } as Slopes, bay: [[53.0, -12.3], [53.85, -11.4], [55.4, -11.4], [56.25, -12.3]] as readonly AB[],
  gables: [{ a: 54.62, half: 1.98, foot: 6.35, y: 9.95 }, { a: 59.1, half: 1.52, foot: 6.65, y: 10.0 }, { a: 65.35, half: 1.5, foot: 6.35, y: 9.55 }],
} as const;
export const NO_2: House = {
  osm: 'w804457355', centre: [-87.44199, 634.92647], row: WEST,
  pieces: [
    bay(6.6, H2.bay, H2.wall), box(H2.a0, H2.back, H2.a1, H2.wall, 6.05), box(52.45, -36.9, 57.0, -23.5, 6.2), box(57.5, -32.7, 62.2, -23.5, 6.1), box(57.95, -44.2, 61.8, -32.5, 3.1), box(62.4, -28.1, 66.1, -23.5, 6.0), box(62.45, -32.3, 67.4, -27.9, 3.4),
    low(52.9, -12.5, 57.75, -9.9), low(57.7, -12.5, 62.25, -10.2), low(62.2, -12.5, 68.2, -10.2), low(56.2, -10.1, 57.5, -6.3), low(60.9, -10.4, 63.3, -6.4),
  ],
};
export const H8 = {
  a0: 69.0, party: [74.05, 78.6], a1: 83.8, wall: -12.6, back: -23.7, S: { front: [-12.25, 6.85], back: [-24.0, 6.0], ridge: [-18.4, 9.5] } as Slopes, bays: [[[69.6, -12.6], [70.55, -11.4], [72.25, -11.4], [73.05, -12.6]], [[80.0, -12.6], [80.8, -11.5], [82.45, -11.5], [83.4, -12.6]]] as readonly (readonly AB[])[],
  oriel: [[74.5, -12.6], [74.95, -12.0], [76.15, -12.0], [76.6, -12.6]] as readonly AB[], room: { a0: 78.75, a1: 80.9, b: -11.2, top: 3.35 }, gables: [{ a: 71.4, half: 2.2, foot: 6.75, y: 10.2 }, { a: 75.5, half: 1.42, foot: 6.95, y: 10.0 }, { a: 81.62, half: 1.9, foot: 6.6, y: 9.65 }], floors: [0.75, 0.7, 0.5],
} as const;
export const NO_8: House = {
  osm: 'w804457454', centre: [-88.67781, 618.07008], row: WEST,
  pieces: [
    bay(6.9, H8.bays[0]!, H8.wall), bay(6.8, H8.bays[1]!, H8.wall), box(H8.room.a0, -12.8, H8.room.a1, H8.room.b, H8.room.top), box(H8.a0, H8.back, H8.a1, H8.wall, 5.9), box(69.5, -31.0, 73.75, -23.5, 6.7), box(73.7, -28.4, 82.0, -23.5, 5.5), box(78.0, -31.1, 80.7, -28.2, 4.4),
    low(69.6, -12.8, 74.1, -10.2), low(76.3, -12.8, 78.7, -10.0), low(71.9, -10.4, 73.4, -8.4), low(77.0, -10.2, 78.2, -8.2), low(80.95, -11.7, 82.1, -9.6),
  ],
};
export const H14 = { a0: 84.7, a1: 90.85, wall: -13.8, back: -22.2, top: 9.95, eave: 7.15, floor: 0.75, bay: [[85.1, -13.8], [85.85, -12.95], [87.95, -12.95], [88.75, -13.8]] as readonly AB[], gable: { a: 86.95, half: 1.75, foot: 7.75, y: 10.95 }, porch: { a0: 84.9, a1: 90.75, b: -11.2 } } as const;
export const H16 = {
  a0: 90.85, party: 96.15, a1: 101.75, wall: -13.8, back: -23.7, floor: 0.5, S: { front: [-13.45, 7.2], back: [-24.0, 6.5], ridge: [-18.5, 9.4] } as Slopes, bay: [[96.35, -13.8], [97.0, -13.0], [100.95, -13.0], [101.6, -13.8]] as readonly AB[],
  gables: [{ a: 92.6, half: 1.7, foot: 7.65, y: 10.0 }, { a: 98.95, half: 3.0, foot: 7.2, y: 10.6 }], porch: { a0: 90.85, a1: 101.55, b: -11.2 },
} as const;
export const NO_14: House = {
  osm: 'w804457340', centre: [-93.3775, 601.47399], row: WEST,
  pieces: [
    bay(7.6, H14.bay, H14.wall), box(H14.a0, H14.back, H14.a1, -14.3, H14.top), box(H14.a0, -14.5, H14.a1, H14.wall, H14.eave), box(87.5, -31.8, 91.3, -22.0, 7.8), box(86.1, -28.1, 87.6, -22.0, 4.2), box(84.7, -23.6, 87.6, -22.0, 7.0),
    bay(7.1, H16.bay, H16.wall), box(H16.a0, H16.back, H16.a1, H16.wall, 6.4), box(91.4, -28.2, 101.4, -23.5, 6.1), box(91.55, -31.7, 95.35, -28.0, 3.0), box(95.5, -33.4, 99.3, -28.0, 3.1),
    low(H14.porch.a0, -14.0, H16.porch.a1, H14.porch.b), low(89.0, -11.4, 90.4, -9.4), low(94.6, -11.4, 98.2, -9.8), low(94.9, -10.0, 96.1, -6.4),
  ],
};
export const H20 = {
  a0: 102.95, party: 109.4, a1: 114.8, wall: -13.7, back: -22.7, floor: 0.85, S: { front: [-13.35, 7.4], back: [-23.0, 8.3], ridge: [-19.0, 10.35] } as Slopes, bays: [[[104.0, -13.7], [104.9, -12.45], [106.5, -12.45], [107.4, -13.7]], [[111.0, -13.7], [112.0, -12.35], [113.5, -12.35], [114.5, -13.7]]] as readonly (readonly AB[])[],
  gables: [{ a: 105.7, half: 1.85, foot: 7.65, y: 11.2 }, { a: 112.75, half: 1.85, foot: 7.65, y: 11.0 }], porch: { a0: 107.1, a1: 109.55, b: -11.2 }, deck: { a0: 109.6, a1: 112.15, b: -11.7, floor: 0.9 },
} as const;
export const NO_20: House = {
  osm: 'w804457426', centre: [-99.26304, 586.88035], row: WEST,
  pieces: [
    ...H20.bays.map((q) => bay(7.5, q, H20.wall)), box(H20.a0, H20.back, H20.a1, H20.wall, 7.2), box(104.35, -30.6, 108.2, -22.5, 7.8), box(104.35, -33.7, 107.7, -30.4, 2.5), box(108.2, -30.6, 113.1, -22.5, 8.75), box(108.7, -34.8, 113.1, -30.4, 6.6),
    low(H20.porch.a0, -13.9, H20.deck.a1, H20.porch.b), low(107.5, -11.4, 109.3, -8.2), low(110.9, -11.5, 112.1, -9.6),
  ],
};
export const H24 = {
  a0: 115.35, party: 120.95, a1: 126.75, wall: -13.8, back: -23.3, floor: 0.35, S: { front: [-13.45, 7.15], back: [-23.6, 6.95], ridge: [-18.9, 9.95] } as Slopes, bays: [[[115.5, -13.8], [116.5, -12.6], [117.9, -12.6], [118.55, -13.8]], [[123.25, -13.8], [123.95, -12.6], [125.35, -12.6], [126.45, -13.8]]] as readonly (readonly AB[])[],
  bayTop: 3.45, gables: [{ a: 117.65, half: 1.95, foot: 7.25, y: 10.25 }, { a: 124.6, half: 1.95, foot: 7.25, y: 10.2 }], porch: { a0: 118.35, a1: 123.55, b: -11.8 },
} as const;
export const NO_24: House = {
  osm: 'w804457450', centre: [-103.24703, 575.3938], row: WEST,
  pieces: [...H24.bays.map((q) => bay(H24.bayTop, q, H24.wall)), box(H24.a0, H24.back, H24.a1, H24.wall, 6.8), box(116.7, -30.2, 125.4, -23.1, 6.5), box(116.7, -34.2, 125.4, -30.0, 2.9), low(H24.porch.a0, -14.0, H24.porch.a1, H24.porch.b), low(119.3, -12.0, 120.6, -6.4)],
};
export const H28 = {
  a0: 128.2, party: [134.3, 139.9], a1: 145.3, wall: -13.3, back: -24.0, floor: 1.3, S: { front: [-12.2, 7.45], back: [-24.4, 8.3], ridge: [-15.1, 10.55] } as Slopes, roof: { b: -22.4, y: 10.55 },
  oriels: [[[130.2, -13.3], [130.75, -12.6], [132.55, -12.6], [133.1, -13.3]], [[140.1, -13.3], [140.75, -12.6], [142.5, -12.6], [143.1, -13.3]]] as readonly (readonly AB[])[],
  porches: [{ a: 134.3, half: 2.35, foot: 4.0, y: 5.4, b: -11.1, cols: [132.75, 134.3, 135.85] }, { a: 144.2, half: 1.65, foot: 3.9, y: 4.85, b: -11.3, cols: [143.4, 145.0] }],
} as const;
export const NO_28: House = {
  osm: 'w804457448', centre: [-105.33622, 559.58808], row: WEST,
  pieces: [
    box(H28.a0, H28.back, H28.a1, H28.wall, 7.35), box(129.4, -29.5, 138.3, -23.8, 7.6), box(140.3, -29.6, 144.8, -23.8, 8.1), low(132.5, -13.5, 136.1, -9.1), low(143.2, -13.5, 145.2, -9.3), low(134.5, -9.3, 135.7, -6.3), low(143.6, -9.5, 144.8, -6.3),
  ],
};
export const H34 = {
  a0: 148.2, a1: 161.0, wall: -14.7, right: -14.1, split: 156.6, back: -27.8, eave: 7.9, floor: 0.95, S: { front: [-14.2, 7.9], back: [-28.1, 7.9], ridge: [-17.6, 13.3] } as Slopes, roof: { eaves: [147.9, -28.1, 161.4, -14.2], y0: 7.9, deck: [152.0, -23.6, 157.4, -17.6], y1: 13.3 } as const,
  bow: [[148.6, -14.7], [149.3, -13.75], [150.15, -13.4], [151.15, -13.4], [152.0, -13.75], [152.6, -14.7]] as readonly AB[], centre: { a0: 152.75, a1: 156.55, b: -13.5, top: 5.3 }, side: [[148.2, -20.4], [146.3, -21.7], [146.3, -25.0], [148.2, -26.4]] as readonly AB[],
  gables: [{ a: 150.6, half: 2.85, foot: 8.45, y: 13.6 }, { a: 158.55, half: 2.4, foot: 8.45, y: 13.0 }], wing: { eaves: [147.0, -33.7, 156.9, -26.0], y0: 7.9, deck: [149.8, -31.0, 154.2, -26.5], y1: 10.5 } as const, steps: { a0: 153.2, a1: 155.7, b: -12.4 },
} as const;
export const NO_34: House = {
  osm: 'w804457447', centre: [-112.498, 543.92383], row: WEST,
  pieces: [
    shape(7.95, ...H34.bow, [152.6, -15.4], [148.6, -15.4]), box(H34.centre.a0, -15.4, H34.centre.a1, H34.centre.b, H34.centre.top), box(H34.split, -15.4, H34.a1, H34.right, H34.eave - 0.1), box(H34.a0, H34.back, H34.a1, H34.wall, H34.eave - 0.1), shape(7.7, H34.side[1]!, [149, -20.4], [149, -26.4], H34.side[2]!),
    box(147.3, -33.4, 156.6, -27.6, 7.8), low(152.9, -13.7, 156.0, -11.0), low(153.5, -11.2, 155.4, -6.4),
  ],
};

export const H1 = {
  a0: -62.85, party: -57.4, a1: -51.5, wall: -12.4, back: -20.7, floor: 0.95, S: { front: [-12.05, 7.4], back: [-21.0, 7.6], ridge: [-17.0, 10.55] } as Slopes, bays: [[[-62.7, -12.4], [-61.75, -11.0], [-60.2, -11.0], [-59.1, -12.4]], [[-55.5, -12.4], [-54.35, -11.0], [-52.8, -11.0], [-51.65, -12.4]]] as readonly (readonly AB[])[],
  gables: [{ a: -60.95, half: 2.05, foot: 7.5, y: 11.25 }, { a: -53.6, half: 2.05, foot: 7.5, y: 11.35 }], porch: { a0: -59.4, a1: -54.15, b: -10.2 }, loft: { a0: -57.2, a1: -52.3, b0: -25.6, b1: -18.4, top: 10.2 }, veranda: { a0: -57.2, a1: -51.5, b0: -33.2, b1: -30.8, top: 6.0 },
} as const;
export const NO_1: House = {
  osm: 'w804457456', centre: [-41.79026, 624.50094], row: EAST,
  pieces: [
    box(H1.loft.a0, H1.loft.b0, H1.loft.a1, H1.loft.b1, H1.loft.top), ...H1.bays.map((q) => bay(7.6, q, H1.wall)), box(H1.a0, H1.back, H1.a1, H1.wall, 7.3), box(-62.4, -28.3, H1.party, -20.5, 10.1), box(-61.9, -33.0, H1.party, -28.1, 9.5), box(H1.party, -31.0, H1.a1, -20.5, 6.85), box(H1.veranda.a0, H1.veranda.b0, H1.veranda.a1, H1.veranda.b1, H1.veranda.top),
    low(-60.75, -12.6, H1.porch.a1, H1.porch.b), low(-60.7, -10.4, -59.4, -8.0), low(-55.7, -10.4, -54.4, -8.0), low(-55.6, -8.2, -54.5, -4.2),
  ],
};
export const H5 = {
  a0: -77.55, party: -70.95, a1: -64.2, wall: -11.2, back: -20.4, floor: 0.7, S: { front: [-10.85, 7.3], back: [-20.7, 8.3], ridge: [-17.3, 10.75] } as Slopes, bays: [[[-77.4, -11.2], [-76.4, -10.3], [-74.35, -10.3], [-73.0, -11.2]], [[-68.6, -11.2], [-67.5, -10.3], [-65.75, -10.3], [-64.4, -11.2]]] as readonly (readonly AB[])[],
  gables: [{ a: -75.3, half: 2.3, foot: 7.65, y: 11.85 }, { a: -66.6, half: 2.2, foot: 7.65, y: 11.75 }], porch: { a0: -72.75, a1: -68.45, b: -9.6 },
} as const;
export const NO_5: House = {
  osm: 'w804457442', centre: [-47.27691, 611.71399], row: EAST,
  pieces: [...H5.bays.map((q) => bay(7.5, q, H5.wall)), box(H5.a0, H5.back, H5.a1, H5.wall, 7.2), box(-75.7, -28.4, -66.0, -20.2, 7.3), box(-74.3, -32.4, -66.8, -28.2, 4.2), low(H5.porch.a0, -11.4, H5.porch.a1, H5.porch.b), low(-72.2, -9.8, -68.9, -8.4), low(-71.9, -8.6, -70.7, -4.2)],
};
export const H11 = { a0: -85.8, a1: -79.15, wall: -11.2, back: -21.8, floor: 0.3, roof: { eaves: [-86.2, -22.2, -78.75, -10.8], y0: 6.0, deck: [-82.85, -18.6, -82.1, -14.4], y1: 8.25 } as const, bow: [[-84.55, -11.2], [-84.1, -10.6], [-83.1, -10.35], [-82.3, -10.6], [-81.85, -11.2]] as readonly AB[], wing: { a0: -83.1, a1: -79.2, b: -25.8, eave: 5.8, ridge: 7.2 } } as const;
export const NO_11: House = { osm: 'w804457411', centre: [-52.53204, 601.32337], row: EAST, pieces: [box(H11.a0, H11.back, H11.a1, H11.wall, 5.9), box(H11.wing.a0, H11.wing.b, H11.wing.a1, -21.6, H11.wing.eave), low(-81.6, -11.4, -80.3, -4.0), low(-84.6, -11.4, -81.9, -10.2)] };
export const H15 = {
  a0: -96.5, a1: -87.0, wall: -11.6, front: { a0: -93.75, a1: -89.05, b: -10.45 }, back: -19.8, floor: 0.45, S: { front: [-11.2, 6.95], back: [-20, 9.8], ridge: [-16.0, 9.8] } as Slopes, roof: { eaves: [-96.8, -19.75, -86.7, -11.2], y0: 6.95, deck: [-94.2, -19.6, -89.6, -16.0], y1: 9.8 } as const,
  gable: { a: -91.4, half: 2.65, foot: 7.3, y: 10.35 }, porch: { a: -95.15, half: 1.85, foot: 3.2, y: 4.45, b: -9.4 }, block: { a0: -96.2, a1: -89.5, b0: -26.6, top: 10.25 }, wing: { a0: -96.1, a1: -91.8, b: -36.1, top: 7.4 },
} as const;
export const NO_15: House = {
  osm: 'w804457440', centre: [-51.56931, 590.85118], row: EAST,
  pieces: [box(H15.front.a0, -11.9, H15.front.a1, H15.front.b, 7.2), box(H15.a0, H15.back, H15.a1, H15.wall, 6.85), box(H15.block.a0, H15.block.b0, H15.block.a1, -19.6, H15.block.top), box(H15.wing.a0, H15.wing.b, H15.wing.a1, -26.4, H15.wing.top), low(-96.9, -11.8, -93.6, -9.3), low(-95.9, -9.5, -94.5, -4.0)],
};
export const H17 = {
  a0: -113.05, party: [-108.7, -104.4], a1: -97.45, wall: -11.0, wall17: -11.4, back: -21.8, floors: [1.2, 0.9, 0.9], S: { front: [-10.7, 7.05], back: [-22.1, 7.75], ridge: [-17.0, 10.35] } as Slopes, bays: [[[-113.0, -11.0], [-112.5, -10.1], [-110.9, -10.1], [-109.95, -11.0]], [[-102.6, -11.4], [-101.6, -10.4], [-99.2, -10.4], [-98.0, -11.4]]] as readonly (readonly AB[])[],
  gables: [{ a: -111.7, half: 1.85, foot: 7.15, y: 10.5 }, { a: -105.85, half: 1.35, foot: 7.15, y: 9.3 }, { a: -100.4, half: 2.35, foot: 7.15, y: 10.7 }], porch17: { a0: -104.35, a1: -97.95, b: -7.9 }, porch19: { a0: -109.0, a1: -106.35, b: -8.7 }, deck21: { a0: -113.0, a1: -109.05, b: -8.6 },
} as const;
export const NO_17: House = {
  osm: 'w804457407', centre: [-57.27668, 579.60714], row: EAST,
  pieces: [
    ...H17.bays.map((q, i) => bay(7.1, q, i ? H17.wall17 : H17.wall)), box(H17.a0, H17.back, H17.party[1], H17.wall, 6.95), box(H17.party[1], H17.back, H17.a1, H17.wall17, 6.95), box(-103.0, -28.8, -97.5, -21.6, 9.85), box(-111.8, -26.4, -102.9, -21.6, 7.4), box(-102.8, -35.2, -98.4, -28.6, 7.3),
    low(H17.porch17.a0, -11.6, H17.porch17.a1, H17.porch17.b), low(H17.a0, -11.2, H17.porch19.a1, H17.porch19.b), low(-103.95, -8.1, -102.6, -4.4), low(-108.4, -8.9, -107.1, -4.4), low(-110.0, -8.9, -108.95, -6.9),
  ],
};
export const H23 = {
  a0: -126.45, party: -120.7, a1: -114.95, wall: -11.3, back: -20.3, floor: 0.4, S: { front: [-10.95, 6.6], back: [-20.6, 7.6], ridge: [-16.0, 10.55] } as Slopes, bays: [[[-126.4, -11.3], [-125.55, -10.2], [-123.95, -10.2], [-123.1, -11.3]], [[-118.3, -11.3], [-117.45, -10.2], [-115.85, -10.2], [-115.0, -11.3]]] as readonly (readonly AB[])[],
  gables: [{ a: -124.7, half: 2.3, foot: 6.7, y: 10.6 }, { a: -116.7, half: 2.3, foot: 6.7, y: 10.6 }], porch: { a0: -123.9, a1: -117.5, b: -9.5 }, wing: { a0: -126.2, a1: -115.5, b: -28.4, eave: 6.8, ridge: 9.2 },
} as const;
export const NO_23: House = {
  osm: 'w804457408', centre: [-60.90971, 563.44213], row: EAST,
  pieces: [...H23.bays.map((q) => bay(6.65, q, H23.wall)), box(H23.a0, H23.back, H23.a1, H23.wall, 6.5), box(H23.wing.a0, H23.wing.b, H23.wing.a1, -20.1, H23.wing.eave), box(-125.7, -31.5, -120.5, -28.2, 3.9), low(H23.porch.a0, -11.5, H23.porch.a1, H23.porch.b), low(-123.75, -9.7, -122.5, -4.2), low(-118.9, -9.7, -117.65, -4.2)],
};
export const GARAGE: Garage = { osm: 'w804457419', centre: [-38.85, 553.9], row: EAST, a0: -127.4, a1: -121.0, b0: -46.1, b1: -41.45, top: 2.75 };
export const NO_GARAGE: House = lone(GARAGE);
