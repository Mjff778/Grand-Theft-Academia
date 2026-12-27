import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { WallSurface } from '../wall-surface.ts';
import { nearOnly } from './kit/near-only.ts';
import { bar, box, disc, finely, forward, joinery, piecesOn, range, type P3, type Pt } from './kit/newman-centre-pieces.ts';
import { archOutline, ringStones, type Face } from './kit/stonework.ts';
import { ab, BACK, BAY, E, FENCE, GLAZED, JETTY, LOGGIA, N, PORCH, REAR_N, rect, ring, ROUND, roundWall, S, side, SIGN_AT, STEP_AT, W, WING, type AB } from './kit/transitional-year-programme-plan.ts';


const BRICK = '#693f24', MORTAR = '#553424', BROWN = '#5f3d28', BROWN_JOINT = '#4f3224';
const ROUGH = '#58493f', ROUGH_JOINT = '#403429', STONE = '#6c4b2f', CARVED = '#5e412a', STEP = '#6c574b', DARKSTONE = '#42352c';
const TILE = '#7b3a24', TILE_LINE = '#4a241b', TILE2 = '#7b3c28', PAN = '#934a35', PAN_LINE = '#6c3324', ROUND_TILE = '#744635', ROUND_LINE = '#532f24';
const SHINGLE = '#5a4a3c', SHINGLE_LINE = '#43382d', DECK = '#a6a49c', DECK_RIM = '#c2c0b8', COPPER = '#6d8a7c', COPPER_LINE = '#88a595';
const CREAM = '#8d846d', FRAME = '#a39d8c', SOFFIT = '#9c9094', GLASS = '#333a3f', LEADED = '#4a5049', WOOD = '#38251f', TIMBER = '#4a3029', AC = '#c9c5b6', AC_GRILLE = '#544e46';
const SIGN = '#8b8e8d', POST = '#4e4f52', NAVY = '#33353b', METAL = '#8d8f90', CAP = '#4a4541', SLAB = '#97918a', IRON = '#1f2022';

const { hull, prism, slab, course, block4, slates, fence } = piecesOn({ ab, side });
type Quad = readonly P3[];

const MAIN = { a: -2.49, y: 11.88, w: 0.896, e: 0.895, kick: -7.1, kickY: 7.75, eave: -8.95, eaveY: 7.1, n: -7.65, s: 6.44 } as const;
const FRONT = { b: -0.41, y: 12.05, a: -8.76, n: -3.62, s: 2.6, foot: 7.73 } as const;
const BACKS = { y: 11.4, n: -3.2, s: 1, pn: 0.95, ps: 0.82, an: 5.6, as: 6.55, valley: -1.1 } as const;
const WINGROOF = { a: 0.35, y: 9.55, b: 8.1, w: -3.47, e: 3.86, eave: 7, foot: 7.7, s: 8.63 } as const;
const mainE = (a: number): number => MAIN.y - MAIN.e * (a - MAIN.a), backS = (b: number): number => BACKS.y - BACKS.ps * (b - BACKS.s), backN = (b: number): number => BACKS.y + BACKS.pn * (b - BACKS.n);
const slopes = (quads: readonly Quad[], colour: string, line: string, o: { t?: number; pitch?: number; ribs?: boolean } = {}): RoofPart[] => [
  ...quads.map((q) => hull(colour, ...q, ...q.map(([a, b, y]): P3 => [a, b, y - (o.t ?? 0.2)]))), slates(quads, o.pitch ?? 0.2, line, o.ribs ? { dir: 'ribs', width: 0.09, out: 0.035 } : { width: 0.024 }),
];
const pantiled = (quads: readonly Quad[], colour = PAN, line = PAN_LINE): RoofPart[] => [...slopes(quads, colour, line, { ribs: true, pitch: 0.24 }), slates(quads, 0.36, line, { width: 0.03, out: 0.02 })];

const rake = (F: Face, pts: readonly Pt[], deep: number, t0: number, t1: number, colour = CREAM): RoofPart[] => pts.slice(1).map((q, i) => { const p = pts[i]!; return F.solid([[p[0], p[1] - 0.06], [q[0], q[1] - 0.06], [q[0], q[1] - deep], [p[0], p[1] - deep]], t0, t1, colour); });
const gable = (F: Face, y0: number, y1: number, left: (y: number) => number, right: (y: number) => number, colour: string, surface: WallSurface, mortar: string, out = 0): RoofPart[] => {
  const n = Math.max(1, Math.round((y1 - y0) / 0.4)), h = (y1 - y0) / n;
  return range(n).flatMap((i): RoofPart[] => { const y = y0 + i * h, l = left(y + h), r = right(y + h); return r - l < 0.12 ? [] : [{ type: 'wallCourse', path: [F.at(l, out), F.at(r, out)], y, height: h, depth: 0.2, surface, mortar, colour, closed: false }]; });
};
const SCALE = { w: 0.18, h: 0.14 } as const;
const scales = (F: Face, y0: number, y1: number, left: (y: number) => number, right: (y: number) => number, out: number, holes: readonly (readonly [number, number, number, number])[] = []): RoofPart => {
  const faces: CrystalPoint[][] = [], { w, h } = SCALE, m = w * 0.5, up = 0.075;
  for (let k = Math.ceil(y0 / h); (k + 1) * h <= y1 + 0.02; k++) {
    const y = k * h, l = left(y + up) + m - 0.02, r = right(y + up) - m + 0.02;
    for (let j = Math.ceil(l / w - (k % 2) / 2); (j + (k % 2) / 2) * w <= r; j++) {
      const s = (j + (k % 2) / 2) * w;
      if (!holes.some(([a, b, c, d]) => s > a && s < b && y > c - 0.05 && y < d)) faces.push([F.at3(s - m, out, y), F.at3(s + m, out, y), F.at3(s, out, y + up)]);
    }
  }
  return { type: 'scoreLines', faces, dir: 'courses', pitch: h, start: up / 2, width: up * 0.96, out: 0.012, colour: TILE_LINE };
};
const eave = (outline: readonly AB[], edge: readonly AB[], y: number): RoofPart[] => [prism(outline, y - 0.1, y + 0.06, SOFFIT), course(edge, y - 0.12, y + 0.17, 0.05, CREAM, undefined, undefined, { depth: 0.14 }), course(edge, y + 0.08, y + 0.17, 0.12, CREAM, undefined, undefined, { depth: 0.12 })];

