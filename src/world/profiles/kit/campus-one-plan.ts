import { pointInRing } from '../../ring.ts';
import { lot, massing, rect, type AB, type House, type Piece, type Row } from './baldwin-north-plan.ts';
import type { Lift } from './elm-street-plan.ts';

const COLLEGE: Row = { deg: 16.5, origin: [-287.9, 556] };
export const STOREY = 2.65;
export const at = (n: number): number => n * STOREY;
export const C1 = {
  top: 72.9, core: { a0: 9.8, a1: 29.8, b0: 15.9, b1: 40.8, top: 77.9, north: { a0: 18.3, a1: 26, b: 12.9 }, south: { a0: 18.5, a1: 26.8, b: 43.8 } },
  north: { a0: 6, a1: 33.6, b: 3, b1: 16.5, slot: { a0: 15.6, a1: 20.9, b: 5 }, bay: { a: 4.8, b0: 7.1, b1: 12.4 } },
  south: { a0: 2, a1: 39.8, west: { a1: 17.2, b0: 45.1, b1: 51.7 }, east: { a0: 24.7, b0: 40.2, b1: 48.3 }, slot: 45.5 },
  nw: { a1: 12.8, b1: 3, top: at(8), clear: 4.85, in: 0.45, high: 29.5 }, ne: { a0: 20.9, a1: 33.7, b1: 3, top: 29.5, clear: 9.6, in: 0.7 },
  box: { a1: 18.3, b0: -0.3, clear: 4.9, top: 17.3, doors: 1.8 }, stair: { b: 2.4, top: at(6) },
  drive: { a1: 39.7, b0: 3, b1: 16.5, clear: 4.4, top: 29.5 },
  west: { b0: 16.6, b1: 33.6, a1: 9.8, a2: 7.8, top: at(4) }, east: { b0: 16.5, a1: 39.6, top: 13 },
  swSteps: [[54.7, at(8)], [57.8, at(6)], [61.5, at(4)]], seSteps: [[51.4, at(8)], [54.4, at(6)], [57.3, at(4)]],
} as const;
const { core, north, south, nw, ne, box, stair, drive, west, east } = C1, p = (outline: AB[], top: number): Piece => ({ outline, top }), r = (a0: number, b0: number, a1: number, b1: number, top: number): Piece => p(rect(a0, b0, a1, b1), top);
export const CORE: AB[] = [[core.a0, core.b0], [core.north.a0, core.b0], [core.north.a0, core.north.b], [core.north.a1, core.north.b], [core.north.a1, core.b0], [core.a1, core.b0], [core.a1, core.b1], [core.south.a1, core.b1], [core.south.a1, core.south.b], [core.south.a0, core.south.b], [core.south.a0, core.b1], [core.a0, core.b1]];
export const NORTH: AB[] = [
  [north.a0, north.b], [north.slot.a0, north.b], [north.slot.a0, north.slot.b], [north.slot.a1, north.slot.b], [north.slot.a1, north.b], [north.a1, north.b], [north.a1, north.b1], [north.a0, north.b1],
  [north.a0, north.bay.b1], [north.bay.a, north.bay.b1], [north.bay.a, north.bay.b0], [north.a0, north.bay.b0],
];
export const SOUTH: AB[] = [
  [south.a0, south.west.b0], [core.a0, south.west.b0], [core.a0, core.b1 - 0.3], [core.a1, core.b1 - 0.3], [core.a1, south.east.b0], [south.a1, south.east.b0], [south.a1, south.east.b1], [south.east.a0, south.east.b1],
  [south.east.a0, south.slot], [south.west.a1, south.slot], [south.west.a1, south.west.b1], [south.a0, south.west.b1],
];
const steps = (a0: number, a1: number, b0: number, list: readonly (readonly [number, number])[]): Piece[] => list.map(([b1, top], i) => r(a0, i ? list[i - 1]![0] : b0, a1, b1, top));
export const CAMPUS_ONE: House = {
  osm: 'w804457315', centre: [-258.63240521856153, 577.6771186474172], row: COLLEGE,
  pieces: [
    p(CORE, core.top), p(NORTH, C1.top), p(SOUTH, C1.top),
    r(ne.a0, 0, ne.a1, ne.in, ne.top), r(ne.a0, ne.in, ne.a1, ne.b1, ne.top), r(0, nw.b1, north.a0, north.b1 + 0.1, nw.high), r(0, 0, nw.a1, nw.in, nw.top), r(0, nw.in, nw.a1, nw.b1, nw.top),
    r(ne.a1, drive.b0, drive.a1, drive.b1, drive.top), r(nw.a1, box.b0, box.a1, box.doors, box.top), r(nw.a1, box.doors, box.a1, north.slot.b, box.top), r(box.a1, stair.b, ne.a0, north.slot.b, stair.top),
    r(0, west.b0, west.a1, west.b1, west.top), r(west.a2, west.b1, west.a1, south.west.b0, west.top), r(core.a1, east.b0, east.a1, south.east.b0, east.top),
    ...steps(south.a0, south.west.a1, south.west.b1, C1.swSteps), ...steps(south.east.a0, south.a1, south.east.b1, C1.seSteps),
  ],
};
export const LIFTS: readonly Lift[] = [
  { at: [27, ne.in / 2], clear: ne.clear }, { at: [6, nw.in / 2], clear: nw.clear }, { at: [15.5, 0.7], clear: box.clear }, { at: [36.7, 10], clear: drive.clear },
];
export function massingOfCampusOne() {
  const { ab } = lot(CAMPUS_ONE), { pieces } = CAMPUS_ONE, shares = Array.from({ length: 41 }, (_, i) => i / 40), within = (a: number, b: number, o: readonly AB[]): boolean => pointInRing([a, b], o.map(([x, z]) => [x, z]));
  const own = pieces.map(({ outline }, i): AB => {
    const as = outline.map((q) => q[0]), bs = outline.map((q) => q[1]), [a0, a1, b0, b1] = [Math.min(...as), Math.max(...as), Math.min(...bs), Math.max(...bs)];
    const free = ([a, b]: AB): boolean => [[-0.2, 0], [0.2, 0], [0, -0.2], [0, 0.2]].every(([u, v]) => within(a + u!, b + v!, outline) && !pieces.slice(0, i).some((o) => within(a + u!, b + v!, o.outline)));
    const found = shares.flatMap((u) => shares.map((v): AB => [a0 + (a1 - a0) * u, b0 + (b1 - b0) * v])).find(free);
    if (!found) throw new Error(`CampusOne: piece ${i} lies under the ones before it`);
    return found;
  });
  return { ...massing(CAMPUS_ONE), passages: LIFTS.map(({ at: q, clear }) => ({ at: ab(...q), clear })), flats: own.map((q) => ab(...q)) };
}
