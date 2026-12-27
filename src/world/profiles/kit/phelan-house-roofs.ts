import type { RoofPart } from '../../appearance/profile.ts';
import { nearOnly } from './near-only.ts';
import { ab, HOUSE, roofAt, ROOF, side, type AB } from './phelan-house-plan.ts';
import { bar, brick, BRICK, CREAM, course, DARK, DARK_WOOD, disc, fence, forward, GREEN, hull, METAL, MORTAR, pipe, pitched, range, ROOF as TILES, ROOF_LINE, RUST, SASH, SASHES, SHINGLE, slab, SOFFIT, slates, STONE, WOOD, type Pt } from './phelan-house-pieces.ts';

type P = readonly [a: number, b: number, y: number];
const { a0, a1, b0, b1, ridge } = ROOF, SLAB = 0.2, BOX = 0.5, SLOPE = (ROOF.y - ROOF.foot) / (ridge - b0);
const half = (y: number, under: number): number => (ROOF.y - under - y) / SLOPE;

function gable(west: boolean, a: number, y0: number, y1: number, rows: number, face: (path: AB[], lo: number, hi: number) => RoofPart): RoofPart[] {
  return range(rows).map((i) => { const lo = y0 + ((y1 - y0) * i) / rows, hi = y0 + ((y1 - y0) * (i + 1)) / rows, h = half(lo, BOX), l: AB = [a, ridge - h], r: AB = [a, ridge + h]; return face(west ? [l, r] : [r, l], lo, hi); });
}
const barge = (from: number, to: number): RoofPart[] => ([[b0 + 0.04, 1], [b1 - 0.04, -1]] as const).flatMap(([foot, k]) => {
  const ring = (b: number): P[] => [from, to].flatMap((a): P[] => [[a, b, roofAt(b) - SLAB + 0.03], [a, b, roofAt(b) - BOX]]);
  return [hull(CREAM, ...ring(foot), ...ring(ridge)), hull(CREAM, ...[from, to].flatMap((a): P[] => [[a, foot, ROOF.foot - 0.12], [a, foot, 7.32], [a, foot + k * 0.62, 7.32], [a, foot + k * 0.62, roofAt(foot + k * 0.62) - BOX + 0.05]]))];
});

const gables = (): RoofPart[] => {
  const wall = (path: AB[], lo: number, hi: number): RoofPart => course(path, lo, hi, 0, BRICK, 'brick', MORTAR, { depth: 0.3, closed: false });
  const W = side([0, 0], [0, HOUSE.b1]).F, S = forward(W, 0.5), E = side([HOUSE.a1, HOUSE.b1], [HOUSE.a1, 0]).F, c = ridge, oct = disc(c, 11.3, 0.35), inner = disc(c, 11.3, 0.26), h0 = half(10.13, BOX), e = HOUSE.b1 - ridge;
  for (const s of [3.37, 5.55]) SASHES.add(forward(W, 0.06), s - 0.42, s + 0.42, 8.62, 9.9, { sill: false });
  for (const k of [-1, 1]) SASHES.add(E, e + k * 0.72 - 0.5, e + k * 0.72 + 0.5, 8.6, 10.05, { sill: false, bars: [2, 1] });
  SASHES.add(E, e - 0.32, e + 0.32, 11.3, 11.88, { rail: 0 });
  return [
    ...gable(true, 0, HOUSE.top - 0.05, 10.12, 8, wall),
    ...gable(true, -0.5, 10.12, 12.9, 7, (path, lo, hi) => course(path, lo, hi, 0, SHINGLE, 'fishscale', '#8f897c', { depth: 0.2, closed: false })),
    hull(SHINGLE, ...[-0.48, -0.3].flatMap((a): P[] => [[a, c - h0, 10.13], [a, c + h0, 10.13], [a, c, ROOF.y - BOX + 0.05]])),
    hull(CREAM, ...[-0.5, 0.1].flatMap((a): P[] => [[a, c - half(10.02, BOX), 10.02], [a, c + half(10.02, BOX), 10.02], [a, c + half(10.12, BOX) + 0.05, 10.13], [a, c - half(10.12, BOX) - 0.05, 10.13]])),
    bar(S, c - half(10.06, BOX), c + half(10.06, BOX), 10.06, 10.16, 0.06, CREAM),
    { ...S.solid(oct, 0, 0.07, WOOD) }, ...nearOnly([S.solid(inner, 0.02, 0.08, DARK_WOOD), ...range(5).map((i) => bar(S, c - 0.2, c + 0.2, 11.12 + i * 0.085, 11.15 + i * 0.085, 0.1, WOOD, 0.05))]),
    ...[3.37, 5.55].flatMap((s) => [bar(W, s - 0.6, s + 0.6, 8.5, 10.04, 0.05, WOOD), ...nearOnly([bar(W, s - 0.6, s - 0.44, 8.5, 10.02, 0.1, WOOD), bar(W, s + 0.44, s + 0.6, 8.5, 10.02, 0.1, WOOD), bar(W, s - 0.66, s + 0.66, 8.42, 8.54, 0.16, DARK_WOOD)])]),
    ...pipe(W, 4.42, 8.05, 9.98, SHINGLE, 0),
    ...gable(false, HOUSE.a1, HOUSE.top - 0.05, 12.75, 15, wall),
    ...nearOnly([bar(E, e - 1.4, e + 1.4, 8.44, 8.6, 0.12, STONE), bar(E, e - 1.3, e + 1.3, 10.12, 10.18, 0.03, DARK), bar(E, e - 0.21, e + 0.21, 8.6, 10.05, 0.05, DARK_WOOD)]), ...pipe(E, 6.4, 2.6, 9.4, SHINGLE, 0),
    ...barge(a0 + 0.05, 0.05), ...barge(HOUSE.a1 - 0.05, a1 - 0.05),
  ];
};