const roofs = (): RoofPart[] => {
  const { a: r, y: top, kick, kickY, eave: ea, eaveY, n, s } = MAIN, front = side([FRONT.a, N], [FRONT.a, S]), c = front.s(FRONT.b);
  const north = side([E.low, MAIN.n], [W, MAIN.n]), south = side([W, MAIN.s], [E.low, MAIN.s]), wing = side([WINGROOF.w, WINGROOF.b], [WINGROOF.e, WINGROOF.b]);
  const eastN = side([BACKS.an, STEP_AT], [BACKS.an, -6]), eastS = side([BACKS.as, 6], [BACKS.as, -3]);
  const lowW = WINGROOF.foot, wx = WINGROOF.a - (WINGROOF.y - lowW) * (WINGROOF.a - WINGROOF.w) / (WINGROOF.y - WINGROOF.eave), ex = WINGROOF.a + (WINGROOF.y - lowW) * (WINGROOF.e - WINGROOF.a) / (WINGROOF.y - WINGROOF.eave);
  const fold = 4.3, h1: P3 = [5.5, fold, backS(fold)], h2: P3 = [6.15, 6.4, backS(6.4)], h3: P3 = [6.95, 8.5, 6.3];
  return [
    ...slopes([
      [[r, n, top], [r, s, top], [kick, s, kickY], [kick, n, kickY]], [[kick, n, kickY], [kick, -2.35, kickY], [ea, -2.35, eaveY], [ea, n, eaveY]], [[kick, 1.4, kickY], [kick, 6.05, kickY], [ea, 6.96, eaveY], [ea, 1.4, eaveY]],
      [[r, n, top], [r, s, top], [2.9, s, mainE(2.9)], [2.9, n, mainE(2.9)]], [[2.9, n, mainE(2.9)], [2.9, REAR_N, mainE(2.9)], [5.15, REAR_N, 4.55], [5.15, n, 4.55]],
      [[FRONT.a, FRONT.b, FRONT.y], [r + 0.15, FRONT.b, FRONT.y], [r + 0.15, FRONT.n, FRONT.foot], [FRONT.a, FRONT.n, FRONT.foot]], [[FRONT.a, FRONT.b, FRONT.y], [r + 0.15, FRONT.b, FRONT.y], [r + 0.15, FRONT.s, FRONT.foot], [FRONT.a, FRONT.s, FRONT.foot]],
      [[r + 0.1, BACKS.n, BACKS.y], [BACKS.an, BACKS.n, BACKS.y], [BACKS.an, -5.4, backN(-5.4)], [r + 0.1, -5.4, backN(-5.4)]], [[4.4, BACKS.n, BACKS.y], [BACKS.an, BACKS.n, BACKS.y], [BACKS.an, BACKS.valley, 9.4], [4.4, BACKS.valley, 9.4]],
      [[4.4, BACKS.s, BACKS.y], [BACKS.as, BACKS.s, BACKS.y], [BACKS.as, BACKS.valley, 9.4], [4.4, BACKS.valley, 9.4]], [[r + 0.1, BACKS.s, BACKS.y], [BACKS.as, BACKS.s, BACKS.y], [BACKS.as, fold, backS(fold)], [r + 0.1, fold, backS(fold)]],
      [[-1.2, fold, backS(fold)], h1, h2, [-1.2, 6.4, backS(6.4)]], [[2.6, 6.4, backS(6.4)], h2, h3, [2.6, 8.5, 6.3]], [h1, [6.95, 4.15, 6.3], [6.95, 6.4, 6.3], h2], [h2, [6.95, 6.4, 6.3], h3],
      [[WINGROOF.a, 5.9, WINGROOF.y], [WINGROOF.a, WINGROOF.b, WINGROOF.y], [ex, WINGROOF.b, lowW], [ex, 5.9, lowW]], [[ex, 5.9, lowW], [ex, WINGROOF.b - 0.3, lowW], [WINGROOF.e, WINGROOF.s, WINGROOF.eave], [WINGROOF.e, 5.9, WINGROOF.eave]],
      [[E.north, -3.35, 8.5], [8.3, -3.35, 8.5], [11.15, -7.25, 6.5], [E.north - 0.3, -7.25, 6.5]], [[E.north, -3.35, 8.5], [8.3, -3.35, 8.5], [11.15, 0.55, 6.5], [E.north, 0.55, 6.5]], [[8.3, -3.35, 8.5], [11.15, 0.55, 6.5], [11.15, -7.25, 6.5]],
    ], SHINGLE, SHINGLE_LINE),
    ...pantiled([
      [[ea, 6.96, eaveY], [-2.4, 6.96, eaveY], [-2.4, 6.05, 7.76], [-7.1, 6.05, 7.74]], [[WINGROOF.a, 6.2, WINGROOF.y], [WINGROOF.a, WINGROOF.b, WINGROOF.y], [wx, WINGROOF.b, lowW], [wx, 6.2, lowW]],
      [[wx, 5.9, lowW], [wx, WINGROOF.b - 0.3, lowW], [WINGROOF.w, WINGROOF.s, WINGROOF.eave], [WINGROOF.w, 5.9, WINGROOF.eave]], [[WINGROOF.w, WINGROOF.s, WINGROOF.eave], [WINGROOF.e, WINGROOF.s, WINGROOF.eave], [ex, 7.68, 7.78], [wx, 7.68, 7.78]],
    ]),
    ...nearOnly([hull(SHINGLE_LINE, ...[n, s].flatMap((b): P3[] => [[r - 0.12, b, top - 0.1], [r + 0.12, b, top - 0.1], [r, b, top + 0.06]])), hull(SHINGLE_LINE, ...[FRONT.a, r].flatMap((a): P3[] => [[a, FRONT.b - 0.11, FRONT.y - 0.14], [a, FRONT.b + 0.11, FRONT.y - 0.14], [a, FRONT.b, FRONT.y + 0.05]])),
      hull(PAN, ...[6.3, 8.1].flatMap((b): P3[] => [[WINGROOF.a - 0.14, b, 9.46], [WINGROOF.a + 0.14, b, 9.46], [WINGROOF.a, b, 9.68]])), ...[[0.13, 9.6, 9.75], [0.07, 9.75, 9.85], [0.15, 9.85, 10.1]].map(([k, y0, y1]) => prism(ring([WINGROOF.a, 8.05], k!, range(6).map((i) => i * 60)), y0!, y1!, PAN_LINE))]),
    ...rake(front.F, [[front.s(FRONT.n), FRONT.foot - 0.04], [c, FRONT.y - 0.04], [front.s(FRONT.s), FRONT.foot - 0.04]], 0.34, -0.62, 0.03), ...nearOnly(rake(front.F, [[front.s(FRONT.n), FRONT.foot - 0.06], [c, FRONT.y - 0.06], [front.s(FRONT.s), FRONT.foot - 0.06]], 0.17, 0.03, 0.08)),
    ...([[FRONT.n, -2.38], [1.43, FRONT.s]] as const).flatMap(([b0, b1]) => [slab(FRONT.a - 0.02, b0 - 0.02, W, b1, 7.36, 7.66, CREAM), slab(FRONT.a - 0.1, b0 - 0.1, W, b1 + 0.02, 7.58, 7.72, CREAM)]),
    ...rake(north.F, [[north.s(5.15), 4.53], [north.s(2.9), mainE(2.9) - 0.02], [north.s(r), top - 0.02], [north.s(kick), kickY - 0.02], [north.s(-8.6), 7.18]], 0.3, -0.28, 0.03),
    ...rake(south.F, [[south.s(-7.2), 7.65], [south.s(r), top - 0.02], [south.s(1.4), mainE(1.4) - 0.02]], 0.3, -0.42, 0.03),
    ...rake(wing.F, [[wing.s(wx), lowW - 0.02], [wing.s(WINGROOF.a), WINGROOF.y - 0.02], [wing.s(ex), lowW - 0.02]], 0.26, -0.5, 0.03),
    ...rake(eastN.F, [[eastN.s(BACKS.valley), 9.38], [eastN.s(BACKS.n), 11.38], [eastN.s(-5.4), backN(-5.4) - 0.02]], 0.28, -0.32, 0.03), ...rake(eastS.F, [[eastS.s(fold), backS(fold) - 0.02], [eastS.s(BACKS.s), 11.38], [eastS.s(BACKS.valley), 9.38]], 0.28, -0.28, 0.03),
    ...eave(rect(ea, -7.8, W + 0.1, -2.35), [[-7, -7.8], [ea, -7.8], [ea, -2.35], [-8.1, -2.35]], 6.9), ...eave([[ea, 1.95], [W, 1.95], [W, S - 0.1], [WING.a0 + 0.1, S - 0.1], [WING.a0 + 0.1, 6.96], [ea, 6.96]], [[-8.1, 1.95], [ea, 1.95], [ea, 6.96], [WINGROOF.w, 6.96], [WINGROOF.w, WINGROOF.s], [WINGROOF.e, WINGROOF.s], [WINGROOF.e, 7.9]], 6.88),
    prism(rect(WINGROOF.w, S - 0.1, WINGROOF.e, WINGROOF.s), 6.78, 6.94, SOFFIT),
    ...eave(rect(WING.a1 - 0.1, S - 0.1, 6.95, 8.5), [[WINGROOF.e - 0.8, 8.5], [6.95, 8.5], [6.95, 4.2]], 6.12), prism(rect(E.south - 0.1, 4.15, 6.95, 8.4), 6.02, 6.18, SOFFIT),
    ...eave(rect(0.6, -5.4, BACKS.an, REAR_N + 0.1), [[BACKS.an, -5.4], [1, -5.4]], 9.1), ...eave(rect(E.north - 0.4, -7.25, 11.15, 0.55), [[E.south, 0.55], [11.15, 0.55], [11.15, -7.25], [E.north - 0.4, -7.25]], 6.32),
    prism(rect(r + 0.1, BACKS.n - 0.05, 4.55, BACKS.s + 0.05), 11.1, 11.5, DECK), ...nearOnly(([[r + 0.05, BACKS.n - 0.12, 4.6, BACKS.n + 0.04], [r + 0.05, BACKS.s - 0.04, 4.6, BACKS.s + 0.12], [r + 0.05, BACKS.n - 0.12, r + 0.2, BACKS.s + 0.12], [4.45, BACKS.n - 0.12, 4.6, BACKS.s + 0.12]] as const).map(([a0, b0, a1, b1]) => slab(a0, b0, a1, b1, 11.2, 11.56, DECK_RIM))),
    ...([[-0.83, -1.5, 0.2, 0.55], [0.95, -0.95, 0.42, 0.8], [2.75, -1.4, 0.2, 0.55]] as const).flatMap(([a, b, k, h]) => [slab(a - k * 0.7, b - k * 0.7, a + k * 0.7, b + k * 0.7, 11.45, 11.5 + h * 0.6, METAL), slab(a - k, b - k, a + k, b + k, 11.5 + h * 0.6, 11.5 + h, CAP)]),
    ...nearOnly([...[-0.75, 0.4, 2, 3.4, 4.8].map((a) => [a, -3.62] as const), ...[0.25, 1.85, 3.4, 4.75].map((a) => [a, 1.4] as const)].map(([a, b]) => { const y = b < 0 ? backN(b) : backS(b); return slab(a - 0.17, b - 0.17, a + 0.17, b + 0.17, y - 0.1, y + 0.32, DECK_RIM); })),
  ];
};

