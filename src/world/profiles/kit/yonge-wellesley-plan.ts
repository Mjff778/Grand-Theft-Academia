import { rect, type AB, type House, type Piece, type Row } from './baldwin-north-plan.ts';
import type { Lift } from './spadina-bloor-plan.ts';

export const YONGE: Row = { deg: 17.3, origin: [885.6, -309] };
const box = (a0: number, b0: number, a1: number, b1: number, top: number): Piece => ({ outline: rect(a0, b0, a1, b1), top });
const under = (clear: number, a0: number, b0: number, a1: number, b1: number): Lift => ({ at: [(a0 + a1) / 2, (b0 + b1) / 2], clear, outline: rect(a0, b0, a1, b1) });

export const N8 = {
  front: -2.3, south: 74.6, north: 44.5, podium: 6.1, corner: { a: 0.9, b: 71.0, clear: 3.9 }, link: { a1: 12.7 }, tower: { a0: 4, a1: 34.6, b0: 47.6, top: 39.6 }, strip: { a0: 5.5, b0: 67, top: 43 }, core: { a0: 10, a1: 25, b0: 50, top: 45.8 },
  porch: { a0: 10.9, a1: 19.6, b0: 72.4, clear: 4.7 }, first: 6.65, floor: 3.66,
} as const;
const A = N8;
export const NO_8: House = {
  osm: 'w55031881', centre: [918.48764, -255.96892], row: YONGE,
  pieces: [
    box(A.front, A.corner.b, A.corner.a, A.south, A.podium), box(A.porch.a0, A.porch.b0, A.porch.a1, A.south + 0.1, A.strip.top), box(A.core.a0, A.core.b0, A.core.a1, A.strip.b0, A.core.top), box(A.strip.a0, A.strip.b0, A.tower.a1 - 0.4, A.south, A.strip.top),
    box(A.tower.a0, A.tower.b0, A.tower.a1, A.south, A.tower.top), box(A.front, A.north, A.tower.a0, A.south, A.podium), box(A.tower.a0, A.north, A.link.a1, A.tower.b0, A.podium),
  ],
};
export const LIFT_8: readonly Lift[] = [under(A.corner.clear, A.front, A.corner.b, A.corner.a, A.south), under(A.porch.clear, A.porch.a0, A.porch.b0, A.porch.a1, A.south + 0.1)];

export const N571 = { front: -1.8, end: 15.4, north: 25.2, party: 34.7, south: 44.4, roof: 15.0, head: 16.2 } as const;
const B = N571;
export const NO_565: House = { osm: 'w103953721', centre: [903.9, -273.25], row: YONGE, pieces: [box(B.front, B.party, B.end, B.south, B.roof)] };
export const NO_569: House = { osm: 'w103953731', centre: [901.01288, -282.43062], row: YONGE, pieces: [box(B.front, B.north, B.end, B.party, B.roof)] };

export const N573 = { front: -1.8, end: 15.3, b0: 13.6, b1: 25.1, top: 8.0 } as const;
export const NO_573: House = { osm: 'w103953722', centre: [897.73964, -292.56982], row: YONGE, pieces: [box(N573.front, N573.b0, N573.end, N573.b1, N573.top)] };

export const N577 = { front: -0.85, piers: -1.6, b0: 0.25, b1: 13.45, step: 16.5, mid: 20.5, end: 37.0, roof: 13.5, low: 10.7, rear: 12.0, attic: { a0: 7, a1: 12.6, b0: 1.5, b1: 5.6, top: 16.0 }, strip: { a0: 14.5, a1: 23.5, b0: 9.6, top: 14.7 } } as const;
const D = N577;
export const NO_577: House = {
  osm: 'w103953726', centre: [905.32569, -307.93625], row: YONGE,
  pieces: [
    box(D.attic.a0, D.attic.b0, D.attic.a1, D.attic.b1, D.attic.top), box(D.strip.a0, D.strip.b0, D.strip.a1, D.b1, D.strip.top), box(D.front, D.b0, D.step, D.b1, D.roof), box(D.step, D.b0, D.mid, D.b1, D.low), box(D.mid, D.b0, D.end, D.b1, D.rear),
  ],
};

export const N579 = { front: -1.65, end: 37.0, b0: -11.7, b1: 0.2, top: 8.0, bend: 1.7 } as const;
const E = N579;
export const CORNER_579: readonly AB[] = [0, 1, 2, 3, 4].map((i): AB => { const t = (i * Math.PI) / 8; return [E.front + E.bend * (1 - Math.cos(t)), E.b0 + E.bend * (1 - Math.sin(t))]; });
export const NO_579: House = { osm: 'w103953728', centre: [900.89959, -319.72875], row: YONGE, pieces: [{ outline: [...CORNER_579, [E.end, E.b0], [E.end, E.b1], [E.front, E.b1]], top: E.top }] };

