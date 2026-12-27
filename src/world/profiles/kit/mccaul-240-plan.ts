import { rect, type AB, type House, type Piece } from './baldwin-north-plan.ts';
import { MCCAUL } from './mccaul-west-plan.ts';

export const TOP = 12.3, CLEAR = 2.75;
const box = (a0: number, b0: number, a1: number, b1: number, top: number): Piece => ({ outline: rect(a0, b0, a1, b1), top });
const pad = (a0: number, b0: number, a1: number, b1: number): Piece => box(a0, b0, a1, b1, 0.08);
export const SOUTH: readonly [AB, AB] = [[177.9, -1.8], [186.0, -0.3]];
export const GARDEN: readonly AB[] = [[177.9, -1.8], [180.02, -13.9], [180.6, -17.3], [181.05, -34.6]];
export const ROOM = { a0: 181.5, b0: -13.9, b1: -2.2, stone: 1.55 } as const;
export const NORTH = { a0: 189.4, a1: 197.9, b1: 1.1, b0: -44.7 } as const, LINK = { a0: 186.0, a1: 189.4, b: -3.7, top: 12.0 } as const, PORCH = { a0: 185.9, a1: 189.2, b: -0.6, top: 3.4 } as const;
export const STAIR = { a: 185.3, b0: -40.3, b1: -34.6 } as const, REAR = { a0: 181.1, a1: 191.3 } as const, BAR = { a0: 161.9, a1: 235.5, b0: -74.0, b1: -63.6 } as const, WING = { a0: 224.9, b1: -42.5 } as const;
export const EDGES = { parking: [[173.6, -3.4], [173.6, -38.6]], henry: [[162.2, -81.7], [183.2, -81.7], [188.4, -81.7], [225.0, -81.7], [232.6, -81.7], [235.3, -81.7]], lane: [[200.4, -3.0], [200.4, -41.0]], court: [[201.2, -41.9], [224.6, -41.9]], lawn: [[162.6, -61.5], [162.6, -42.0]] } as const satisfies Record<string, readonly AB[]>;
export const HUT = { a0: 166.3, a1: 172.4, b0: -41.6, b1: -38.9, top: 2.5 } as const, SKYLIGHT = { a0: 201.6, a1: 207.7, b0: -60.4, b1: -54.4, top: 0.5, peak: 4.4 } as const;
export const WALL = { a0: 164.4, a1: 177.6, b: -1.35, top: 1.75, gate: [177.6, 181.4] } as const;
const strip = (p: AB, q: AB): Piece => (p[0] === q[0] ? pad(p[0] - 0.15, Math.min(p[1], q[1]), p[0] + 0.15, Math.max(p[1], q[1])) : pad(p[0], p[1] - 0.15, q[0], p[1] + 0.15)), E = EDGES;
export const NO_240: House = {
  osm: 'w173877723', centre: [148.09312, 519.12456], row: MCCAUL,
  pieces: [
    { outline: [SOUTH[0], SOUTH[1], [186.0, -13.9], [180.02, -13.9]], top: TOP }, box(PORCH.a0, LINK.b - 0.3, PORCH.a1 + 0.3, PORCH.b, PORCH.top), box(NORTH.a0, NORTH.b0, NORTH.a1, NORTH.b1, TOP), box(LINK.a0 - 0.2, -14.2, LINK.a1 + 0.2, LINK.b, LINK.top),
    { outline: [[180.02, -13.7], [189.6, -13.7], [189.6, STAIR.b1], [181.05, STAIR.b1], [180.6, -17.3]], top: TOP }, box(STAIR.a, STAIR.b0 - 0.2, 189.6, STAIR.b1 + 0.2, TOP - 0.2), box(REAR.a0, BAR.b1 - 0.3, REAR.a1, STAIR.b0, TOP), box(BAR.a0, BAR.b0, BAR.a1, BAR.b1, TOP), box(WING.a0, BAR.b1 - 0.3, BAR.a1, WING.b1, TOP),
    box(HUT.a0, HUT.b0, HUT.a1, HUT.b1, HUT.top), box(SKYLIGHT.a0, SKYLIGHT.b0, SKYLIGHT.a1, SKYLIGHT.b1, SKYLIGHT.top), pad(WALL.a0, WALL.b - 0.2, 181.3, WALL.b + 0.2), pad(166.4, 0.3, 176.2, 3.3), pad(190.0, 1.3, 197.8, 3.3), pad(182.3, -0.3, 185.7, 3.2),
    strip(E.parking[1], E.parking[0]), strip(E.lane[1], E.lane[0]), strip(E.court[0], E.court[1]), strip(E.lawn[0], E.lawn[1]), ...[0, 2, 4].map((i) => strip(E.henry[i]!, E.henry[i + 1]!)),
  ],
  open: { at: [183.5, -7], clear: CLEAR, outline: [[177.3, -1.55], [186.0, 0.1], [186.0, -13.6], [179.4, -13.6]] },
};