const gables = (): RoofPart[] => {
  const north = side([E.low, N], [W, N]), south = side([W, S + 0.05], [E.low, S + 0.05]), wing = side([WING.a0, WING.b], [WING.a1, WING.b]), eastN = side([E.north, STEP_AT], [E.north, REAR_N]), eastS = side([E.south, S], [E.south, STEP_AT]);
  const west = (y: number): number => MAIN.a - (MAIN.y - y) / MAIN.w, east = (y: number): number => MAIN.a + (MAIN.y - y) / MAIN.e, t = 0.04;
  const steep = (y: number): number => (y > mainE(2.9) ? east(y) : 2.9 + ((mainE(2.9) - y) * 2.25) / (mainE(2.9) - 4.55));
  const core = (F: Face, pts: readonly Pt[], colour: string): RoofPart => F.solid(pts, -0.4, -0.02, colour), inner = side([E.north, REAR_N], [-1.2, REAR_N]), jog = side([E.south, STEP_AT], [E.north - 0.2, STEP_AT]);
  return [
    ...gable(north.F, 4.4, 11.6, (y) => Math.max(0, north.s(Math.min(E.low, steep(y + t)))), (y) => north.s(Math.max(W, west(y + t))), BROWN, 'brick', BROWN_JOINT, 0.012), core(north.F, [[north.s(4.9), 4.4], [north.s(2.75), 7], [north.s(MAIN.a), 11.7], [north.s(W + 0.1), 7.3], [north.s(W + 0.1), 4.4]], BROWN),
    ...gable(south.F, 7.6, 11.6, (y) => south.s(west(y + t)), (y) => south.s(Math.min(1.5, east(y + t))), TILE, 'none', TILE_LINE, 0.06), scales(south.F, 7.6, 11.6, (y) => south.s(west(y + t)), (y) => south.s(Math.min(1.5, east(y + t))), 0.06, [[south.s(-4.35), south.s(-0.95), 8.24, 9.8]]), core(south.F, [[south.s(-7.2), 7.45], [south.s(1.5), 7.45], [south.s(1.5), 8.1], [south.s(MAIN.a), 11.7]], TILE),
    ...gable(wing.F, 7.6, 9.45, (y) => wing.s(WINGROOF.a - (WINGROOF.y - y - t) / 0.667), (y) => wing.s(WINGROOF.a + (WINGROOF.y - y - t) / 0.726), TILE, 'none', TILE_LINE, 0.1), scales(wing.F, 7.6, 9.4, (y) => wing.s(WINGROOF.a - (WINGROOF.y - y - t) / 0.667), (y) => wing.s(WINGROOF.a + (WINGROOF.y - y - t) / 0.726), 0.1, [[wing.s(WINGROOF.a) - 0.3, wing.s(WINGROOF.a) + 0.4, 8.05, 8.95]]), core(wing.F, [[wing.s(-2.3), 7.6], [wing.s(2.85), 7.6], [wing.s(WINGROOF.a), 9.45]], TILE),
    ...gable(eastN.F, 6.9, 11.1, () => 0, (y) => eastN.s(Math.max(REAR_N, BACKS.n - (BACKS.y - y - t) / BACKS.pn)), TILE, 'fishscale', TILE_LINE, 0.04).slice(0, 8), ...gable(eastN.F, 9.13, 11.1, (y) => eastN.s(BACKS.n + (BACKS.y - y - t) / BACKS.pn), (y) => eastN.s(Math.max(REAR_N, BACKS.n - (BACKS.y - y - t) / BACKS.pn)), TILE, 'fishscale', TILE_LINE, 0.045),
    core(eastN.F, [[0, 6.9], [0, 9.2], [eastN.s(BACKS.n), 11.3], [eastN.F.length, 9.4], [eastN.F.length, 6.9]], TILE),
    ...gable(eastS.F, 6.9, 11.1, (y) => eastS.s(Math.min(4.2, BACKS.s + (BACKS.y - y - t) / BACKS.ps)), (y) => eastS.s(Math.max(STEP_AT, BACKS.s - (BACKS.y - y - t) / BACKS.pn)), TILE, 'fishscale', TILE_LINE, 0.04), core(eastS.F, [[eastS.s(4.2), 6.9], [eastS.s(4.2), 8.5], [eastS.s(BACKS.s), 11.3], [eastS.F.length, 9.2], [eastS.F.length, 6.9]], TILE),
    { type: 'wallCourse', path: [inner.F.at(0, 0.012), inner.F.at(inner.F.length, 0.012)], y: 6.9, height: 2.3, depth: 0.3, surface: 'brick', mortar: BROWN_JOINT, colour: BROWN, closed: false }, bar(jog.F, 0, jog.F.length, 6.2, 9.35, 0.01, TILE, -0.3),
    ...nearOnly(oculus(forward(wing.F, 0.1), wing.s(WINGROOF.a + 0.08), 8.52)),
    ...hood(forward(south.F, 0.06), south.s(-4.35), south.s(-0.95), 9.36, 9.8, 0.34), bar(south.F, south.s(-4), south.s(-1.3), 8.24, 8.36, 0.17, CREAM), ...nearOnly(range(26).map((i) => { const a = -0.98 + ((i * 7) % 11) * 0.13, y = 8.2 + ((i * 5) % 9) * 0.14; return bar(south.F, south.s(Math.min(a, 0.35)), south.s(Math.min(a, 0.35)) + 0.11, y, y + 0.07, 0.075, '#b9a59b'); })),
  ];
};
const oculus = (F: Face, s: number, y: number): RoofPart[] => [
  F.solid([[s, y - 0.68], [s + 0.13, y - 0.3], [s + 0.55, y], [s + 0.13, y + 0.3], [s, y + 0.62], [s - 0.13, y + 0.3], [s - 0.55, y], [s - 0.13, y - 0.3]].map(([u, v]): Pt => [s + (u! - s) * 0.62, y + (v! - y) * 0.62]), -0.05, 0.05, FRAME),
  ...[[0, 0.62], [0, -0.68], [0.55, 0], [-0.55, 0]].map(([u, v]) => F.solid(u === 0 ? [[s - 0.17, y], [s + 0.17, y], [s, y + v!]] : [[s, y - 0.17], [s, y + 0.17], [s + u!, y]], -0.05, 0.05, FRAME)),
  F.solid(disc(s, y, 0.25, 10).map(([u, v]): Pt => [u, y + (v - y) * 1.35]), -0.05, 0.07, FRAME), { ...F.solid(disc(s, y, 0.17, 10).map(([u, v]): Pt => [u, y + (v - y) * 1.4]), 0, 0.085, '#59594f') },
];
const hood = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour = TILE2): RoofPart[] => {
  const in0 = 0.28, corners = [F.at3(s0, -0.05, y0), F.at3(s1, -0.05, y0), F.at3(s0 + in0, out, y0), F.at3(s1 - in0, out, y0), F.at3(s0 + in0 * 0.6, 0.01, y1), F.at3(s1 - in0 * 0.6, 0.01, y1), F.at3(s0 + in0, out, y0 + 0.05), F.at3(s1 - in0, out, y0 + 0.05)];
  return [{ type: 'crystal', colour, corners }, { type: 'scoreLines', faces: [[F.at3(s0 + in0, out, y0 + 0.05), F.at3(s1 - in0, out, y0 + 0.05), F.at3(s1 - in0 * 0.6, 0.01, y1), F.at3(s0 + in0 * 0.6, 0.01, y1)]], dir: 'courses', pitch: 0.14, width: 0.022, out: 0.012, colour: TILE_LINE }];
};