export const N599 = {
  brick: { a0: -0.95, a1: 15.5, b0: -41.3, b1: -31.9, top: 11.3 }, loft: { a0: 0.8, a1: 11.5, b1: -35, top: 19.4 }, glass: { a0: -1.0, b0: -68.5, b1: -42.3, clear: 5.9, top: 11.5 }, upper: { a0: 0.8, top: 19.4 }, back: 2.3,
  frame: { a0: -0.6, b0: -87.4, b1: -69.7, clear: 5.2, top: 18.4 }, shop: 5.2, garden: 18.2, fins: { a0: 11.5, a1: 37.7, b1: -32.2, low: 30.2, set: -35.8, clear: 6.3, top: 18.9 }, hall: { a0: 17, a1: 30.2, b1: -31.6, top: 11.6 }, wedge: { a1: 45.4, b1: -33.9, top: 13.4 },
  north: { a0: 8.7, a1: 26, b0: -90, b1: -68.5, top: 62.6, attic: { a0: 13, a1: 20.6, b0: -85, b1: -73.5, top: 66.6 } }, row: { a1: 24.6, b0: -91.8, top: 17.0 }, tower: { a0: 26.5, a1: 46, b0: -75.5, b1: -37.4, top: 135 }, crown: { a0: 30.5, a1: 44.5, b0: -74.4, b1: -38.6, top: 146 }, wing: { a0: 21.3, b0: -69.3, top: 111 },
} as const;
const G = N599, T = G.tower, F = G.fins;
export const NO_599: House = {
  osm: 'w103954347', centre: [887.26357, -373.0301], row: YONGE,
  pieces: [
    box(G.crown.a0, G.crown.b0, G.crown.a1, G.crown.b1, G.crown.top), box(T.a0, T.b0, T.a1, T.b1, T.top), box(G.wing.a0, G.wing.b0, T.a0, T.b1, G.wing.top), box(G.north.attic.a0, G.north.attic.b0, G.north.attic.a1, G.north.attic.b1, G.north.attic.top), box(G.north.a0, G.north.b0, G.north.a1, G.north.b1, G.north.top),
    box(F.low, F.set, F.a1, F.b1, F.top), box(F.a0, G.brick.b0, F.low, F.b1, F.top), box(F.low, T.b1, F.a1, F.set, F.top), box(G.loft.a0, G.brick.b0, G.loft.a1, G.loft.b1, G.loft.top), box(G.brick.a0, G.brick.b0, G.brick.a1, G.brick.b1, G.brick.top), box(G.hall.a0, F.b1, G.hall.a1, G.hall.b1, G.hall.top), box(F.a1, T.b1, G.wedge.a1, G.wedge.b1, G.wedge.top),
    box(G.glass.a0, G.glass.b0, G.upper.a0, G.glass.b1, G.glass.top), box(G.upper.a0, G.glass.b0, G.back, G.glass.b1, G.upper.top), box(G.frame.a0, G.frame.b0, G.back, G.frame.b1, G.frame.top),
    box(G.back, G.frame.b0, G.north.a0, G.frame.b1, G.frame.top), box(G.upper.a0, G.glass.b1, G.wing.a0, G.brick.b0, G.garden), box(1.3, G.frame.b1, G.wing.a0, G.glass.b0, G.garden), box(G.back, G.glass.b0, G.wing.a0, G.glass.b1, G.garden), box(G.north.a0, G.row.b0, G.row.a1, G.north.b0, G.row.top),
    box(3.1, -98.0, 3.9, -97.3, 4),
  ],
};
export const LIFT_599: readonly Lift[] = [
  under(F.clear, F.low, F.set, F.a1, F.b1), under(G.glass.clear, G.glass.a0, G.glass.b0, G.upper.a0, G.glass.b1), under(G.glass.clear, G.upper.a0, G.glass.b0, G.back, G.glass.b1), under(G.frame.clear, G.frame.a0, G.frame.b0, G.back, G.frame.b1),
];

export const N9 = {
  a0: 33.9, a1: 52, wall: -93.0, eave: 6.8, ridge: { b: -89.2, y: 8.6 }, front: -86.4, block: { b0: -87.6, b1: -82.6, top: 10.5 }, wings: [[39.3, 44.8, -76.8, 10.2], [47.5, 51.9, -77.6, 8.6]], bays: [35.7, 43.4, 47.9], bay: { half: 1.75, flat: 0.95, deep: 1.25 }, gable: { half: 2.15, foot: 7.4, top: 11.0 }, floor: 0.45,
} as const;
const H = N9;
export const BAYS_9: readonly (readonly [AB, AB, AB, AB])[] = H.bays.map((a) => [[a + H.bay.half, H.wall], [a + H.bay.flat, H.wall - H.bay.deep], [a - H.bay.flat, H.wall - H.bay.deep], [a - H.bay.half, H.wall]]);
export const NO_9: House = {
  osm: 'w103954382', centre: [901.32203, -404.5193], row: YONGE,
  pieces: [
    ...BAYS_9.map((q): Piece => ({ outline: [...q, [q[3][0], H.ridge.b], [q[0][0], H.ridge.b]], top: H.gable.foot })), box(H.a0, H.block.b0, H.a1, H.block.b1, H.block.top), box(H.a0, H.wall, H.a1, H.block.b0, H.eave), ...H.wings.map(([p, q, b, y]) => box(p, H.block.b1, q, b, y)),
    box(39.1, -99.6, 40.6, H.wall, 0.08), box(34.6, -99.6, 35.6, H.wall - 1.2, 0.08), box(50.0, -99.6, 51.0, H.wall, 0.08), box(44.9, -98.7, 46.1, -97.3, 0.08),
  ],
};