const slopes = (): RoofPart[] => {
  const eave = (wall: number, k: number): RoofPart[] => {
    const at = (t: number): number => wall + k * t, ys = 7.55, from = 0.02, to = HOUSE.a1 - 0.02;
    return [
      hull(CREAM, ...[from, to].flatMap((a): P[] => [[a, at(-0.05), ys], [a, at(0.47), ys], [a, at(0.47), 7.66], [a, at(-0.05), 7.95]])),
      hull(SOFFIT, ...[from, to].flatMap((a): P[] => [[a, at(0.05), ys - 0.02], [a, at(0.46), ys - 0.02], [a, at(0.46), ys], [a, at(0.05), ys]])),
      hull(METAL, ...[a0 + 0.02, a1 - 0.02].flatMap((a): P[] => [[a, at(0.46), 7.64], [a, at(0.62), 7.68], [a, at(0.62), 7.8], [a, at(0.46), 7.8]])),
      ...nearOnly(range(9).map((i) => bracket([0.5 + i * 1.92, wall], [0, k]))),
    ];
  };
  const vent = (a: number, b: number): RoofPart[] => { const y = roofAt(b); return nearOnly([hull('#8b8f90', ...([[a - 0.2, b - 0.18], [a + 0.2, b - 0.18], [a + 0.2, b + 0.18], [a - 0.2, b + 0.18]] as AB[]).flatMap(([p, q]): P[] => [[p, q, y - 0.3], [p, q, y + 0.24]])), slab(a - 0.27, b - 0.25, a + 0.27, b + 0.25, y + 0.22, y + 0.3, ROOF_LINE)]); };
  return [
    ...pitched('a', ridge, b0, b1, a0, a1, ROOF.y, ROOF.foot, TILES, ROOF_LINE, { thick: SLAB, pitch: 0.24 }), ...eave(0, -1), ...eave(HOUSE.b1, 1),
    ...vent(0.6, 0.35), ...vent(10.2, 0.35), ...vent(15.3, 0.35), ...vent(9.9, 7.2), ...vent(14.9, 8.4),
    ...[4.0, 12.7].flatMap((a) => [slab(a - 0.35, 3.85, a + 0.35, 4.4, 12.4, 14.15, '#4b4f53'), slab(a - 0.45, 3.75, a + 0.45, 4.5, 14.15, 14.32, '#3a3d40')]),
    ...nearOnly([hull(ROOF_LINE, ...([[13.2, 0.5], [13.3, 0.5], [13.3, 0.6], [13.2, 0.6]] as AB[]).flatMap(([p, q]): P[] => [[p, q, 8.8], [p, q, 9.9]]))]),
  ];
};
export function bracket([a, b]: AB, [da, db]: AB, y = 7.6, h = 0.36, out = 0.3): RoofPart {
  const w = 0.075, p = (s: number, t: number, v: number): P => [a + s * Math.abs(db) + t * da, b + s * Math.abs(da) + t * db, v];
  return hull(CREAM, ...[-w, w].flatMap((s): P[] => [p(s, -0.02, y), p(s, out, y), p(s, out, y - 0.1), p(s, 0.1, y - h), p(s, -0.02, y - h)]));
}