const SASHES = joinery(FRAME, GLASS, { bar: 0.075 }), LIGHTS = joinery(FRAME, LEADED, { bar: 0.07 }), PANES = joinery(FRAME, '#4d5350', { bar: 0.06, deep: 0.06 }), BOWED = joinery(FRAME, GLASS, { bar: 0.035, deep: 0.035 }), DARKS = joinery(WOOD, GLASS, { bar: 0.09 });
const G = side([W, N], [W, S]), T = side([JETTY.a, JETTY.b0], [JETTY.a, JETTY.b1]);
const cooler = (F: Face, s: number, y: number, w = 0.55, h = 0.36, out = 0.42): RoofPart[] => [bar(F, s - w / 2, s + w / 2, y, y + h, out, AC), ...nearOnly([bar(F, s - w / 2 + 0.05, s + w / 2 - 0.05, y + 0.05, y + h - 0.05, out + 0.01, AC_GRILLE, out - 0.02)])];
const rough = (path: readonly AB[], y0: number, y1: number, out: number): RoofPart => course(path, y0, y1, out, ROUGH, 'rough-stone', ROUGH_JOINT);
const sill = (F: Face, s0: number, s1: number, y: number, colour = STONE): RoofPart[] => [bar(F, s0 - 0.1, s1 + 0.1, y - 0.14, y, 0.09, colour)];
const bracket = (F: Face, s: number, w: number, y0: number, y1: number, out: number): RoofPart[] => [
  { type: 'crystal', colour: CARVED, corners: [-1, 1].flatMap((k) => [F.at3(s + (k * w) / 2, -0.05, y0), F.at3(s + (k * w) / 2, 0.1, y0), F.at3(s + (k * w) / 2, out * 0.75, y0 + (y1 - y0) * 0.55), F.at3(s + (k * w) / 2, out, y1), F.at3(s + (k * w) / 2, -0.05, y1)]) },
  ...nearOnly([bar(F, s - w / 2 - 0.05, s + w / 2 + 0.05, y1 - 0.12, y1, out + 0.05, STONE), ...range(3).map((i) => bar(F, s - w / 2 - 0.02, s + w / 2 + 0.02, y0 + 0.08 + i * 0.16, y0 + 0.14 + i * 0.16, 0.16 + i * 0.14, STONE))]),
];
const front = (): RoofPart[] => {
  const { F } = G, s = G.s, foot: AB[] = [[W, -3.52], ...BAY, [W, S]], [n, m, o] = [0, 1, 2].map((k) => side(BAY[k]!, BAY[k + 1]!)) as [typeof G, typeof G, typeof G], ms = (b: number): number => m.s(b);
  const f = T.F, t = (b: number): number => T.s(b);
  LIGHTS.add(m.F, ms(-1.13), ms(0.36), 3.05, 3.72); SASHES.add(m.F, ms(-1.13), ms(0.36), 1.67, 2.98);
  for (const X of [n, o]) SASHES.add(X.F, X.F.length / 2 - 0.27, X.F.length / 2 + 0.27, 1.67, 2.98, { rail: 0.5 });
  LIGHTS.add(F, s(2.98), s(4.53), 3.07, 3.72, { lights: 2 }); SASHES.add(F, s(2.98), s(4.53), 1.72, 2.98, { lights: 2 });
  SASHES.add(F, s(3.21), s(4.29), 5.25, 7.0, { rail: 0.46 });
  const bay: AB[] = [[JETTY.a, -1.86], [JETTY.a - 0.28, -1.06], [JETTY.a - 0.28, 0.36], [JETTY.a, 1.14]], bow: AB[] = [[JETTY.a - 0.03, -5.18], [JETTY.a - 0.17, -4.99], [JETTY.a - 0.21, -4.78], [JETTY.a - 0.17, -4.56], [JETTY.a - 0.03, -4.37]];
  bay.slice(1).forEach((q, i) => { const X = side(bay[i]!, q); SASHES.add(forward(X.F, 0.02), 0.03, X.F.length - 0.03, 5.17, 7.08, { rail: i === 1 ? 0.52 : 0.5 }); });
  for (const [b0, b1] of [[-5.8, -5.2], [-4.35, -3.75]] as const) { LIGHTS.add(f, t(b0), t(b1), 6.36, 6.82); SASHES.add(f, t(b0), t(b1), 5.12, 6.36); }
  bow.slice(1).forEach((q, i) => { const X = side(bow[i]!, q); BOWED.add(X.F, 0, X.F.length, 5.12, 6.34); BOWED.add(X.F, 0, X.F.length, 6.4, 6.82, { tint: LEADED }); });
  const c = t(FRONT.b), wide = (foot: number) => (y: number): number => Math.min(1, (FRONT.y - y - 0.06) / (FRONT.y - FRONT.foot)) * Math.abs(foot - FRONT.b) * 0.985, up = wide(FRONT.n), dn = wide(FRONT.s);
  return [
    rough(foot, 0, 1.42, 0.1), course(foot, 1.42, 1.56, 0.13, STONE), rough([[E.low, N], [W, N], [W, PORCH.b - 1.4]], 0, 1.42, 0.1), course([[E.low, N], [W, N], [W, PORCH.b - 1.05]], 1.42, 1.56, 0.13, STONE),
    course(BAY, 3.76, JETTY.y, 0.03, STONE), course(BAY, 2.97, 3.06, 0.06, STONE), course([BAY[3]!, [W, S]], 3.74, 3.92, 0.02, STONE), bar(F, s(2.88), s(4.63), 2.97, 3.08, 0.05, STONE), bar(F, s(2.88), s(4.63), 1.56, 1.72, 0.1, STONE),
    ...nearOnly([n, m, o].flatMap(({ F: B }) => range(8).flatMap((i) => { const w = i % 2 ? 0.16 : 0.26, y = 1.56 + i * 0.275; return [bar(B, 0, w, y, y + 0.265, 0.018, i % 2 ? CARVED : STONE), bar(B, B.length - w, B.length, y, y + 0.265, 0.018, i % 2 ? CARVED : STONE)]; }))),
    ...[n, o].flatMap(({ F: B }) => cooler(B, B.length / 2, 3.14, 0.56, 0.4, 0.4)), ...cooler(F, s(3.72), 6.52, 0.7, 0.42, 0.4), ...sill(F, s(3.21), s(4.29), 5.25),
    prism([[JETTY.a + 0.03, JETTY.b0 + 0.03], [W + 0.1, JETTY.b0 + 0.03], [W + 0.1, JETTY.b1 - 0.03], [JETTY.a + 0.03, JETTY.b1 - 0.03]], JETTY.y + 0.02, 7.1, TILE), prism([[JETTY.a - 0.03, JETTY.b0 - 0.03], [W + 0.05, JETTY.b0 - 0.03], [W + 0.05, JETTY.b1 + 0.03], [JETTY.a - 0.03, JETTY.b1 + 0.03]], JETTY.y - 0.08, JETTY.y + 0.06, WOOD),
    course([[W, JETTY.b0], [JETTY.a, JETTY.b0], [JETTY.a, JETTY.b1], [W, JETTY.b1]], JETTY.y + 0.02, JETTY.y + 0.3, 0.07, TILE), course([[W, JETTY.b0], [JETTY.a, JETTY.b0], [JETTY.a, JETTY.b1], [W, JETTY.b1]], JETTY.y + 0.3, 7.12, 0.02, TILE, undefined, undefined, { closed: false }),
    ...[T, side([W, JETTY.b0], [JETTY.a, JETTY.b0]), side([JETTY.a, JETTY.b1], [W, JETTY.b1])].flatMap(({ F: X }, i): RoofPart[] => [scales(X, JETTY.y + 0.04, JETTY.y + 0.3, () => 0, () => X.length, 0.07), scales(X, JETTY.y + 0.32, 7.12, () => 0, () => X.length, 0.02, i ? [] : [[t(-1.96), t(1.24), 5.02, 7.7], [t(-5.92), t(-3.63), 5, 6.9]])]),
    ...nearOnly([[-6.8, 0.42], [2.14, 0.36], [-3.12, 0.34]].flatMap(([b, w]) => bracket(F, s(b!), w!, 3.36, JETTY.y - 0.06, 0.66))),
    ...gable(f, 7.1, 11.85, (y) => c - up(y), (y) => c + dn(y), TILE, 'none', TILE_LINE, 0.02), scales(f, 7.13, 11.7, (y) => c - up(y), (y) => c + dn(y), 0.02, [[t(-1.9), t(1.2), 7, 7.72], [c - 0.9, c + 0.86, 8.52, 9.4], [c - 0.75, c + 0.7, 9.4, 9.75]]), f.solid([[c - up(7.1), 7.05], [c + dn(7.1), 7.05], [c + dn(8), 7.95], [c, 11.88], [c - up(8), 7.95]], -0.6, -0.02, TILE),
    ...[-0.4, 0.4].flatMap((k): RoofPart[] => { const u = c - 0.02 + k, w = 0.8; return [{ ...f.solid(archOutline(u, 8.62, w, 9.32, 0.4), -0.05, 0.11, FRAME), glass: GLASS, bands: [{ from: f.at3(u, 0.11, 8.74), to: f.at3(u, 0.11, 9.54), width: 0.54 }] }, ...nearOnly([...ringStones(f, u, 0.54, 9.3, FRAME, { deep: 0.17, out: 0.21, k: 8 }), bar(f, u - 0.27, u + 0.27, 9.2, 9.27, 0.195, FRAME), bar(f, u - 0.03, u + 0.03, 9.2, 9.6, 0.195, FRAME)])]; }), bar(f, c - 0.9, c + 0.86, 8.52, 8.64, 0.22, FRAME),
    prism([...bay, [W, 1.14], [W, -1.86]], 5.12, 7.06, FRAME), prism([[JETTY.a, -1.96], [JETTY.a - 0.36, -1.1], [JETTY.a - 0.36, 0.4], [JETTY.a, 1.24]], 5.02, 5.17, FRAME), ...nearOnly([-0.95, 0.25].map((b) => bar(f, t(b) - 0.09, t(b) + 0.09, 4.92, 5.02, 0.26, CREAM))), ...hood(f, t(-2.05), t(1.33), 7.08, 7.72, 0.42), ...cooler(side([JETTY.a - 0.28, 0.36], [JETTY.a, 1.14]).F, 0.42, 6.62, 0.6, 0.42, 0.34),
    prism([...bow, [W, -4.35], [W, -5.2]], 5.1, 6.84, FRAME), prism([[JETTY.a - 0.08, -5.92], [JETTY.a - 0.08, -5.26], [JETTY.a - 0.26, -5.05], [JETTY.a - 0.3, -4.78], [JETTY.a - 0.26, -4.5], [JETTY.a - 0.08, -4.29], [JETTY.a - 0.08, -3.63], [W, -3.63], [W, -5.92]], 5, 5.12, FRAME), ...nearOnly([bar(f, t(-4.87), t(-4.69), 4.88, 5, 0.18, CREAM)]),
    ...pipe(W - 0.12, -7.22, [-8.75, -7.35]), ...pipe(W - 0.12, 5.36, [-8.75, 5.75]),
  ];
};
const pipe = (a: number, b: number, top: AB, y = 6.15): RoofPart[] => nearOnly([
  prism(rect(a - 0.055, b - 0.055, a + 0.055, b + 0.055), 0.25, y, CREAM), hull(CREAM, ...[[a, b, y], [top[0], top[1], 6.85]].flatMap(([p, q, v]): P3[] => [[p! - 0.06, q! - 0.055, v! - 0.06], [p! - 0.06, q! + 0.055, v! - 0.06], [p! + 0.05, q! - 0.055, v! + 0.06], [p! + 0.05, q! + 0.055, v! + 0.06]])),
  ...[1.7, 3.4, 5.1].map((v) => prism(rect(a - 0.07, b - 0.1, a + 0.12, b + 0.1), v, v + 0.05, CREAM)),
]);

