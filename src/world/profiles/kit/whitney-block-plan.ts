import type { LocalXZ } from '../../appearance/profile.ts';

const A = (17 * Math.PI) / 180, COS = Math.cos(A), SIN = Math.sin(A), AXIS = 0.65;
export type AB = readonly [a: number, b: number];
export const ab = (a: number, b: number): LocalXZ => [(a + AXIS) * COS + b * SIN, b * COS - (a + AXIS) * SIN];
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const RANGE = { north: -48.45, first: -15.4, second: 17.6, south: 50.35 } as const;
export type RangeName = keyof typeof RANGE;
export const HALF = 32.9, PAVILION = 27.3, DEEP = 8.65, PLAIN = 8.25, SPINE = 9.4;
export const CENTRE = { half: 8.5, north: -58.3, south: 60.2 } as const;
export const LINK = { west: -32.1, westBack: -24.4, east: 32.6, eastBack: 26 } as const;
export const TOP = { plain: 28.4, end: 29.6, high: 32.4, attic: 34.7, link: 8.3, court: 5.6 } as const;

export const TOWER = {
  b: 34.1,
  crown: { half: 6.4, cut: 1.35, top: 70.2 }, drum: { half: 7.1, cut: 1.75, top: 65.9 },
  upper: { arm: 8.9, wide: 5.9, top: 61.6 }, shoulder: { half: 8.6, top: 56.2 },
  lower: { arm: 9.5, wide: 6, top: 48.1 }, corner: { half: 9.15, top: 39.9 },
} as const;
const square = (h: number, cut = 0): AB[] => {
  const b = TOWER.b, k = h - cut;
  return cut ? [[-k, b - h], [k, b - h], [h, b - k], [h, b + k], [k, b + h], [-k, b + h], [-h, b + k], [-h, b - k]] : rect(-h, b - h, h, b + h);
};
const cross = (arm: number, w: number): AB[] => {
  const b = TOWER.b;
  return [[-w, b - arm], [w, b - arm], [w, b - w], [arm, b - w], [arm, b + w], [w, b + w], [w, b + arm], [-w, b + arm], [-w, b + w], [-arm, b + w], [-arm, b - w], [-w, b - w]];
};

export const SILL = 2.04, RISERS = 12, TREAD = 0.3;
export const SOUTH = { half: 2.2, landing: 62.3 } as const;
export const NORTH = { half: 3.7, inner: -58.75, outer: -61.4, wall: -61.75 } as const;
export const WEST = { half: 2.05, landing: -35.2, ramp: { north: -29.4, turn: -27.8, inner: -35.1, outer: -36.9, half: 1.02 } } as const;

export const treads = Array.from({ length: RISERS - 1 }, (_, i) => ({ reach: (i + 1) * TREAD, y: SILL - ((i + 1) * SILL) / RISERS }));

export interface Piece { outline: readonly AB[]; top: number }
const piece = (outline: readonly AB[], top: number): Piece => ({ outline, top });
const { north: N, first: F, second: M, south: S } = RANGE;
const under = 0.05, inset = 0.06;
const flight = (s0: number, s1: number, at: (reach: number, side: number) => AB): Piece[] =>
  treads.map(({ reach, y }) => piece([at(reach - TREAD - inset, s0), at(reach - TREAD - inset, s1), at(reach - inset, s1), at(reach - inset, s0)], y - under));

export const PIECES: readonly Piece[] = [
  piece(square(TOWER.crown.half, TOWER.crown.cut), TOWER.crown.top), piece(square(TOWER.drum.half, TOWER.drum.cut), TOWER.drum.top),
  piece(cross(TOWER.upper.arm, TOWER.upper.wide), TOWER.upper.top), piece(square(TOWER.shoulder.half), TOWER.shoulder.top),
  piece(cross(TOWER.lower.arm, TOWER.lower.wide), TOWER.lower.top), piece(square(TOWER.corner.half), TOWER.corner.top),
  ...[-1, 1].flatMap((d) => [
    ...([[F, TOP.high], [N, TOP.end], [M, TOP.end], [S, TOP.end]] as const).map(([b, top]) => piece(rect(d < 0 ? -HALF : PAVILION, b - DEEP, d < 0 ? -PAVILION : HALF, b + DEEP), top)),
  ]),
  piece(rect(-CENTRE.half, CENTRE.north, CENTRE.half, N), TOP.end), piece(rect(-CENTRE.half, S, CENTRE.half, CENTRE.south), TOP.end),
  piece([[-PAVILION, N - PLAIN], [PAVILION, N - PLAIN], [PAVILION, N + PLAIN], [SPINE, N + PLAIN], [SPINE, F - PLAIN], [PAVILION, F - PLAIN], [PAVILION, F + PLAIN], [SPINE, F + PLAIN], [SPINE, M - PLAIN], [PAVILION, M - PLAIN],
    [PAVILION, M + PLAIN], [-PAVILION, M + PLAIN], [-PAVILION, M - PLAIN], [-SPINE, M - PLAIN], [-SPINE, F + PLAIN], [-PAVILION, F + PLAIN], [-PAVILION, F - PLAIN], [-SPINE, F - PLAIN], [-SPINE, N + PLAIN], [-PAVILION, N + PLAIN]], TOP.plain),
  piece(rect(-PAVILION, S - PLAIN, PAVILION, S + PLAIN), TOP.plain),
  piece(rect(LINK.west, N + 7, LINK.westBack, F - 7), TOP.link), piece(rect(LINK.west, F + 7, LINK.westBack, M - 7), TOP.link),
  piece(rect(LINK.eastBack, F + 7, LINK.east, M - 7), TOP.link), piece(rect(LINK.eastBack, M + 7, LINK.east, S - 7), TOP.link),
  piece(rect(8, F + 7, LINK.eastBack, M - 7), TOP.court), piece(rect(8, M + 7, LINK.eastBack, S - 7), TOP.court),
  piece(rect(-SOUTH.half, CENTRE.south + 0.12, SOUTH.half, SOUTH.landing - inset), SILL - under),
  ...flight(-SOUTH.half, SOUTH.half, (r, a) => [a, SOUTH.landing + r]),
  piece([[-NORTH.half + inset, NORTH.outer], [NORTH.half - inset, NORTH.outer], [NORTH.half - inset, NORTH.inner], [NORTH.half - inset, CENTRE.north - 0.12], [-NORTH.half + inset, CENTRE.north - 0.12], [-NORTH.half + inset, NORTH.inner]], SILL - under),
  ...flight(NORTH.outer, NORTH.inner, (r, b) => [-NORTH.half - r, b]), ...flight(NORTH.outer, NORTH.inner, (r, b) => [NORTH.half + r, b]),
  piece(rect(WEST.landing + inset, F - WEST.half, -HALF - 0.12, F + WEST.half), SILL - under),
  ...flight(F - WEST.half, F + WEST.half, (r, b) => [WEST.landing - r, b]),
  piece(rect(WEST.ramp.inner, WEST.ramp.north, -HALF - 0.12, F - WEST.half - 0.5), WEST.ramp.half - under),
];