function dormer(a: number, wall: number, k: number): RoofPart[] {
  const top = 11.45, m = 1.35, face = wall - k * 0.05, y0 = roofAt(face) - 0.05, x0 = (top - y0) / m, back = ridge + k * (ROOF.y - top) / SLOPE, front = wall + k * 0.35, foot = 10.15, x1 = (top - foot) / m;
  const S = k < 0 ? side([a + 3, face], [a - 3, face]).F : side([a - 3, face], [a + 3, face]).F, c = 3, line = (x: number): number => top - m * Math.abs(x), t = 0.17;
  const tri = (x: number, y: number, b: number): P[] => [[a - x, b, y], [a + x, b, y], [a, b, top]];
  const slope = (s: number): P[] => [[a, face, top], [a + s * x0, face, y0], [a, back, top]];
  SASHES.add(forward(S, 0.05), c - 0.44, c + 0.44, k < 0 ? 8.62 : 8.95, 10.0, { sill: false, rail: k < 0 ? 0 : 0.5, ...(k < 0 ? { bars: [1, 2] as const } : {}) });
  return [
    hull(TILES, ...tri(x0, y0, face), [a, back - k * 0.1, top]), hull(TILES, ...tri(x1 + 0.06, foot - 0.03, front), ...tri(x1 + 0.06, foot - 0.03, face)),
    slates([slope(1), slope(-1)], 0.24, ROOF_LINE),
    S.solid([[c - x0 + 0.12, y0 - 0.1], [c + x0 - 0.12, y0 - 0.1], [c + x1 - 0.05, foot + 0.02], [c - x1 + 0.05, foot + 0.02]], -0.1, 0.02, BRICK),
    forward(S, 0.4).solid([[c - x1 + 0.08, foot], [c + x1 - 0.08, foot], [c, top - 0.14]], -0.1, 0.02, '#75564a'),
    bar(S, c - 0.62, c + 0.62, k < 0 ? 8.5 : 8.8, foot, 0.05, CREAM), bar(S, c - x1 + 0.02, c + x1 - 0.02, foot - 0.12, foot, 0.42, CREAM),
    ...nearOnly([-1, 1].flatMap((s) => [
      S.solid([[c + s * x0, y0], [c + s * (x0 - t), y0], [c + s * (x1 - t), foot], [c + s * x1, foot]] as Pt[], 0, 0.06, CREAM),
      forward(S, 0.4).solid([[c + s * (x1 + 0.05), foot - 0.02], [c + s * (x1 - 0.1), foot - 0.02], [c, line(0) - 0.14], [c, line(0) + 0.02]] as Pt[], 0, 0.05, CREAM),
    ])),
    ...nearOnly(range(4).map((i) => bar(forward(S, 0.4), c - x1 + 0.12 + i * 0.1, c + x1 - 0.12 - i * 0.1, foot + 0.12 + i * 0.16, foot + 0.135 + i * 0.16, 0.03, DARK_WOOD, 0))),
  ];
}
const balcony = (): RoofPart[] => {
  const l = 5.65, r = 8.65, n = -0.9, y = 7.98, at: P[] = [[l, -0.45, y], [l, n, y], [r, n, y], [r, -0.45, y]];
  return [
    slab(l, n, r, 0.1, y - 0.2, y, CREAM), slab(l + 0.05, n + 0.05, r - 0.05, 0.1, y - 0.24, y - 0.19, DARK), ...fence(at, 0.95, RUST, { pitch: 0.25, width: 0.022, foot: 0.12, thick: 0.02 }),
    ...[6.0, 8.05].flatMap((a) => [slab(a - 0.05, n, a + 0.05, n + 0.1, 0, y - 0.2, RUST), ...nearOnly([slab(a - 0.03, n + 0.02, a + 0.03, 0.02, 7.0, 7.08, RUST)])]), ...nearOnly([slab(6.0, n + 0.02, 8.05, n + 0.08, 7.0, 7.08, RUST), slab(l + 0.02, n + 0.02, r - 0.02, n + 0.08, y - 0.28, y - 0.2, RUST)]),
  ];
};
export const roofs = (): RoofPart[] => {
  const n = side([HOUSE.step, 0], [0, 0]), s = side([BLOCK_A, HOUSE.b1], [HOUSE.a1, HOUSE.b1]), nn = side([HOUSE.a1, -HOUSE.out], [HOUSE.step, -HOUSE.out]);
  return [...gables(), ...slopes(), ...dormer(7.15, 0, -1), ...dormer(5.4, HOUSE.b1, 1), ...balcony(), ...pipe(n.F, n.s(3.35), 0.1, 7.25), ...pipe(nn.F, nn.s(16.2), 0.1, 7.25), ...pipe(s.F, s.s(16.2), 0.1, 7.25, GREEN)];
};
const BLOCK_A = 12.5;