const porch = (): RoofPart[] => {
  const { b, r, floor, spring, clear, b0, b1, a1, steps } = PORCH, { F, s } = G, c = s(b), back = side([a1, b0], [a1, b1]), rise = floor / steps.n, deep = 0.5, top = clear + 0.06, k = 10;
  const p = (i: number): Pt => [c - r * Math.cos((Math.PI * i) / k), spring + r * Math.sin((Math.PI * i) / k)], s0 = s(b0) - 0.16, s1 = s(b1) + 0.16, d = back.s(-4.4), D = back.F;
  const brick = (l: number, q: number, y0: number, y1: number): RoofPart => ({ type: 'wallCourse', path: [F.at(l, 0.012), F.at(q, 0.012)], y: y0, height: y1 - y0, depth: deep, colour: BRICK, surface: 'brick', mortar: MORTAR, closed: false });
  const face = (l: number, q: number): RoofPart[] => { const n = 6; return range(n).map((i): RoofPart => { const y0 = spring + (i * (top - spring)) / n, y1 = y0 + (top - spring) / n, u = Math.max(0, Math.min(1, (y0 - spring) / (r + 0.42))), w = (r + 0.42) * Math.sqrt(1 - u * u); return brick(l < c ? l : Math.min(q, c + w - 0.05), l < c ? Math.max(l + 0.05, c - w + 0.05) : q, y0, y1); }); };
  const cheek = (u: number): RoofPart[] => { const l = u - 0.31, q = u + 0.31, f = (x0: number, x1: number, y0: number, y1: number, colour = STONE, e = 0): RoofPart => slab(W - x1, N + l - e, W - x0, N + q + e, y0, y1, colour); return [f(-0.02, 0.62, 0, 0.72, ROUGH), f(0.6, 1.2, 0, 0.3, ROUGH), ...nearOnly([f(0, 0.5, 0.7, 0.9, STONE, 0.02), hull(STONE, ...[l, q].flatMap((v): P3[] => [[W - 0.48, N + v, 0.7], [W - 0.48, N + v, 0.9], [W - 0.78, N + v, 0.64], [W - 0.92, N + v, 0.44], [W - 0.6, N + v, 0.4]])), hull(STONE, ...[l - 0.02, q + 0.02].flatMap((v): P3[] => [[W - 0.6, N + v, 0.28], [W - 0.7, N + v, 0.54], [W - 0.98, N + v, 0.56], [W - 1.2, N + v, 0.46], [W - 1.25, N + v, 0.28]]))])]; };
  return [
    brick(s0, c - r, 1.5, spring), brick(c + r, s1, 1.5, spring), ...face(s0, c), ...face(c, s1), ...range(k).map((i) => { const u = p(i), v = p(i + 1); return F.solid([u, v, [v[0], Math.min(top, v[1] + 0.3)], [u[0], Math.min(top, u[1] + 0.3)]], -deep, -0.02, STONE); }),
    ...nearOnly([...ringStones(F, c, 2 * r, spring, STONE, { deep: 0.42, out: 0.08, k: 13, t0: -deep }), ...ringStones(F, c, 2 * r + 0.62, spring, CARVED, { deep: 0.13, out: 0.13, k: 13 }), ...ringStones(F, c, 2 * r + 0.08, spring, CARVED, { deep: 0.09, out: 0.11, k: 26 })]),
    F.solid([[c - 0.13, spring + r - 0.06], [c + 0.13, spring + r - 0.06], [c + 0.21, spring + r + 0.56], [c - 0.21, spring + r + 0.56]], -deep, 0.2, CARVED), ...nearOnly([-1, 1].flatMap((g) => [0.36, 0.05].map((q) => { const w = Math.PI * q, a = [Math.cos(w), Math.sin(w)] as const, m = r + 0.21; return F.solid(disc(c + g * m * a[0]!, spring + m * a[1]!, 0.24, 7), 0.02, 0.15, CARVED); }))),
    ...[-1, 1].flatMap((g): RoofPart[] => { const u = c + g * (r + 0.2), out = c + g * (r + 0.44), q = (x0: number, x1: number): [number, number] => [Math.min(x0, x1), Math.max(x0, x1)]; const [i0, i1] = q(c + g * (r - 0.05), c + g * (r + 0.55)), [j0, j1] = q(c + g * r, out); return [
      bar(F, j0, j1, 1.5, spring - 0.3, 0.05, STONE, -deep), bar(F, i0, i1, spring - 0.32, spring - 0.04, 0.13, CARVED, -deep), bar(F, i0 - 0.03, i1 + 0.03, spring - 0.06, spring + 0.02, 0.18, STONE, -deep), bar(F, j0 - 0.02, j1 + 0.02, 1.4, 1.72, 0.12, STONE, -deep), F.solid(disc(c + g * (r + 0.1), spring - 0.18, 0.13, 8), 0.1, 0.19, STONE), ...nearOnly([F.solid(disc(c + g * (r + 0.1), spring - 0.18, 0.06, 6), 0.15, 0.215, CARVED), bar(F, u + g * 0.42 - 0.17, u + g * 0.42 + 0.17, 1.95, 2.22, 0.06, STONE), bar(F, u + g * 0.42 - 0.13, u + g * 0.42 + 0.13, 1.99, 2.18, 0.07, CARVED)]),
    ]; }),
    ...([[s0, c - r + 0.03], [c + r - 0.03, s1]] as const).map(([l, q]): RoofPart => ({ type: 'wallCourse', path: [F.at(l, 0.1), F.at(q, 0.1)], y: 0, height: 1.42, depth: deep + 0.1, colour: ROUGH, surface: 'rough-stone', mortar: ROUGH_JOINT })),
    { type: 'block', outline: rect(W - 0.2, b0 + 0.02, a1 + 0.02, b1 - 0.02).map(([x, z]) => ab(x, z)), y: 0, height: floor, colour: STEP }, prism(rect(W + 0.02, b0, a1, b1), clear - 0.03, clear + 0.03, '#5a3a26'),
    bar(D, 0.02, D.length - 0.02, floor, clear, 0.04, TIMBER), bar(D, d - 0.62, d + 0.62, floor, 3.2, 0.1, WOOD),
    ...nearOnly([bar(D, 0.04, D.length - 0.04, 3.22, 3.7, 0.08, '#6e4627'), bar(D, d - 0.49, d + 0.49, floor + 0.1, 3, 0.14, '#2c1c18'), slab(a1 - 0.35, N + s(b) + 0.35 - 1.1, a1, b1 - 0.05, floor, floor + 0.1, STONE), bar(D, d - 0.34, d + 0.34, 1.42, 2.8, 0.155, GLASS), bar(D, d - 0.4, d + 0.4, floor + 0.18, floor + 0.5, 0.155, '#8f8d86'), bar(D, d - 0.42, d + 0.4, 1.78, 1.84, 0.2, '#b3b1aa'), bar(D, d - 0.13, d + 0.13, 2.25, 2.5, 0.16, '#d8d6cf'), bar(D, 0.18, 0.62, 2, 2.95, 0.07, GLASS), bar(D, 0.1, d - 0.68, 1.86, 1.95, 0.1, WOOD), ...range(3).map((i) => bar(D, 0.12 + i * 0.35, 0.4 + i * 0.35, floor + 0.2, 1.78, 0.06, WOOD))]),
    slab(-9.3, steps.b0 - 0.1, W - 0.1 - (steps.n - 1) * steps.tread, steps.b1 + 0.3, 0, 0.05, SLAB),
    ...range(steps.n - 1).map((i) => slab(W - 0.2 - (i + 1) * steps.tread, steps.b0, W - 0.18 - i * steps.tread, steps.b1, 0, floor - (i + 1) * rise, STEP)), ...[steps.b0 - 0.31, steps.b1 + 0.31].flatMap((v) => cheek(v - N)),
  ];
};

const northSide = (): RoofPart[] => {
  const { F, s } = side([E.low, N], [W, N]), c = s(-2.55), w = 2.12, spring = 5.15, y = 2.35, bars = [-0.53, 0, 0.53], mid = side([BACK.a1, BACK.b0], [E.low, BACK.b0]);
  SASHES.add(F, s(1.5), s(0.85), 4.1, 5.4, { rail: 0.5 }); SASHES.add(F, s(-6.25), s(-7.15), 5.4, 6.3); DARKS.add(F, s(-6.4), s(-7.1), 2.7, 3.5, { lights: 2, rail: 0.5 });
  for (const a of [6.6, 9.2]) { SASHES.add(mid.F, mid.s(a) - 0.42, mid.s(a) + 0.42, 1.6, 3.3, { rail: 0.5 }); SASHES.add(mid.F, mid.s(a) - 0.42, mid.s(a) + 0.42, 4.3, 5.8, { rail: 0.5 }); }
  const round = (a: number, v: number, wide: number, h: number): RoofPart[] => { const u = s(a), sp = v + h - wide / 2; return [{ ...F.solid(archOutline(u, v, wide, sp), -0.05, 0.07, FRAME), glass: GLASS, bands: [{ from: F.at3(u, 0.07, v + 0.08), to: F.at3(u, 0.07, v + h - 0.06), width: wide - 0.16 }] }, ...ringStones(F, u, wide, sp, DARKSTONE, { deep: 0.13, out: 0.12, k: 7 }), ...nearOnly([bar(F, u - 0.02, u + 0.02, v, v + h - 0.05, 0.14, FRAME), bar(F, u - wide / 2, u + wide / 2, v + h * 0.45, v + h * 0.45 + 0.06, 0.14, FRAME)])]; };
  return [
    { ...F.solid(archOutline(c, y, w, spring, w / 2 + 0.05, 10), -0.05, 0.07, FRAME), glass: GLASS, bands: [{ from: F.at3(c, 0.07, y + 0.08), to: F.at3(c, 0.07, spring + 1.02), width: w - 0.18 }] },
    ...ringStones(F, c, w, spring, DARKSTONE, { deep: 0.24, out: 0.15, k: 11, rise: w / 2 + 0.05 }), ...[-1, 1].map((k) => bar(F, c + k * (w / 2 + 0.16) - 0.2, c + k * (w / 2 + 0.16) + 0.2, spring - 0.14, spring + 0.02, 0.17, DARKSTONE)), bar(F, c - 0.09, c + 0.09, spring + 1.05, spring + 1.42, 0.2, DARKSTONE), bar(F, c - w / 2 - 0.12, c + w / 2 + 0.12, y - 0.16, y, 0.12, DARKSTONE),
    ...nearOnly([...bars.map((k) => bar(F, c + k - 0.035, c + k + 0.035, k === 0 ? 3.62 : y, spring + Math.sqrt(1.06 * 1.06 - k * k) - 0.06, 0.16, FRAME)), ...[3.62, 4.12, 4.63, spring, 5.66].map((v) => { const h = v > spring ? Math.sqrt(1.06 * 1.06 - (v - spring) ** 2) - 0.05 : w / 2 - 0.04; return bar(F, c - h, c + h, v - 0.03, v + 0.03, 0.155, FRAME); }), ...range(4).map((i) => { const u = -0.5 + i * 0.25, v = (q: number): number => 3.62 - q * q * 0.8; return F.solid([[c + u, v(u)], [c + u + 0.25, v(u + 0.25)], [c + u + 0.25, v(u + 0.25) - 0.07], [c + u, v(u) - 0.07]], 0.05, 0.165, FRAME); })]),
    ...[-3.58, -2.68, -1.78].flatMap((a) => round(a, 8.42, 0.6, 1.26)), bar(F, s(-1.3), s(-4.05), 8.26, 8.42, 0.14, DARKSTONE), ...nearOnly([-3.58, -2.68, -1.78].map((a) => bar(F, s(a) - 0.06, s(a) + 0.06, 9.64, 9.92, 0.15, DARKSTONE))), ...round(0.2, 7.12, 0.44, 1.25), bar(F, s(0.5), s(-0.1), 6.98, 7.12, 0.1, DARKSTONE),
    ...cooler(F, s(-6.95), 5.44, 0.46, 0.36, 0.36), ...sill(F, s(-6.25), s(-7.15), 5.4, DARKSTONE), ...sill(F, s(1.5), s(0.85), 4.1, DARKSTONE), ...sill(F, s(-6.4), s(-7.1), 2.7, DARKSTONE),
    bar(F, s(3.5), s(2.45), 0.15, 2.95, 0.16, WOOD), bar(F, s(3.38), s(2.57), 0.17, 2.3, 0.19, '#4b332a'), ...nearOnly([bar(F, s(3.36), s(2.59), 2.38, 2.86, 0.18, GLASS), bar(F, s(3.2), s(2.75), 1.25, 2.12, 0.205, GLASS), F.solid(disc(s(3.24), 1.12, 0.05, 6), 0.18, 0.26, '#8f8d86'), bar(F, s(3.05), s(2.9), 3.06, 3.28, 0.22, '#2f2c2a')]), slab(2.35, N - 0.95, 3.6, N, 0, 0.15, '#8d8a84'),
    bar(F, 0, 0.42, 1.5, 4.36, 0.07, BROWN), bar(F, -0.05, 0.5, 4.2, 4.42, 0.14, CREAM), rough([[BACK.a1, BACK.b1], [BACK.a1, BACK.b0], [E.low, BACK.b0]], 0, 1.1, 0.07),
    { type: 'wallCourse', path: [F.at(0.02, 0.01), F.at(F.length, 0.01)], y: 1.5, height: 2.9, depth: 0.09, colour: BROWN, surface: 'brick', mortar: BROWN_JOINT, closed: false },
  ];
};

const dormers = (): RoofPart[] => {
  const a = -6.35, X = side([a, -7], [a, 6]), { F, s } = X, back = (y: number): number => MAIN.a - (MAIN.y - y) / MAIN.w + 0.05;
  SASHES.add(F, s(-5.88), s(-3.92), 8.82, 9.56, { lights: 3 });
  const line: AB[] = [[-7.0, 9.02], [-6.25, 9.5], [-5.55, 9.82], [-4.35, 9.84], [-3.55, 9.62], [-2.82, 9.3]], small = side([-6.55, 5.35], [-6.55, 6.28]), tri = (g: number, y: number): P3[] => [[-6.72, 5.82 + g, y], [back(y), 5.82 + g, y]], S2 = side([2.2, 4.95], [4.9, 4.95]);
  SASHES.add(S2.F, S2.s(2.45), S2.s(4.65), 8.42, 9.12, { lights: 3 });
  const eye: AB[] = [[2.5, 9.02], [3.1, 9.34], [3.9, 9.48], [4.7, 9.34], [5.25, 9.02]], ea = -5.85;
  SASHES.add(side([ea, 2.5], [ea, 5.3]).F, 0.62, 2.12, 8.96, 9.24, { lights: 3 });
  return [
    prism([[a, -6.05], [a, -3.75], [back(9.5), -3.75], [back(9.5), -6.05]], 8.3, 9.55, TIMBER), bar(F, s(-6), s(-3.8), 8.66, 8.82, 0.1, FRAME), ...[-6.05, -3.92].map((b) => bar(F, s(b), s(b + 0.17), 8.8, 9.6, 0.05, FRAME)),
    ...line.slice(1).flatMap((q, i): RoofPart[] => { const p = line[i]!, e = a - 0.36; return [hull(SHINGLE, [e, p[0], p[1]], [e, q[0], q[1]], [e, p[0], p[1] - 0.12], [e, q[0], q[1] - 0.12], [back(p[1] + 0.05), p[0], p[1] + 0.05], [back(q[1] + 0.05), q[0], q[1] + 0.05]), hull(FRAME, ...[e - 0.03, e + 0.1].flatMap((v): P3[] => [[v, p[0], p[1] - 0.02], [v, q[0], q[1] - 0.02], [v, p[0], p[1] - 0.17], [v, q[0], q[1] - 0.17]]))]; }), F.solid([[s(-6.05), 9.5], [s(-3.75), 9.5], [s(-3.75), 9.6], [s(-4.35), 9.78], [s(-5.55), 9.78], [s(-6.05), 9.55]], -0.2, 0.02, TIMBER),
    ...eye.slice(1).map((q, i) => { const p = eye[i]!; return hull(SHINGLE, [ea - 0.22, p[0], p[1]], [ea - 0.22, q[0], q[1]], [ea - 0.22, p[0], p[1] - 0.12], [ea - 0.22, q[0], q[1] - 0.12], [back(p[1] + 0.06), p[0], p[1] + 0.06], [back(q[1] + 0.06), q[0], q[1] + 0.06]); }), prism([[ea, 2.95], [ea, 4.8], [back(9.3), 4.8], [back(9.3), 2.95]], 8.6, 9.25, TIMBER),
    hull(TILE, ...[-0.42, 0.42].flatMap((g): P3[] => [[-6.55, 5.82 + g, 7.9], [-6.55, 5.82 + g, 8.44], [back(8.44), 5.82 + g, 8.44]]), [-6.55, 5.82, 8.9], [back(8.9), 5.82, 8.9]), ...[-1, 1].map((k) => hull(SHINGLE, ...tri(0, 9.02), ...tri(k * 0.56, 8.36), ...tri(0, 8.92), ...tri(k * 0.56, 8.26))), ...rake(small.F, [[-0.1, 8.36], [0.465, 9.02], [1.03, 8.36]], 0.13, 0.12, 0.2), bar(small.F, 0, 0.93, 7.86, 8, 0.1, CREAM),
    prism([[2.2, 4.95], [4.9, 4.95], [4.9, 3.2], [2.2, 3.2]], 8, 9.2, TILE), ...slopes([[[2.05, 3.05, 9.72], [5.05, 3.05, 9.72], [5.05, 5.2, 9.2], [2.05, 5.2, 9.2]]], '#615141', SHINGLE_LINE, { t: 0.12 }), bar(S2.F, -0.1, S2.F.length + 0.1, 9.08, 9.2, 0.16, FRAME), bar(S2.F, 0.15, S2.F.length - 0.15, 8.3, 8.42, 0.08, FRAME),
  ];
};
const chimneys = (): RoofPart[] => {
  const stack = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, cap = CAP): RoofPart[] => [prism(rect(a0 + 0.03, b0 + 0.03, a1 - 0.03, b1 - 0.03), y0, y1 - 0.1, BROWN), block4(a0, b0, a1, b1, y0, y1 - 0.3, BRICK, 'brick', MORTAR), block4(a0 - 0.05, b0 - 0.05, a1 + 0.05, b1 + 0.05, y1 - 0.42, y1 - 0.2, BRICK, 'brick', MORTAR), slab(a0 - 0.1, b0 - 0.1, a1 + 0.1, b1 + 0.1, y1 - 0.2, y1, cap)];
  const pot = (a: number, b: number, y0: number, y1: number, r: number, colour: string): RoofPart => prism(ring([a, b], r, range(8).map((i) => i * 45)), y0, y1, colour);
  return [
    ...stack(-3.79, -3.81, -2.95, -2.87, 10, 12.55), slab(-3.62, -3.62, -3.12, -3.06, 12.5, 12.78, CAP), pot(-3.37, -3.34, 12.7, 13.2, 0.13, CAP),
    ...stack(-2.47, 4.2, -1.8, 6, 10.4, 12.45), ...range(4).map((i) => pot(-2.13, 4.5 + i * 0.4, 12.4, 12.62, 0.13, CAP)),
    ...stack(0.35, 4.95, 1.35, 5.95, 7.6, 10, '#a29b92'), ...stack(0.75, -7.12, 1.95, -6.15, 7, 9.75, '#a29b92'),
  ];
};

const southSide = (): RoofPart[] => {
  const X = side([W, S], [WING.a0, S]), wingW = side([WING.a0, S], [WING.a0, WING.b]), wall = roundWall(), out = roundWall(0.55), tail: AB = [WING.a0 + 0.15, 7.95], apex: P3 = [ROUND.c[0], ROUND.c[1], 4.86], ey = 3.74, gable2 = side([W, S + 0.05], [E.low, S + 0.05]);
  SASHES.add(X.F, X.s(-5.24), X.s(-4.07), 5, 6.72, { rail: 0.52 }); SASHES.add(wingW.F, 0.3, 1.32, 5.1, 6.76, { rail: 0.5 }); SASHES.add(forward(gable2.F, 0.06), gable2.s(-3.92), gable2.s(-1.38), 8.36, 9.36, { lights: 2 });
  const panes: RoofPart[] = [], last = side(wall[9]!, ROUND.end), LONG: [Face, number, number][] = [];
  range(4).forEach((i) => { const p = ring(ROUND.c, ROUND.r, [ROUND.corners[1 + 2 * i]! - 4, ROUND.corners[3 + 2 * i]! + 4]), F = forward(side(p[0]!, p[1]!).F, 0.1); LONG.push([F, 0, F.length]); });
  LONG.push([forward(last.F, 0.02), 0.25, last.F.length - 0.2]);
  for (const [F, a0, a1] of LONG) {
    PANES.add(F, a0, a1, 1.62, 3.42, { lights: 2 });
    const n = a1 - a0 > 1.8 ? 8 : 6; panes.push(...nearOnly([...range(n - 1).filter((i) => i !== n / 2 - 1).map((i) => { const u = a0 + ((i + 1) * (a1 - a0)) / n; return bar(F, u - 0.012, u + 0.012, 1.66, 3.38, 0.05, FRAME, 0); }), ...range(4).map((i) => bar(F, a0 + 0.04, a1 - 0.04, 1.98 + i * 0.36 - 0.012, 1.98 + i * 0.36 + 0.012, 0.05, FRAME, 0))]));
    panes.push(...nearOnly([F.solid(box(a0 - 0.02, a1 + 0.02, 1.56, 3.44), -0.3, 0.01, FRAME), bar(F, a0 - 0.06, a1 + 0.06, 1.5, 1.62, 0.12, CREAM)]));
  }
  const mouth: AB[] = [[-7.95, S - 0.02], ...out.slice(1), tail], q = wingW.F;
  return [
    ...panes, rough([...wall, ROUND.end], 0, ROUND.base, 0.1), course([...wall, ROUND.end], ROUND.base - 0.06, ROUND.base + 0.06, 0.12, STONE), course([...wall, ROUND.end], 3.42, ROUND.eave, 0.05, TIMBER),
    ...[1, 3, 5, 7, 9].flatMap((i) => { const [x, z] = wall[i]!; return [prism(ring([x, z], 0.15, range(8).map((k) => k * 45)), 1.5, 3.5, STONE), ...nearOnly([prism(rect(x - 0.18, z - 0.18, x + 0.18, z + 0.18), 3.26, 3.46, CARVED), prism(rect(x - 0.18, z - 0.18, x + 0.18, z + 0.18), 1.5, 1.66, CARVED)])]; }),
    ...mouth.slice(1).flatMap((p, i): RoofPart[] => { const o = mouth[i]!, long = i === mouth.length - 2, mid: P3 = [WING.a0, 6.3, 4.7]; const quads: Quad[] = long ? [[[...o, ey], [...p, ey], mid], [[...o, ey], mid, apex]] : [[[...o, ey], [...p, ey], apex]]; return quads.flatMap((t) => [hull(ROUND_TILE, ...t, ...t.map(([a, b, y]): P3 => [a, b, y - 0.16]))]).concat([slates(quads, 0.19, ROUND_LINE, { width: 0.026, out: 0.022 }) as never]); }),
    hull(ROUND_TILE, apex, [WING.a0, 6.3, 4.7], [-7.95, S, ey], [WING.a0, S, 4.75], [-6.25, S, 4.8], [WING.a0, S, 3.7]), prism([...mouth, [WING.a0, S]], 3.56, 3.68, SOFFIT), course(mouth, 3.58, 3.78, 0.05, CREAM, undefined, undefined, { depth: 0.16 }), ...nearOnly([[0.2, 4.8, 4.92], [0.1, 4.92, 5.02], [0.13, 5.02, 5.14], [0.05, 5.14, 5.26]].map(([r, y0, y1]) => prism(ring(ROUND.c, r!, range(8).map((i) => i * 45)), y0!, y1!, ROUND_TILE))),
    ...sill(X.F, X.s(-5.24), X.s(-4.07), 5), ...sill(q, 0.3, 1.32, 5.1), rough([[W, S], [-7.2, S]], 0, 1.42, 0.1),
  ];
};
const eastSide = (): RoofPart[] => {
  const { a0, a1, b, base, eave: ey } = GLAZED, line: AB[] = [[a0, WING.b], [a0, b], [a1, b], [a1, WING.b]], o = 0.42, edge: AB[] = [[a0 - o, WING.b], [a0 - o, b + o], [a1 + o, b + o], [a1 + o, WING.b]], top: P3 = [(a0 + a1) / 2, WING.b, 4.32], mid = top[0];
  const sides = [side(line[0]!, line[1]!), side(line[1]!, line[2]!)], { floor: fy, a1: la, b: lb } = LOGGIA, posts: AB[] = [[WING.a1 + 0.12, lb - 0.1], [4.75, lb - 0.1], [la - 0.12, lb - 0.1], [la - 0.12, S - 0.45]];
  const yard = side([E.south, S], [E.south, BACK.b1]), rear = side([E.south, BACK.b1], [BACK.a1, BACK.b1]), low = side([WING.a1, lb], [la, lb]), lowE = side([la, lb], [la, S - 0.6]), back = side([WING.a1, S], [E.south, S]), end = side([a1, b], [a1, WING.b]);
  for (const [y0, y1] of [[1.6, 3.4], [4.5, 6.1]] as const) { SASHES.add(yard.F, yard.s(3.1), yard.s(2.1), y0, y1, { rail: 0.5 }); for (const a of [7.5, 9.7]) if (y0 > 4 || a > 8) SASHES.add(rear.F, rear.s(a) - 0.45, rear.s(a) + 0.45, y0, y1 - 0.1, { rail: 0.5 }); }
  for (const a of [4.1, 5.7]) SASHES.add(low.F, low.s(a) - 0.4, low.s(a) + 0.4, 1.5, 3.3, { rail: 0.5 });
  const gn = side([E.north, STEP_AT], [E.north, REAR_N]), gs = side([E.south, S], [E.south, STEP_AT]); SASHES.add(forward(gn.F, 0.05), gn.s(-2.35), gn.s(-4.25), 8.75, 10, { lights: 3 }); SASHES.add(forward(gs.F, 0.05), gs.s(2.1), gs.s(0.1), 8.75, 10, { lights: 3 });
  const lit = (F: Face, n: number): RoofPart[] => { const L = F.length, w = L / n; return range(n).flatMap((i): RoofPart[] => { DARKS.add(forward(F, 0.02), i * w + 0.09, (i + 1) * w - 0.09, base + 0.12, ey - 0.28); return [bar(F, i * w - 0.09, i * w + 0.09, base, ey - 0.1, 0.09, '#5b4036')]; }).concat([bar(F, L - 0.09, L + 0.09, base, ey - 0.1, 0.09, '#5b4036')]); };
  return [
    ...sides.flatMap(({ F }, i) => lit(F, i === 0 ? 1 : 5)), rough(line, 0, base, 0.06), course(line, base, base + 0.12, 0.12, STONE), course(line, ey - 0.3, ey - 0.02, 0.05, TIMBER),
    ...slopes([[[...edge[1]!, ey + 0.06], [...edge[2]!, ey + 0.06], top], [[...edge[0]!, ey + 0.06], [...edge[1]!, ey + 0.06], top], [[...edge[2]!, ey + 0.06], [...edge[3]!, ey + 0.06], top]], COPPER, COPPER_LINE, { t: 0.1, ribs: true, pitch: 0.45 }), prism(edge, ey - 0.08, ey + 0.02, SOFFIT), course(edge, ey - 0.07, ey + 0.08, 0.04, CREAM, undefined, undefined, { depth: 0.14 }), ...nearOnly([hull(COPPER_LINE, [...edge[1]!, ey + 0.08], [...edge[1]!, ey + 0.16], [mid - 0.06, WING.b, 4.4], [mid + 0.06, WING.b, 4.36]), hull(COPPER_LINE, [...edge[2]!, ey + 0.08], [...edge[2]!, ey + 0.16], [mid - 0.06, WING.b, 4.4], [mid + 0.06, WING.b, 4.36])]),
    bar(end.F, 0.12, end.F.length - 0.1, 0.15, 2.5, 0.15, TIMBER), bar(end.F, 0.2, end.F.length - 0.18, 0.17, 2.3, 0.18, WOOD), ...nearOnly([bar(end.F, 0.32, end.F.length - 0.3, 1.1, 2.15, 0.195, GLASS)]), slab(a1, WING.b + 0.1, a1 + 0.95, b, 0, 0.12, '#8d8a84'),
    ...nearOnly([prism(rect(WING.a1 - 0.2, WING.b + 0.02, WING.a1 - 0.08, WING.b + 0.14), 3.6, 5.9, CREAM), hull(CREAM, ...([[WING.a1 - 0.14, WING.b + 0.08, 5.9], [WING.a1 + 0.5, 8.5, 6.8]] as const).flatMap(([x, z, y]): P3[] => [[x - 0.05, z - 0.05, y], [x + 0.05, z + 0.05, y], [x - 0.05, z - 0.05, y + 0.12], [x + 0.05, z + 0.05, y + 0.12]]))]),
    prism([[WING.a1 - 0.05, S], [WING.a1 - 0.05, lb + 0.06], [la + 0.06, lb + 0.06], [la + 0.06, S - 0.62], [E.south - 0.1, S - 0.62], [E.south - 0.1, S]], fy - 0.14, fy + 0.02, TIMBER), ...posts.map(([x, z]) => prism(rect(x - 0.1, z - 0.1, x + 0.1, z + 0.1), fy, 6.05, WOOD)), ...[low, lowE].flatMap(({ F }) => [bar(F, 0, F.length, fy, 5.36, -0.02, '#54372e', -0.1), bar(F, -0.02, F.length + 0.02, 5.34, 5.44, 0.04, WOOD, -0.16), bar(F, 0, F.length, 5.78, 6.06, 0, WOOD, -0.16), ...nearOnly(range(Math.round(F.length / 0.55)).map((i) => bar(F, i * 0.55, i * 0.55 + 0.05, fy, 5.36, 0.01, WOOD)))]),
    { ...low.F.solid(box(low.s(4.9), low.s(6.5), 5.44, 5.78), -0.1, -0.06, '#8f9694') }, bar(back.F, back.s(3.3), back.s(4.2), fy, 6.05, 0.06, WOOD), ...nearOnly([bar(back.F, back.s(3.42), back.s(4.08), 5, 5.95, 0.08, GLASS), bar(back.F, back.s(4.7), back.s(5.7), 4.95, 5.95, 0.05, GLASS)]),
    rough([[WING.a1, lb], [la, lb], [la, S - 0.6], [E.south, S - 0.6], [E.south, BACK.b1], [BACK.a1, BACK.b1]], 0, 1.1, 0.07), ...sill(yard.F, yard.s(3.1), yard.s(2.1), 1.6), ...sill(yard.F, yard.s(3.1), yard.s(2.1), 4.5),
    bar(rear.F, rear.s(6.95), rear.s(8.05), 0.15, 2.75, 0.07, TIMBER), bar(rear.F, rear.s(7.06), rear.s(7.94), 0.17, 2.3, 0.1, WOOD), ...nearOnly([bar(rear.F, rear.s(7.2), rear.s(7.8), 1.2, 2.1, 0.12, GLASS)]), slab(6.85, BACK.b1, 8.15, BACK.b1 + 0.9, 0, 0.15, '#8d8a84'),
  ];
};

const board = (): RoofPart[] => {
  const { F } = side([SIGN_AT.a, SIGN_AT.b0], [SIGN_AT.a, SIGN_AT.b1]), L = F.length;
  return [bar(F, 0.02, L - 0.02, 0.42, 2.06, 0.03, SIGN, -0.03), ...[0, L].map((s) => bar(F, s - 0.06, s + 0.06, 0, 1.9, 0.06, POST, -0.06)), ...nearOnly([bar(F, 0, L, 1.7, 1.75, 0.045, POST), bar(F, 0, L, 0.62, 0.66, 0.045, POST), F.solid(disc(0.28, 1.88, 0.07, 6), 0.02, 0.04, NAVY), bar(F, 0.42, 0.86, 1.83, 1.92, 0.036, NAVY), ...([[1.4, 0.24, 0.58], [1.3, 0.32, 0.42], [1.12, 0.16, 0.74], [1.02, 0.4, 0.26], [0.83, 0.42, 0.18], [0.52, 0.2, 0.66]] as const).map(([y, s, w]) => bar(F, s, s + w, y, y + 0.045, 0.036, NAVY))])];
};

const ironFence = (): RoofPart[] => {
  const { a, half, runs, posts } = FENCE, foot = 0.18, rail = 0.62, stops = [runs[0][0], ...posts];
  const kerb = ([b0, b1]: readonly [number, number]): RoofPart[] => [course([[a + half, b0], [a - half, b0], [a - half, b1], [a + half, b1]], 0, foot, 0.08, ROUGH, 'rough-stone', ROUGH_JOINT), course([[a + half, b1], [a + half, b0]], 0, foot, 0.08, ROUGH, 'rough-stone', ROUGH_JOINT), prism(rect(a - half - 0.02, b0 - 0.02, a + half + 0.02, b1 + 0.02), 0.02, foot - 0.005, ROUGH)];
  const run = (b0: number, b1: number): RoofPart[] => {
    const heads = (y0: number, y1: number, width: number): RoofPart => ({ type: 'scoreLines', faces: ([[b0, b1], [b1, b0]] as const).map(([p, q]) => { const { F } = side([a, p], [a, q]); return [F.at3(0, 0, y0), F.at3(F.length, 0, y0), F.at3(F.length, 0, y1), F.at3(0, 0, y1)]; }), dir: 'ribs', pitch: 0.12, width, out: 0.004, colour: IRON });
    return [...fence([[a, b0, foot], [a, b1, foot]], rail - foot, IRON, { pitch: 0.12, foot: 0.08, thick: 0.02, posts: false }), heads(rail, rail + 0.05, 0.02), heads(rail + 0.05, rail + 0.1, 0.055), heads(rail + 0.1, rail + 0.14, 0.022)];
  };
  return [
    ...runs.flatMap(kerb), ...stops.slice(1).flatMap((b, i) => (posts[i] === posts[1] ? [] : run(stops[i]!, b))), prism(rect(a - 0.04, stops[0]! - 0.04, a + 0.04, stops[0]! + 0.04), 0, 0.85, IRON),
    ...posts.flatMap((b) => [prism(rect(a - 0.17, b - 0.17, a + 0.17, b + 0.17), 0, 0.88, STONE), ...nearOnly([hull(CARVED, ...([[0.19, 0.86], [0.18, 0.93], [0.1, 1]] as const).flatMap(([d, y]): P3[] => [[a - d, b - d, y], [a + d, b - d, y], [a + d, b + d, y], [a - d, b + d, y]]))])]),
  ];
};

const parts: RoofPart[] = [...roofs(), ...gables(), ...front(), ...porch(), ...northSide(), ...dormers(), ...chimneys(), ...southSide(), ...eastSide(), ...board()];
export default {
  osm: 'w22236557',
  name: '123 St. George Street (Transitional Year Programme)',
  style: 'blank', wall: BRICK, roof: SHINGLE, trim: STONE, glass: GLASS, surface: 'brick', mortar: MORTAR,
  roofParts: [...finely(parts, 0.42), ...ironFence(), ...SASHES.parts(), ...LIGHTS.parts(), ...BOWED.parts(), ...PANES.parts(), ...DARKS.parts()],
} satisfies BuildingProfile;
