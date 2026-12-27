import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import * as house from './kit/centre-for-industrial-relations-plan.ts';
import { ab, BAY, BEDS, E, EAVES, FE, FENCE, IRON, LAWNS, LOW, LOW_TOP, M, MID, N, NE, P, PAV, PORCH, REAR, S, side, SIGN, STACKS, TERRACE, WING, type AB } from './kit/centre-for-industrial-relations-plan.ts';
import { lettering } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import { bar, disc, finely, forward, joinery, outer, piecesOn, range, type P3, type Pt } from './kit/newman-centre-pieces.ts';
import { archOutline, ringStones, roundWindow, type Face } from './kit/stonework.ts';


const { at3, hull, prism, slab, course, block4, slates, pitched, fence } = piecesOn(house);
const BRICK = '#622d1a', MORTAR = '#4f2919', TERRA = '#562716', RUB = '#562a1b';
const STONE = '#56422d', ROUGH = '#523927', JOINT = '#35271c', BELT = '#3f3324', DRESSED = '#5f4933';
const TILE = '#713e29', TILE_LINE = '#301a13', WOOD = '#53372b', WOOD2 = '#3f2b25', ORIEL = '#674633', SOFFIT = '#49322b';
const SLATE = '#585b5a', SLATE_LINE = '#404443', LEAD = '#4a4e50', TIN = '#83898a', FLAT = '#7f8278';
const SASH = '#4a352b', GLASS = '#343b40', STEP = '#a09a8e', IRONWORK = '#242527', CAP = '#59554a', WHITE = '#b3b4ad';

const lift = (path: readonly AB[], y: number): P3[] => path.map(([a, b]) => [a, b, y]);
const K = 1.145, RIDGE = 14, EAVE = 8.41, RA = -6.21, RB = -5.1, RP = 8.65;
const sq = (a: number, b: number, h: number, k = h): AB[] => [[a - h, b - k], [a + h, b - k], [a + h, b + k], [a - h, b + k]];
const round = (a: number, b: number, r: number, n = 10): AB[] => range(n).map((i) => [a + r * Math.cos((2 * Math.PI * i) / n), b + r * Math.sin((2 * Math.PI * i) / n)]);

const LEFT: readonly AB[] = [[M, N], [M, PORCH.n]], NORTH: readonly AB[] = [[NE.e, N], [M, N], [M, PORCH.n]];
const FRONT: readonly AB[] = [[M, PORCH.s], [M, 3.13], [-9.6, 4.15], [WING.w, 4.15], [WING.w, WING.step], [WING.w2, WING.step], [WING.w2, WING.s]];
const W0 = STACKS.wing.r, SOUTH: readonly AB[] = [[WING.w2, WING.s], [W0[0], WING.s], [W0[0], W0[3]], [W0[2], W0[3]], [W0[2], WING.s], [WING.e, WING.s]];
const BACK: readonly AB[] = [...LOW, [PAV.a0, PAV.s], ...REAR, [E, PAV.s], [E, NE.s], [NE.e, NE.s], [NE.e, N]];
const PORCH_ALL: readonly AB[] = [[M, PORCH.n], [P, PORCH.n], [P, PORCH.s], [M, PORCH.s]];
const PORCH_L: readonly AB[] = [[M, PORCH.n], [P, PORCH.n], [P, PORCH.w0]], PORCH_R: readonly AB[] = [[P, PORCH.w1], [P, PORCH.s], [M, PORCH.s]];
const UP_LEFT: readonly AB[] = [[-1.55, N], [M, N], [M, -6.85]], UP_BAY: readonly AB[] = [[M, 1.35], ...BAY.slice(1)];
const UP_BACK: readonly AB[] = [[PAV.a0, MID], [PAV.a0, PAV.s], ...REAR, [E, PAV.s], [E, NE.s], [NE.e, NE.s], [NE.e, N], [-1.55, N]];

const rough = (path: readonly AB[], y0: number, y1: number, out: number, colour = ROUGH): RoofPart => course(path, y0, y1, out, colour, 'rough-stone', JOINT);
const grooves = (path: readonly AB[], y0: number, y1: number, out: number, pitch: number, width: number, colour = WOOD2): RoofPart => {
  const q = outer(path, out);
  return { type: 'scoreLines', faces: q.slice(1).map(([a, b], i): CrystalPoint[] => { const [c, d] = q[i]!; return [at3(c, d, y0), at3(a, b, y0), at3(a, b, y1), at3(c, d, y1)]; }), dir: 'ribs', pitch, width, out: 0.02, colour };
};
const thin = (path: readonly AB[], y0: number, y1: number, out: number, colour: string): RoofPart[] => { const q = outer(path, out), p = outer(path, -0.04); return nearOnly(q.slice(1).map((v, i) => hull(colour, ...lift([p[i]!, p[i + 1]!, v, q[i]!], y0), ...lift([p[i]!, p[i + 1]!, v, q[i]!], y1)))); };
const eavesOf = (path: readonly AB[]): RoofPart[] => [course(path, 7.86, 8.1, 0.12, WOOD), grooves(path, 7.88, 8.06, 0.12, 0.17, 0.075), course(path, 8.1, 8.3, 0.2, WOOD), course(path, 8.27, 8.42, 0.42, LEAD, undefined, undefined, { depth: 0.3 })];

const belts = (): RoofPart[] => [
  ...[LEFT, FRONT, SOUTH].map((p) => rough(p, 0, 0.88, 0.1)), rough([[NE.e, N], [1.95, N]], 0, 0.7, 0.08), rough([[0.84, N], [M, N], [M, PORCH.n]], 0, 0.7, 0.08), rough(BACK.slice(-9), 0, 0.8, 0.08),
  ...[LEFT, FRONT, SOUTH].flatMap((p) => thin(p, 1.2, 1.32, 0.05, TERRA)),
  course(FRONT, 2.02, 2.25, 0.09, BELT), course([[NE.e, N], [1.98, N]], 2.02, 2.2, 0.08, BELT), course([[0.8, N], [M, N], [M, PORCH.n]], 2.02, 2.25, 0.09, BELT), course(BACK.slice(3), 2.02, 2.2, 0.08, BELT),
  course(FRONT.slice(0, 5), 4.45, 5.05, 0.03, STONE), ...[FRONT, SOUTH, NORTH, BACK].flatMap((p) => [course(p, 5.05, 5.17, 0.07, STONE), course(p, 5.17, 5.27, 0.15, BELT)]),
  ...[UP_LEFT, [[M, 1.45], ...BAY.slice(1)] as AB[], UP_BACK.slice(1)].map((p) => course(p, 5.55, 5.86, 0.1, BELT, 'rough-stone', JOINT)),
  ...[UP_LEFT, UP_BAY, UP_BACK].flatMap(eavesOf), ...eavesOf([[FE, MID], [PAV.a0, MID]]), ...eavesOf([[FE, S], [FE, MID]]),
  ...nearOnly([bar(side(...(LEFT as [AB, AB])).F, 0.6, 2.05, 1.34, 2, 0.035, BRICK)]), grooves([[M, -9], [M, -7.55]], 1.36, 1.98, 0.04, 0.13, 0.05, '#55302a'),
];

const SASHES = joinery(SASH, GLASS, { deep: 0.1, out: 0.06 }), LIGHTS = joinery(WOOD, GLASS, { bar: 0.06, deep: 0.06 });
const PANES: { dir: 'ribs' | 'courses'; faces: CrystalPoint[][] }[] = [{ dir: 'ribs', faces: [] }, { dir: 'courses', faces: [] }];
const panes = (F: Face, s0: number, s1: number, y0: number, y1: number): void => { for (const p of PANES) p.faces.push([F.at3(s0, 0.06, y0), F.at3(s1, 0.06, y0), F.at3(s1, 0.06, y1), F.at3(s0, 0.06, y1)]); };
const sash = (F: Face, s0: number, s1: number, y0: number, y1: number, rail = 0.6, tint?: string): void => { SASHES.add(F, s0, s1, y0, y1, { rail, ...(tint ? { tint } : {}) }); panes(F, s0 + 0.09, s1 - 0.09, y0 + (y1 - y0) * rail + 0.04, y1 - 0.09); };
const middle = (l: AB, r: AB, w: number, y0: number, y1: number, out = 0): Face => { const F = forward(side(l, r).F, out); sash(F, F.length / 2 - w / 2, F.length / 2 + w / 2, y0, y1); return F; };
const cooler = (F: Face, s: number, y: number, w = 0.6): RoofPart[] => nearOnly([bar(F, s - w / 2, s + w / 2, y, y + 0.38, 0.34, WHITE), bar(F, s - w / 2 + 0.05, s + w / 2 - 0.05, y + 0.05, y + 0.33, 0.355, '#8f918c', 0.3)]);
const head = (F: Face, s0: number, s1: number, y: number, h = 0.28): RoofPart[] => nearOnly([F.solid([[s0 - 0.02, y], [s1 + 0.02, y], [s1 + 0.1, y + h], [s0 - 0.1, y + h]], -0.05, 0.03, TERRA)]);
const sill = (F: Face, s0: number, s1: number, y: number): RoofPart[] => nearOnly([bar(F, s0 - 0.1, s1 + 0.1, y - 0.14, y, 0.1, BELT)]);

const windows = (): RoofPart[] => {
  const parts: RoofPart[] = [], left = side([M, N], [M, S]);
  sash(left.F, left.s(-8.66), left.s(-7.78), 5.88, 7.5); parts.push(...head(left.F, left.s(-8.66), left.s(-7.78), 7.5), ...cooler(left.F, left.s(-8.22), 7.05));
  SASHES.add(left.F, left.s(-8.96), left.s(-7.6), 2.27, 3.32); { const s0 = left.s(-8.96), s1 = left.s(-7.6), m = left.s(-8.28);
    parts.push(bar(left.F, s0 + 0.05, s1 - 0.05, 2.72, 2.84, 0.1, SASH, 0), bar(left.F, s0 - 0.25, s1 + 0.25, 3.9, 4.06, 0.12, TERRA), ...cooler(left.F, s0 + 0.36, 2.34),
      ...nearOnly([bar(left.F, m - 0.06, m + 0.06, 2.3, 2.78, 0.1, SASH, 0), ...range(9).map((i) => { const u = -1 + (2 * i) / 9, v = u + 2 / 9; return left.F.solid([[m + u * 0.72, 3.34], [m + v * 0.72, 3.34], [m + v * 0.95, 3.88], [m + u * 0.95, 3.88]], -0.05, i % 2 ? 0.05 : 0.03, i % 2 ? BELT : ROUGH); })])); }
  for (const [y0, y1] of [[2.27, 4.43], [5.88, 7.62]] as const) {
    const F = middle(BAY[1]!, BAY[2]!, 0.86, y0, y1), G = side(BAY[2]!, y0 < 5 ? [WING.w, 4.15] : BAY[3]!).F, w = y0 < 5 ? 0.6 : 0.72;
    sash(G, G.length / 2 - w / 2, G.length / 2 + w / 2, y0, y1);
    if (y0 > 5) parts.push(...head(F, F.length / 2 - 0.43, F.length / 2 + 0.43, y1, 0.22), ...head(G, G.length / 2 - w / 2, G.length / 2 + w / 2, y1, 0.22), ...cooler(F, F.length / 2, 7.2)); else parts.push(...cooler(G, G.length / 2, 4, 0.5));
  }
  { const F = middle(BAY[3]!, BAY[4]!, 0.8, 5.95, 7.5); parts.push(...cooler(F, F.length / 2, 5.98)); }
  const wing = side([WING.w, 4.15], [WING.w, WING.step]); for (const [b0, b1] of [[4.97, 5.72], [6.36, 7.12], [7.77, 8.52]] as const) sash(wing.F, wing.s(b0), wing.s(b1), 2.27, 4.4);
  parts.push(...cooler(wing.F, wing.s(6.74), 4, 0.62));
  const { F, s } = side([FE, N], [M, N]), long = side([NE.e, N], [M, N]), yard = { F: forward(long.F, -0.035), s: long.s };
  const at = (a: number, w: number, y0: number, y1: number, h = 0.28): void => { const { F, s } = a > E - 0.96 ? side([NE.e, N], [E - 0.96, N]) : a > FE ? yard : side([FE, N], [M, N]); sash(F, s(a) - w / 2, s(a) + w / 2, y0, y1); parts.push(...head(F, s(a) - w / 2, s(a) + w / 2, y1, h), ...sill(F, s(a) - w / 2, s(a) + w / 2, y0)); };
  at(-6.5, 0.72, 9.5, 10.75); at(-5.45, 0.9, 7.15, 8.45, 0.24); at(-4.4, 0.46, 2.35, 2.95, 0.2); at(-0.25, 0.52, 2.2, 3.75, 0.24); at(0, 0.72, 5.86, 7.4); at(1.42, 0.46, 5.86, 7.2);
  parts.push(...cooler(yard.F, yard.s(0), 6.98, 0.5));
  for (const [a, y, h] of [[-2.68, 2.2, 1.65], [-2.68, 5.86, 1.5]] as const) parts.push(...roundWindow(F, s(a), y, 0.56, h, SASH, GLASS, { out: 0.06, bar: 0.06 }), ...nearOnly(ringStones(F, s(a), 0.62, y + h - 0.28, TERRA, { deep: 0.2, out: 0.03 })));
  for (const [a, w] of [[7.22, 1.2], [11.46, 1.2], [13.11, 1.2]] as const) { at(a, w * 0.92, 2.22, 4.35); at(a, w * 0.8, 5.86, 7.45); }
  const east = side([NE.e, NE.s], [NE.e, N]);
  for (const [y0, y1] of [[2.27, 4.4], [5.88, 7.5]] as const) {
    for (const i of [0, 1, 2]) sash(east.F, east.s(-5.45 - i * 0.92), east.s(-6.27 - i * 0.92), y0, y1); parts.push(...head(east.F, east.s(-5.45), east.s(-8.11), y1, 0.3));
    for (const [k, w] of [[0, 0.95], [1, 1.5], [2, 0.95]] as const) { const G = middle(REAR[k]!, REAR[k + 1]!, w, y0, y1); parts.push(...head(G, G.length / 2 - w / 2, G.length / 2 + w / 2, y1, 0.24)); }
  }
  { const G = middle(LOW[1]!, LOW[2]!, 1.3, 2.27, 4.4), H = side(LOW[0]!, LOW[1]!); sash(H.F, H.s(0.62), H.s(2.14), 2.27, 4.4); parts.push(...head(G, G.length / 2 - 0.65, G.length / 2 + 0.65, 4.4), ...head(H.F, H.s(0.62), H.s(2.14), 4.4)); }
  { const mid = side([FE, MID], [PAV.a0, MID]); sash(mid.F, mid.s(0.45), mid.s(1.4), 5.88, 7.5); sash(mid.F, mid.s(2.35), mid.s(3.1), 5.88, 7.5); parts.push(...head(mid.F, mid.s(0.45), mid.s(1.4), 7.5, 0.24), ...head(mid.F, mid.s(2.35), mid.s(3.1), 7.5, 0.24), ...cooler(mid.F, mid.s(0.92), 5.92)); }
  { const e = side([E, PAV.s], [E, NE.s]); sash(e.F, e.s(-0.2), e.s(-1.05), 5.88, 7.5); parts.push(...head(e.F, e.s(-0.2), e.s(-1.05), 7.5, 0.24)); }
  return parts;
};

const porch = (): RoofPart[] => {
  const { floor, clear, arch, steps, w0, w1 } = PORCH, f = side([P, PORCH.n], [P, PORCH.s]), F = forward(f.F, 0.05), k = f.s, g = side([arch, w0], [arch, w1]), G = g.F, c = g.s(-5), r = 1.03, spring = 2.8, deep = 0.62, rise = floor / steps.n;
  const parts: RoofPart[] = [], p = (i: number, d = 0): Pt => [c - (r + d) * Math.cos((Math.PI * i) / 10), spring + (r + d) * Math.sin((Math.PI * i) / 10)], top = clear + 0.05;
  for (const [b0, b1] of [[-3.1, -2.2], [-1.72, -0.84], [-0.4, 0.5]] as const) {
    sash(F, k(b0), k(b1), 2.3, 4.48);
    LIGHTS.add(F, k(b0), k(b1), 0.36, 1.02); parts.push(...nearOnly([...range(9).map((i) => bar(F, k(b0) + 0.06 + i * 0.097, k(b0) + 0.085 + i * 0.097, 0.36, 1.02, 0.13, IRONWORK, 0.1)), bar(F, k(b0), k(b1), 0.9, 0.93, 0.14, IRONWORK, 0.1), bar(F, k(b0) - 0.12, k(b1) + 0.12, 1.02, 1.3, 0.1, ROUGH)]));
  }
  const shaftAt = (b: number): RoofPart[] => { const a = P + 0.24; return [prism(round(a, b, 0.19, 8), 2.5, 4.12, DRESSED), prism(sq(a, b, 0.24), 2.28, 2.52, STONE), hull(STONE, ...lift(round(a, b, 0.18, 8), 4.1), ...lift(sq(a, b, 0.25), 4.36), ...lift(sq(a, b, 0.25), clear)), ...nearOnly([prism(round(a, b, 0.2), 4.08, 4.14, STONE), ...range(12).map((i) => { const F2 = side([P - 0.01, b - 0.25], [P - 0.01, b + 0.25]).F; return F2.solid(disc(0.06 + (i % 4) * 0.127, 4.2 + Math.floor(i / 4) * 0.09, 0.045, 5), -0.06, 0.02, DRESSED); })])]; };
  return [
    ...parts, ...cooler(F, k(-1.28), 4.08, 0.7),
    ...[PORCH_L, PORCH_R].flatMap((q) => [rough(q, 0, 2.02, 0.05), ...thin(q, 1.42, 1.52, 0.1, STONE), course(q, 2.02, 2.28, 0.14, BELT, 'rough-stone', JOINT), rough(q, 2.28, clear, 0.05, '#57412e')]),
    course(PORCH_ALL, clear, 5, 0.06, STONE), ...thin(PORCH_ALL, 5, 5.13, 0.12, DRESSED), course(PORCH_ALL, 5.13, 5.28, 0.2, DRESSED), course(PORCH_ALL, 5.28, 5.42, 0.26, TIN, undefined, undefined, { depth: 0.36 }), prism([[M, PORCH.n], [P, PORCH.n], [P, PORCH.s], [M, PORCH.s]], 5.2, 5.36, TIN),
    ...[[w0 - 0.02, -5.95], [-4.05, w1 + 0.02]].flatMap(([b0, b1]) => [prism([[P - 0.03, b0!], [P + 0.52, b0!], [P + 0.52, b1!], [P - 0.03, b1!]], 0, 2.05, ROUGH), prism([[P - 0.12, b0!], [P + 0.55, b0!], [P + 0.55, b1!], [P - 0.12, b1!]], 2.02, 2.28, BELT)]), ...[-6.15, -3.89].flatMap(shaftAt),
    { type: 'block', outline: ([[P - 0.1, w0], [M + 0.02, w0], [M + 0.02, w1], [P - 0.1, w1]] as AB[]).map(([a, b]) => ab(a, b)), y: 0, height: floor, colour: STEP },
    prism([[P + 0.03, w0], [M, w0], [M, w1], [P + 0.03, w1]], clear - 0.04, clear + 0.04, '#94766e'),
    ...[w0 + 0.02, w1 - 0.02].map((b) => prism([[P + 0.5, b - 0.03], [M, b - 0.03], [M, b + 0.03], [P + 0.5, b + 0.03]], floor - 0.02, clear, STONE)),
    ...range(10).map((i) => { const u = p(i), v = p(i + 1); return G.solid([u, v, [v[0], top], [u[0], top]], -deep, 0, STONE); }), bar(G, 0, c - r, floor, top, 0, STONE, -deep), bar(G, c + r, G.length, floor, top, 0, STONE, -deep),
    ...ringStones(G, c, 2 * r, spring, '#4e3a2c', { deep: 0.5, out: 0.05, k: 21, t0: -0.3 }), ...nearOnly(ringStones(G, c, 2 * r, spring, '#5c4734', { deep: 0.48, out: 0.075, k: 21, t0: 0 }).filter((_, i) => i % 2 === 0)), ...nearOnly(ringStones(G, c, 2 * r + 1, spring, STONE, { deep: 0.07, out: 0.09, k: 17 })), ...nearOnly(ringStones(G, c, 2 * r - 0.02, spring, WOOD2, { deep: 0.05, out: 0.07, k: 14, t0: -0.2 })),
    ...door(),
    ...range(steps.n - 1).map((i) => slab(P - 0.1 - (i + 1) * steps.tread, steps.b0, P - 0.06 - i * steps.tread, steps.b1, 0, floor - (i + 1) * rise, i % 2 ? STEP : '#a8a195')),
    ...[[-6.55, steps.b0], [steps.b1, -3.52]].flatMap(([b0, b1]) => [block4(-14, b0!, P - 0.04, b1!, 0, 1.34, ROUGH, 'rough-stone', JOINT), prism([[-14.05, b0! - 0.04], [P - 0.04, b0! - 0.04], [P - 0.04, b1! + 0.03], [-14.05, b1! + 0.03]], 1.34, 1.52, CAP)]),
    ...nearOnly([bar(side([-14.05, -4.05], [-14.05, -3.52]).F, 0.07, 0.47, 1.34, 1.52, 0.06, DRESSED)]), ...lettering(side([-14.05, -4.05], [-14.05, -3.52]).F, 0.16, 1.36, 0.14, 'I2I', WOOD2, { t: 0.02, deep: 0.06, bold: 0.24 }).flatMap((q) => nearOnly([q])),
  ];
};
const door = (): RoofPart[] => {
  const { F, s } = side([M, PORCH.w0], [M, PORCH.w1]), c = s(-5), y0 = PORCH.floor + 0.16, y1 = 3.42;
  for (const k of [-1, 1]) LIGHTS.add(forward(F, 0.13), c + k * 0.37 - 0.25, c + k * 0.37 + 0.25, 2.82, 3.3, { tint: '#75602a' });
  return [
    F.solid(archOutline(c, PORCH.floor, 2.02, 2.8, 1.01, 6), 0.01, 0.07, WOOD2), bar(F, c - 0.86, c + 0.86, y0, y1 + 0.12, 0.1, WOOD), bar(F, c - 0.74, c + 0.74, y0, y1, 0.14, '#3a2b28'), slab(M - 0.5, -5.95, M, -4.05, PORCH.floor - 0.1, y0, '#7e7267'),
    ...nearOnly([bar(F, c - 0.012, c + 0.012, y0, y1, 0.16, '#1d1614'), bar(F, c - 0.72, c + 0.72, y0 + 0.02, y0 + 0.2, 0.155, '#5a5850'), ...[-1, 1].flatMap((k) => range(8).map((i) => bar(F, c + k * 0.37 + ((i % 2) - 0.5) * 0.3 - 0.095, c + k * 0.37 + ((i % 2) - 0.5) * 0.3 + 0.095, y0 + 0.27 + Math.floor(i / 2) * 0.27, y0 + 0.45 + Math.floor(i / 2) * 0.27, 0.17, '#51403a'))), bar(F, c + 0.05, c + 0.09, 2.3, 2.46, 0.2, '#b59a4c')]),
  ];
};

const OR: readonly AB[] = [[M, -4.6], [-11.5, -3.72], [-11.5, -1.95], [M, -1.06]];
const oriel = (): RoofPart[] => {
  const left = side([M, N], [M, S]), c = left.s(-5.48), faces = [0, 1, 2].map((i) => forward(side(OR[i]!, OR[i + 1]!).F, 0.02)), wide = [0.66, 1.2, 0.66];
  faces.forEach((F, i) => sash(F, F.length / 2 - wide[i]! / 2, F.length / 2 + wide[i]! / 2, 5.97, 7.86, 0.52));
  LIGHTS.add(forward(left.F, 0.03), c - 0.19, c + 0.19, 6.74, 7.12);
  return [
    prism(OR, 5.7, 8.5, ORIEL), hull(WOOD, ...lift(OR, 5.72), ...lift(outer(OR, 0.12), 5.62), [M, -4.45, 5.4], [M, -1.2, 5.4], [-11.4, -3.7, 5.4], [-11.4, -1.97, 5.4]), ...thin(OR, 5.74, 5.88, 0.14, WOOD), ...thin(OR, 7.92, 8.02, 0.07, ORIEL), ...thin(OR, 8.2, 8.34, 0.1, ORIEL), course(OR, 8.34, 8.5, 0.18, WOOD),
    grooves(OR.slice(0, 2), 5.92, 7.9, 0.03, 0.09, 0.02), grooves([[-11.5, -3.72], [-11.5, -3.45]], 5.92, 7.9, 0.03, 0.09, 0.02), grooves([[-11.5, -2.22], [-11.5, -1.95]], 5.92, 7.9, 0.03, 0.09, 0.02),
    ...cooler(faces[1]!, 0.95, 7.4, 0.62),
    left.F.solid(disc(c, 6.93, 0.31, 8), -0.05, 0.03, WOOD2), ...nearOnly(range(12).map((i) => { const q = (g: number, j: number): Pt => [c + g * Math.cos((Math.PI * j) / 6), 6.93 + g * Math.sin((Math.PI * j) / 6)]; return left.F.solid([q(0.3, i), q(0.48, i), q(0.48, i + 1), q(0.3, i + 1)], -0.03, 0.035, TERRA); })),
  ];
};
const scaled = (F: Face, c: number, y0: number, y1: number, half: (y: number) => number, out: number, surface: 'fishscale' | 'brick' = 'fishscale'): RoofPart[] => {
  const n = Math.max(1, Math.round((y1 - y0) / 0.42)), h = (y1 - y0) / n;
  return range(n).map((i): RoofPart => { const w = Math.max(0.08, half(y0 + (i + 1) * h)); return { type: 'wallCourse', path: [F.at(c - w, out), F.at(c + w, out)], y: y0 + i * h, height: h, depth: 0.14, surface, mortar: surface === 'brick' ? MORTAR : TILE_LINE, colour: surface === 'brick' ? BRICK : TILE, closed: false }; });
};
const rake = (F: Face, c: number, y0: number, y1: number, k: number, d0: number, d1: number, t0: number, t1: number, colour: string): RoofPart[] => [-1, 1].map((j) => { const w = (y1 - y0) / k; return F.solid([[c, y1 - d0], [c + j * w, y0 - d0], [c + j * w, y0 - d1], [c, y1 - d1]], t0, t1, colour); });
const rakeDentils = (F: Face, c: number, y0: number, y1: number, k: number, d0: number, d1: number, t: number): RoofPart[] => nearOnly([-1, 1].flatMap((j) => { const w = (y1 - y0) / k, n = Math.floor(w / 0.2); return range(n).map((i) => { const u = ((i + 0.6) / n) * w, v = u + 0.1, y = (x: number): number => y1 - x * k; return F.solid([[c + j * u, y(u) - d0], [c + j * v, y(v) - d0], [c + j * v, y(v) - d1], [c + j * u, y(u) - d1]], t - 0.05, t, WOOD); }); }));
const streetGable = (): RoofPart[] => {
  const c = -2.76, w = 4.09, yR = 13.9, yF = 9.15, k = (yR - yF) / w, front = -12.36, skin = -12.02, b0 = -6.68, b1 = 1.16, X = side([skin, N], [skin, 3]), F = X.F, s = X.s(c), G = forward(side([front, N], [front, 3]).F, 0.01), wall = side([M, N], [M, 3]);
  const half = (y: number): number => (yR - 0.3 - y) / k, line: AB[] = [[M, b0], [skin, b0], [skin, b1], [M, b1]], y0 = 8.52;
  for (const d of [-0.72, 0, 0.72]) sash(forward(F, 0.08), s + d - 0.26, s + d + 0.26, 9.72, 10.98, 0.6);
  return [
    ...pitched('a', c, c - w, c + w, front, RA, yR, yF, SLATE, SLATE_LINE), hull(SOFFIT, ...lift([[skin + 0.04, b0 + 0.05], [skin + 0.04, b1 - 0.05], [-9.4, b1 - 0.05], [-9.4, b0 + 0.05]], y0), ...lift([[skin + 0.04, b0 + 0.05], [skin + 0.04, b1 - 0.05], [-9.4, b1 - 0.05], [-9.4, b0 + 0.05]], 9.05), [skin + 0.04, c, yR - 0.35], [-9.4, c, yR - 0.35]),
    ...scaled(F, s, 9.08, 13.45, half, 0.03),
    course(line, y0, 8.74, 0.06, WOOD), grooves(line, 8.55, 8.72, 0.06, 0.17, 0.075), course(line, 8.74, 8.92, 0.16, WOOD), course(line, 8.92, 9.06, 0.28, WOOD), course(line, 9.05, 9.12, 0.32, TIN, undefined, undefined, { depth: 0.36 }),
    ...rake(F, s, yF, yR, k, 0.2, 0.62, -0.1, 0.12, WOOD), ...rakeDentils(F, s, yF + 0.2, yR, k, 0.5, 0.74, 0.12), ...rake(G, G.length - (3 - c), yF, yR, k, 0.02, 0.34, -0.3, 0.02, WOOD), ...nearOnly(rake(G, G.length - (3 - c), yF, yR, k, -0.03, 0.1, -0.1, 0.09, LEAD)),
    bar(F, s - 1.12, s + 1.12, 9.62, 11.3, 0.08, WOOD), bar(F, s - 1.32, s + 1.32, 9.44, 9.62, 0.22, WOOD), bar(F, s - 1.22, s + 1.22, 11.16, 11.34, 0.18, WOOD), F.solid([[s - 1.36, 11.34], [s + 1.36, 11.34], [s + 1.36, 11.44], [s - 1.36, 11.44]], -0.05, 0.34, WOOD), F.solid([[s - 1.36, 11.44], [s + 1.36, 11.44], [s + 1.2, 11.56], [s - 1.2, 11.56]], -0.05, 0.3, TIN),
    ...nearOnly([-1.05, -0.36, 0.36, 1.05].flatMap((d) => [bar(F, s + d - 0.07, s + d + 0.07, 9.62, 11.16, 0.18, WOOD), bar(F, s + d - 0.1, s + d + 0.1, 10.98, 11.16, 0.22, WOOD), bar(F, s + d - 0.1, s + d + 0.1, 9.62, 9.72, 0.21, WOOD)])), ...cooler(forward(F, 0.06), s - 0.72, 9.8, 0.42),
    ...nearOnly([-6.1, -5.62, -5.14, -4.7, -0.95, -0.5, -0.05, 0.4].flatMap((b) => [prism([[skin + 0.05, b - 0.06], [skin + 0.05, b + 0.06], [M, b + 0.06], [M, b - 0.06]], 8.3, 8.54, WOOD), prism([[skin - 0.03, b - 0.075], [skin - 0.03, b + 0.075], [skin + 0.12, b + 0.075], [skin + 0.12, b - 0.075]], 8.34, 8.52, DRESSED)])),
    ...[-6.55, 1.02].flatMap((b): RoofPart[] => { const u = wall.s(b), q = (...at: Pt[]): RoofPart => ({ type: 'crystal', colour: WOOD, corners: [-0.12, 0.12].flatMap((d) => at.map(([t, y]): CrystalPoint => wall.F.at3(u + d, t, y))) }); return [q([-0.05, 6.98], [0.16, 6.98], [0.22, 7.5], [0.22, 8.52], [-0.05, 8.52]), q([0.1, 7.35], [0.24, 7.55], [0.46, 7.95], [0.46, 8.52], [0.1, 8.52]), q([0.44, 7.93], [0.8, 8.2], [1.2, 8.32], [1.2, 8.52], [0.44, 8.52]), ...nearOnly([bar(wall.F, u - 0.16, u + 0.16, 6.9, 7.06, 0.22, BELT)])]; }),
  ];
};

const PLANES: P3[][] = [];
const slope = (...q: P3[]): RoofPart => { PLANES.push(q); return hull(SLATE, ...q, ...q.map(([a, b, y]): P3 => [a, b, y - 0.24])); };
const hip = (p: P3, q: P3, colour = TIN): RoofPart[] => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = (-(q[1] - p[1]) / l) * 0.08, v = ((q[0] - p[0]) / l) * 0.08; return nearOnly([hull(colour, ...[p, q].flatMap(([a, b, y]): P3[] => [[a + u, b + v, y - 0.1], [a - u, b - v, y - 0.1], [a, b, y + 0.06]]))]); };
const NV = N - 0.35, SV = 2.35, run = (RIDGE - EAVE) / K, CLIP = 11.9, cw = (RIDGE - CLIP) / K, NR = -8.6;
const roofs = (): RoofPart[] => {
  const w = RA - run, e = RA + run, s = RB + run, n = RB - run, p0 = RP - run, p1 = RP + run, ps = 1.97, pr = ps - run, nr = -6.78, nh = (12.07 - EAVE) / K, ne = NE.e + 0.38;
  const lines = PLANES, wv = RA - (RIDGE - 9.15) / K, gn = -6.85, gs = 1.33;
  const out: RoofPart[] = [
    slope([w, NV, EAVE], [w, gn, EAVE], [wv, gn, 9.15], [wv, NV, 9.15]), slope([wv, NV, 9.15], [wv, gn, 9.15], [RA, -2.76, RIDGE], [RA, NR, RIDGE], [RA - cw, NV, CLIP]),
    slope([w, gs, EAVE], [w, SV, EAVE], [wv, SV, 9.15], [wv, gs, 9.15]), slope([wv, gs, 9.15], [wv, SV, 9.15], [RA, SV, RIDGE], [RA, -2.76, RIDGE]),
    slope([e, NV, EAVE], [RA + cw, NV, CLIP], [RA, NR, RIDGE], [RA, SV, RIDGE], [e, SV, EAVE]), slope([RA - cw, NV - 0.05, CLIP - 0.02], [RA + cw, NV - 0.05, CLIP - 0.02], [RA, NR, RIDGE]),
    slope([RA, RB, RIDGE], [RP, RB, RIDGE], [p0, s, EAVE], [e, s, EAVE]), slope([RP, RB, RIDGE], [RA, RB, RIDGE], [e, n, EAVE], [p1, n, EAVE]),
    slope([RP, RB, RIDGE], [RP, pr, RIDGE], [p0, ps, EAVE], [p0, s, EAVE]), slope([RP, pr, RIDGE], [p0, ps, EAVE], [p1, ps, EAVE]), slope([RP, RB, RIDGE], [RP, pr, RIDGE], [p1, ps, EAVE], [p1, n, EAVE]),
    slope([10.33, nr, 12.07], [ne - nh, nr, 12.07], [ne, nr - nh, EAVE], [p1, nr - nh, EAVE]), slope([10.33, nr, 12.07], [ne - nh, nr, 12.07], [ne, nr + nh, EAVE], [p1, nr + nh, EAVE]), slope([ne - nh, nr, 12.07], [ne, nr - nh, EAVE], [ne, nr + nh, EAVE]),
  ];
  const bay = outer(BAY, 0.38), peak: P3 = [-8.35, 2.3, EAVE + K * (-8.35 - w)], rear = outer(REAR, 0.38), top: P3 = [8.72, 0.62, EAVE + K * (ps - 0.62)];
  out.push(hull(SLATE, ...lift(bay, EAVE), ...lift(bay, EAVE - 0.12), [M, 1, EAVE], [-6.6, 1.2, EAVE], peak, [peak[0], 1.5, peak[2]]), hull(SLATE, ...lift(rear, EAVE), ...lift(rear, EAVE - 0.12), top, [top[0], -0.2, top[2]], [6.4, 0.6, EAVE], [11, 0.6, EAVE]));
  lines.push(...bay.slice(1, 4).map((q, i): P3[] => [[...bay[i + 1]!, EAVE] as P3, [...bay[i + 2]!, EAVE] as P3, peak]).slice(0, 3), ...rear.slice(1).map((q, i): P3[] => [[...rear[i]!, EAVE] as P3, [...q, EAVE] as P3, top]));
  return [
    ...out, slates(lines, 0.21, SLATE_LINE),
    ...hip([RA, NR, RIDGE], [RA, SV, RIDGE]), ...hip([RA, RB, RIDGE], [RP, RB, RIDGE]), ...hip([RP, RB, RIDGE], [RP, pr, RIDGE]), ...hip([RP, pr, RIDGE], [p0, ps, EAVE]), ...hip([RP, pr, RIDGE], [p1, ps, EAVE]), ...hip([e, s, EAVE], [RA, RB, RIDGE]), ...hip([p0, s, EAVE], [RP, RB, RIDGE]), ...hip([e, n, EAVE], [RA, RB, RIDGE]),
    ...hip([10.33, nr, 12.07], [ne - nh, nr, 12.07]), ...hip([ne - nh, nr, 12.07], [ne, nr + nh, EAVE]), ...hip([ne - nh, nr, 12.07], [ne, nr - nh, EAVE]), ...hip([p1, nr + nh, EAVE], [10.33, nr, 12.07]), ...hip([RA - cw, NV, CLIP], [RA, NR, RIDGE]), ...hip([RA + cw, NV, CLIP], [RA, NR, RIDGE]),
    ...bay.slice(1, 4).flatMap((q) => hip([...q, EAVE], peak)), ...rear.flatMap((q) => hip([...q, EAVE], top)),
    hull(TIN, ...([[-5.15, -3.4], [-4.2, -3.4], [-4.2, -2.2], [-5.15, -2.2]] as const).flatMap(([a, b]): P3[] => [[a, b, RIDGE - K * (a - RA) + 0.12], [a, b, RIDGE - K * (a - RA) - 0.2]])),
  ];
};
const sideGables = (): RoofPart[] => {
  const n = side([FE, N], [M, N]), s = side([M, S], [FE, S]), cn = n.s(RA), cs = s.s(RA), half = (y: number): number => (RIDGE - 0.26 - y) / K, V = side([FE + 2, NV], [M - 2, NV]), U = side([M - 2, SV], [FE + 2, SV]);
  const wall = (b0: number, b1: number, top: number): RoofPart => hull(SOFFIT, ...[b0, b1].flatMap((b): P3[] => [[RA - half(8.3), b, 8.3], [RA + half(8.3), b, 8.3], [RA + half(top), b, top], [RA - half(top), b, top]]));
  return [
    wall(N + 0.05, N + 0.4, 11.65), ...scaled(n.F, cn, 8.35, 11.6, half, 0.01, 'brick'), 
    ...[-1, 1].flatMap((j) => { const c = V.s(RA), q = (x: number): number => RIDGE - x * K, r = (y0: number, y1: number, t0: number, t1: number, colour: string): RoofPart => V.F.solid([[c + j * cw, q(cw) - y0], [c + j * run, q(run) - y0], [c + j * run, q(run) - y1], [c + j * cw, q(cw) - y1]], t0, t1, colour); return [r(0.02, 0.3, -0.32, 0.02, WOOD), ...nearOnly([r(0.3, 0.42, -0.3, -0.1, WOOD2)])]; }), V.F.solid([[V.s(RA) - cw, CLIP - 0.26], [V.s(RA) + cw, CLIP - 0.26], [V.s(RA) + cw, CLIP], [V.s(RA) - cw, CLIP]], -0.32, 0.03, WOOD),
    wall(S - 0.4, S - 0.05, RIDGE - 0.3), ...scaled(s.F, cs, 8.3, 13.6, half, 0.03), course([[-6.4, S], [FE, S]], 8.14, 8.34, 0.1, WOOD), ...rake(U.F, U.s(RA), EAVE, RIDGE, K, 0, 0.4, -0.14, 0.02, WOOD), ...nearOnly(rake(U.F, U.s(RA), EAVE, RIDGE, K, 0.02, 0.14, 0, 0.07, WOOD)), ...rake(s.F, cs, EAVE, RIDGE, K, 0.24, 0.6, -0.05, 0.12, WOOD),
    ...[-1, 1].map((j) => hull(SOFFIT, ...[S, SV - 0.05].flatMap((b): P3[] => [0.23, 0.3].flatMap((t): P3[] => [[RA, b, RIDGE - t], [RA + j * run, b, EAVE - t]])))),
  ];
};
const gableBay = (): RoofPart[] => {
  const Q: readonly AB[] = [[-4.05, S], [-3.6, 2.25], [-2.45, 2.25], [-1.95, S]], w = [0.5, 0.86, 0.5], s = side([M, S], [FE, S]);
  w.forEach((x, i) => { const F = forward(side(Q[i]!, Q[i + 1]!).F, 0.02); sash(F, F.length / 2 - x / 2, F.length / 2 + x / 2, 6.12, 7.6); });
  sash(forward(s.F, 0.07), s.s(-3.4), s.s(-2.65), 9.55, 10.8);
  return [prism(Q, 5.4, 7.96, ORIEL), ...thin(Q, 5.95, 6.08, 0.1, BELT), ...thin(Q, 7.7, 7.92, 0.08, WOOD), grooves(Q, 7.72, 7.9, 0.08, 0.15, 0.07), course(Q, 7.92, 8.06, 0.2, WOOD), hull(TIN, ...lift(outer(Q, 0.3), 8.06), ...lift(outer(Q, 0.3), 8.12), [-3.9, S, 8.42], [-2.1, S, 8.42], [-3.9, S, 8.06], [-2.1, S, 8.06]), bar(s.F, s.s(-3.5), s.s(-2.55), 9.42, 10.92, 0.06, WOOD)];
};
const dormer = (c: number, k: 1 | -1, b: number, w: number, r: number, foot: number, eaves: number, ridge: number, back: number): RoofPart[] => {
  const F = side([c - k * w, b], [c + k * w, b]).F, x = w - 0.24;
  sash(forward(F, 0.04), w - x, w, foot + 0.32, eaves - 0.12, 0.55); sash(forward(F, 0.04), w, w + x, foot + 0.32, eaves - 0.12, 0.55);
  return [
    hull(SLATE_LINE, ...[b, back].flatMap((v): P3[] => [[c - w, v, foot], [c + w, v, foot], [c - w, v, eaves], [c + w, v, eaves], [c, v, ridge - 0.25]])), ...pitched('b', c, c - r, c + r, Math.min(b + k * 0.22, back - k * 0.1), Math.max(b + k * 0.22, back - k * 0.1), ridge, eaves - 0.12, SLATE, TIN, { thick: 0.16, pitch: 0.21 }),
    F.solid([[0, foot], [2 * w, foot], [2 * w, eaves], [w, ridge - 0.3], [0, eaves]], -0.02, 0.03, WOOD), bar(F, -0.06, 2 * w + 0.06, foot + 0.1, foot + 0.28, 0.14, WOOD), ...rake(forward(F, 0.2), w, ridge - ((ridge - eaves + 0.12) * r) / r, ridge, (ridge - eaves + 0.12) / r, 0.03, 0.2, -0.1, 0.03, WOOD),
  ];
};

const chimneys = (): RoofPart[] => {
  const ring = ([a0, b0, a1, b1]: readonly number[], d: number): AB[] => [[a0! - d, b0! - d], [a1! + d, b0! - d], [a1! + d, b1! + d], [a0! - d, b1! + d]];
  const cap = (r: readonly number[], top: number, pots: number, along: 'a' | 'b' = 'a'): RoofPart[] => [
    ...nearOnly([prism(ring(r, 0.06), top - 0.62, top - 0.5, TERRA)]), prism(ring(r, 0.08), top - 0.32, top - 0.16, TERRA), prism(ring(r, 0.14), top - 0.16, top + 0.06, RUB),
    ...nearOnly(range(pots).map((i) => { const t = (i + 0.5) / pots, a = along === 'a' ? r[0]! + (r[2]! - r[0]!) * t : (r[0]! + r[2]!) / 2, b = along === 'a' ? (r[1]! + r[3]!) / 2 : r[1]! + (r[3]! - r[1]!) * t; return prism(round(a, b, 0.14, 8), top, top + 0.32, '#7d4a3a'); })),
  ];
  const { south, back, ridge, rear, wing } = STACKS, W = wing.r, top = 13.55, up = [W[0] + 0.14, W[1] + 0.1, W[2] - 0.14, W[3] - 0.14] as const, F = side([WING.w2, WING.s], [WING.e, WING.s]).F, s = (a: number): number => a - WING.w2;
  const sweep = (a0: number, a1: number, high: number): RoofPart[] => { const n = 5, low = 5.86, p = (i: number): Pt => { const q = (Math.PI / 2) * (i / n); return [s(a1 + (a0 - a1) * Math.cos(q)), high - (high - low) * Math.sin(q)]; };
    return range(n).flatMap((i): RoofPart[] => { const u = p(i), v = p(i + 1), l = u[0] < v[0] ? u : v, r = u[0] < v[0] ? v : u; return [F.solid([[l[0], low - 0.2], [r[0], low - 0.2], r, l], -0.36, 0, BRICK), ...nearOnly([F.solid([l, r, [r[0], r[1] + 0.16], [l[0], l[1] + 0.16]], -0.44, 0.08, STONE)])]; }); };
  return [
    ...cap(south.r, south.top, 2), ...cap(back.r, back.top, 0), block4(-5.25, -3.95, -4.65, -3.3, 15, 15.95, BRICK, 'brick', MORTAR), prism([[-5.31, -4.01], [-4.59, -4.01], [-4.59, -3.24], [-5.31, -3.24]], 15.9, 16.05, TERRA), ...cap(ridge.r, ridge.top, 4), ...cap(rear.r, rear.top, 5),
    bar(side([M, 2.2], [FE, 2.2]).F, -5.8 - M - 0.05, -4.3 - M + 0.05, 8.2, 8.36, 0.05, TERRA),
    hull(STONE, ...lift(ring(W, 0.05), 9.62), ...lift(ring(W, 0.05), 9.74), ...lift(ring(up, 0.02), 10.2)), block4(...up, 9.75, 12.95, BRICK, 'brick', MORTAR), hull(BRICK, ...lift(ring(up, 0), 12.86), ...lift(ring(up, 0.1), 13.12), ...lift(ring(up, 0.1), 13.3)), prism(ring(up, 0.14), 13.3, top, RUB), ...nearOnly([prism(ring(up, 0.05), 12.6, 12.7, TERRA), ...[-0.5, 0.5].map((d) => prism(round((up[0] + up[2]) / 2 + d, (up[1] + up[3]) / 2, 0.2, 8), top - 0.02, top + 0.25, '#7d4a3a'))]),
    ...sweep(W[0], -6.6, 7.9), ...sweep(W[2], -0.45, 7.9),
  ];
};

const parapets = (): RoofPart[] => {
  const wing: AB[] = [[WING.w, 4.15], [WING.w, WING.step], [WING.w2, WING.step], [WING.w2, WING.s], [WING.e, WING.s], [WING.e, MID]], low: AB[] = [...LOW];
  return [
    course(wing, WING.top - 0.15, 5.78, 0, BRICK, 'brick', MORTAR, { depth: 0.3 }), course(wing, 5.78, 5.9, 0.07, TIN, undefined, undefined, { depth: 0.44 }),
    course(low, LOW_TOP + 0.15, 5.36, 0.1, TIN, undefined, undefined, { depth: 0.3 }),
  ];
};

const drive = (): RoofPart[] => {
  const { F, s } = side([NE.e, N], [M, N]), d0 = s(1.91), d1 = s(0.88), b = N - 0.95, box: AB[] = [[6, N], [6, b], [2.2, b], [2.2, N]], st: AB[] = [[-4.57, N], [-4.95, N - 0.42], [-5.65, N - 0.42], [-6.03, N]];
  const shingled = (path: readonly AB[], y0: number, y1: number, out: number): RoofPart => course(path, y0, y1, out, '#626a6e', 'shingle', '#475055');
  const cheek = side([2.2, b], [2.2, N]); LIGHTS.add(forward(cheek.F, 0.09), 0.12, 0.62, 4.3, 5.3, {});
  st.slice(1).forEach((q, i) => { const X = forward(side(st[i]!, q).F, 0.02); LIGHTS.add(X, 0.07, X.length - 0.07, 4.95, 6.1); panes(forward(X, 0.0), 0.12, X.length - 0.12, 4.98, 6.07); });
  return [
    F.solid([[d0 - 0.06, 0.1], [d1 + 0.06, 0.1], [d1 + 0.06, 2.16], [(d0 + d1) / 2, 2.26], [d0 - 0.06, 2.16]], -0.05, 0.05, SASH), F.solid([[d0, 0.14], [d1, 0.14], [d1, 2.1], [(d0 + d1) / 2, 2.19], [d0, 2.1]], -0.05, 0.08, '#8a7061'), slab(0.8, N - 0.42, 1.98, N + 0.05, 0, 0.14, '#7c766c'), ...head(F, d0, d1, 2.2, 0.34), ...nearOnly([bar(F, d1 - 0.16, d1 - 0.06, 0.95, 1.35, 0.13, '#b9bab6'), bar(F, (d0 + d1) / 2 - 0.14, (d0 + d1) / 2 + 0.14, 2.62, 2.84, 0.18, '#8c8b84')]),
    prism(box, 2.75, 5.5, '#6a5145'), hull(SOFFIT, ...lift(box, 2.76), [5.9, N, 2.6], [2.3, N, 2.6], [5.9, b + 0.12, 2.6], [2.3, b + 0.12, 2.6]), shingled(box.slice(0, 3), 2.76, 3.94, 0.03), shingled(box.slice(0, 3), 4.1, 5.24, 0.03), shingled(box.slice(2), 2.76, 3.94, 0.03), course(box, 3.94, 4.1, 0.1, SLATE_LINE), ...thin(box, 5.24, 5.4, 0.08, WOOD), course(box, 5.4, 5.56, 0.18, WOOD), hull(LEAD, ...lift(outer(box, 0.22), 5.56), ...lift(outer(box, 0.22), 5.62), [5.9, N, 6], [2.3, N, 6], [5.9, N, 5.56], [2.3, N, 5.56]),
    prism(st, 4.35, 6.3, WOOD), hull(WOOD, ...lift(st, 4.36), [-4.9, N, 3.85], [-5.7, N, 3.85]), ...thin(st, 4.72, 4.88, 0.08, WOOD2), ...thin(st, 6.16, 6.32, 0.12, WOOD2), hull(SLATE, ...lift(outer(st, 0.18), 6.32), ...lift(outer(st, 0.18), 6.38), [-5.3, N, 6.95]),
    ...[-1].flatMap((a) => nearOnly([bar(F, s(a) - 0.05, s(a) + 0.05, 0.1, 8.3, 0.16, LEAD, 0.04), ...[2.4, 4.6, 6.8].map((y) => bar(F, s(a) - 0.08, s(a) + 0.08, y, y + 0.06, 0.18, LEAD, 0))])),
    ...nearOnly([bar(side([M, N], [M, S]).F, 0.12, 0.2, 0.1, 8.1, 0.2, '#6b625c', 0.12)]),
  ];
};

const garden = (): RoofPart[] => {
  const { floor, e, b0, n, tread } = TERRACE, rise = floor / n, wing = side([WING.e, WING.s], [WING.e, 3.08]), south = side([PAV.a0, PAV.s], [E, PAV.s]), PAVED = '#9b9184';
  for (const [q0, q1] of [[10.9, 9.55], [7.58, 6.23]] as const) SASHES.add(forward(wing.F, 0.03), wing.s(q0), wing.s(q1), floor + 0.12, 3.6, { lights: 2 });
  const d0 = south.s(5.04), d1 = south.s(6.02); LIGHTS.add(forward(south.F, 0.07), d0 + 0.16, d1 - 0.16, 2.3, 3.2);
  const { a0, a1, low, lowB, foot, top, topB } = IRON, flight = (b: number, y: number, to: number, y1: number): RoofPart[] => {
    const m = Math.round((y1 - y) / 0.213), t = (b - to) / (m - 1);
    return [...range(m - 1).map((i) => slab(a0, b - (i + 1) * t - 0.02, a1, b - i * t, y + ((y1 - y) * (i + 1)) / m - 0.05, y + ((y1 - y) * (i + 1)) / m, IRONWORK)), ...[a0 + 0.02, a1 - 0.02].map((a) => hull(IRONWORK, [a - 0.03, b, y], [a + 0.03, b, y], [a - 0.03, b, y + 0.22], [a + 0.03, b, y + 0.22], [a - 0.03, to, y1 - 0.2], [a + 0.03, to, y1 - 0.2], [a - 0.03, to, y1], [a + 0.03, to, y1]))];
  };
  const back = side([E, PAV.s], [E, NE.s]), dr = back.s(-3.2);
  return [
    { type: 'block', outline: ([[WING.e, 3.08], [2.39, 3.08], [PAV.a0, 1.77], [PAV.a0, PAV.s], [6.5, PAV.s], [e, 1.85], [e, WING.s], [WING.e, WING.s]] as AB[]).map(([a, b]) => ab(a, b)), y: 0, height: floor, colour: PAVED },
    ...range(n - 1).map((i) => slab(e - 0.15 + i * tread, b0, e + (i + 1) * tread, WING.s, 0, floor - (i + 1) * rise, i % 2 ? PAVED : '#a39a8d')),
    course([[WING.e, WING.s], [e, WING.s]], floor - 0.14, floor + 0.02, 0.04, STONE),
    ...[[10.9, 9.55], [7.58, 6.23]].flatMap(([q0, q1]) => [...head(wing.F, wing.s(q0!), wing.s(q1!), 3.6, 0.3), ...nearOnly([bar(wing.F, wing.s(q0!) - 0.1, wing.s(q1!) + 0.1, floor, floor + 0.12, 0.12, STONE)])]),
    bar(south.F, d0 - 0.08, d1 + 0.08, floor, 3.5, 0.05, SASH), bar(south.F, d0, d1, floor + 0.04, 3.38, 0.08, '#4d3a33'), ...head(south.F, d0, d1, 3.5, 0.28),
    ...flight(foot, 0, lowB[1], low), slab(a0, lowB[0], a1, lowB[1] + 0.02, low - 0.06, low, IRONWORK), ...flight(lowB[0], low, topB[1], top), slab(a0, topB[0], a1, topB[1] + 0.02, top - 0.06, top, IRONWORK),
    ...[lowB[0] + 0.05, lowB[1] - 0.05].map((b) => prism(sq(a1 - 0.03, b, 0.035), 0, low, IRONWORK)), ...[topB[1], -0.6].map((b) => prism(sq(a1 - 0.03, b, 0.035), 0, b > -1 ? 3 : top, IRONWORK)),
    bar(back.F, dr - 0.52, dr + 0.52, top, 7.4, 0.05, SASH), bar(back.F, dr - 0.44, dr + 0.44, top + 0.02, 7.3, 0.08, '#4d3a33'),
  ];
};

const railings = (): RoofPart[] => {
  const { a0, a1, low, lowB, foot, top, topB } = IRON, { floor, e } = TERRACE;
  return [
    ...fence([[WING.e + 0.05, WING.s - 0.08, floor], [e - 0.05, WING.s - 0.08, floor]], 0.98, IRONWORK),
    ...fence([[a1, foot - 0.02, 0.15], [a1, lowB[1], low], [a1, lowB[0], low], [a1, topB[1], top], [a1, topB[0], top]], 0.95, IRONWORK, { pitch: 0.16, thick: 0.02 }), ...fence([[a0, foot - 0.02, 0.15], [a0, lowB[1], low], [a0, lowB[0] + 0.02, low]], 0.95, IRONWORK, { pitch: 0.16, thick: 0.02 }),
  ];
};

const GREEN = ['#435530', '#4c6037', '#3a4b2a'] as const, LEAFY = '#5f7843', LAWN = '#66793f', SOIL = '#4c3d30', PIER = '#74675a', KERB = '#948b7e';
const streetFence = (): RoofPart[] => {
  const { a, half, base, rail, n, gate, s: end, pier } = FENCE, F = side([a, n], [a, end]).F, at = (b: number): number => b - n, r = 0.013, near: RoofPart[] = [], solid: RoofPart[] = [], lo = base + 0.2, hi = base + 0.68;
  const rod = (p: Pt, q: Pt, k = r): void => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = (-(q[1] - p[1]) / l) * k, v = ((q[0] - p[0]) / l) * k; near.push({ type: 'crystal', colour: IRONWORK, corners: [p, q].flatMap(([x, y]) => [-k, k].flatMap((t) => [F.at3(x + u, t, y + v), F.at3(x - u, t, y - v)])) }); };
  const scroll = (x: number, y: number, g: number, q0: number, q1: number, m = 5): void => { const p = (i: number): Pt => { const q = q0 + ((q1 - q0) * i) / m; return [x + g * Math.cos(q), y + g * Math.sin(q)]; }; for (const i of range(m)) rod(p(i), p(i + 1), 0.011); };
  const cross = (x: number, w: number): void => {
    const y = (lo + hi) / 2, g = 0.085; rod([x - w / 2, lo], [x + w / 2, hi]); rod([x - w / 2, hi], [x + w / 2, lo]); near.push(F.solid([[x - 0.05, y], [x, y - 0.05], [x + 0.05, y], [x, y + 0.05]], -0.025, 0.025, IRONWORK));
    for (const [dx, dy, q] of [[0, 1, -0.5], [0, -1, 0.5], [1, 0, 1], [-1, 0, 0]] as const) scroll(x + dx * 0.19, y + dy * 0.155, g, Math.PI * (q + 0.2), Math.PI * (q + 1.8));
    for (const k of [-1, 1]) { rod([x + (k * w) / 2, base], [x + (k * w) / 2, rail]); scroll(x + k * 0.11, base + 0.1, 0.06, 0, Math.PI, 3); }
  };
  const group = (x: number, tall: boolean): void => {
    for (const d of tall ? [-0.12, -0.06, 0, 0.06, 0.12] : [-0.07, 0, 0.07]) rod([x + d, base], [x + d, rail + (tall ? (d === 0 ? 0.2 : Math.abs(d) > 0.1 ? 0.12 : 0) : d === 0 ? 0.1 : 0)]);
    if (tall) for (const k of [-1, 1]) scroll(x + k * 0.08, rail + 0.12, 0.055, k > 0 ? 0 : Math.PI, k > 0 ? Math.PI * 1.2 : -Math.PI * 0.2, 3);
    else { near.push(F.solid([[x - 0.022, rail + 0.12], [x, rail + 0.08], [x + 0.022, rail + 0.12], [x, rail + 0.24]], -0.012, 0.012, IRONWORK)); rod([x - 0.16, rail + 0.01], [x, rail + 0.07]); rod([x + 0.16, rail + 0.01], [x, rail + 0.07]); }
  };
  const post = (b: number): RoofPart[] => [
    prism(sq(a, b, 0.21), 0, base + 0.02, KERB), prism(sq(a, b, 0.055), base, 1.12, IRONWORK), prism(sq(a, b, 0.2), 1.12, 1.19, IRONWORK),
    ...nearOnly([...[-1, 1].flatMap((i) => [-1, 1].map((j) => prism(sq(a + i * 0.13, b + j * 0.13, 0.026), base, 1.12, IRONWORK))), prism(sq(a, b, 0.165), base, base + 0.06, IRONWORK), prism(sq(a, b, 0.165), 1.04, 1.12, IRONWORK), hull(IRONWORK, ...lift(sq(a, b, 0.1), 1.19), ...lift(sq(a, b, 0.14), 1.28), ...lift(sq(a, b, 0.05), 1.34)), hull(IRONWORK, ...lift(sq(a, b, 0.025), 1.3), [a, b, 1.5])]),
  ];
  const length = (b0: number, b1: number, plan: string): void => {
    solid.push(bar(F, at(b0), at(b1), rail - 0.02, rail + 0.015, 0.02, IRONWORK, -0.02), bar(F, at(b0), at(b1), base + 0.015, base + 0.05, 0.02, IRONWORK, -0.02)); near.push(...[lo, hi].map((y) => bar(F, at(b0), at(b1), y - 0.012, y + 0.012, 0.014, IRONWORK, -0.014)));
    const w = { X: 0.62, i: 0.3, T: 0.4 }, k = (b1 - b0) / [...plan].reduce((t, c) => t + w[c as 'X'], 0); let x = at(b0);
    for (const c of plan) { const l = w[c as 'X'] * k; if (c === 'X') cross(x + l / 2, l); else group(x + l / 2, c === 'T'); x += l; }
  };
  length(n + 0.4, gate[0] - 0.38, 'XiXTXiX'); length(gate[1] + 0.38, end, 'XiXTXiXiXTXiXiXTXiXiXTXiXiXTXi');
  return [
    ...solid, ...nearOnly(near), ...[n + 0.2, gate[0] - 0.19, gate[1] + 0.19].flatMap(post),
    slab(a - half - 0.02, n, a + half + 0.02, gate[0] + 0.02, 0, base, KERB), slab(a - half - 0.02, gate[1] - 0.02, a + half + 0.02, end + 0.02, 0, base, KERB),
    block4(...pier, 0, 1.12, PIER, 'rough-stone', JOINT), prism([[pier[0] - 0.03, pier[1] - 0.04], [pier[2] + 0.04, pier[1] - 0.04], [pier[2] + 0.04, pier[3] + 0.04], [pier[0] - 0.03, pier[3] + 0.04]], 1.12, 1.22, '#8b8172'),
  ];
};
const clump = (a: number, b: number, r: number, h: number, colour: string, foot = 0.04): RoofPart => {
  const wild = (i: number): number => { const v = Math.sin(a * 12.9 + b * 78.2 + i * 37.7) * 43758.5; return 0.9 + (v - Math.floor(v)) * 0.18; };
  return hull(colour, ...([[0, 0.8], [0.4, 1], [0.76, 0.82], [1, 0.42]] as const).flatMap(([y, k], j) => range(7).map((i): P3 => { const q = ((i + j * 0.5) * Math.PI) / 3.5, g = r * k * wild(i + j * 7); return [a + g * Math.cos(q), b + g * Math.sin(q), foot + h * y * (0.94 + 0.06 * wild(i + 40))]; })));
};
const frontGarden = (): RoofPart[] => {
  const flat = (outline: readonly AB[], height: number, colour: string): RoofPart => ({ type: 'block', outline: outline.map(([a, b]) => ab(a, b)), y: 0, height, colour });
  const shrub = (a: number, b: number, r: number, h: number): RoofPart[] => [clump(a, b, r * 0.86, h * 0.9, GREEN[0]), ...nearOnly(range(9).map((i) => { const q = i * 2.4 + a, g = r * (0.35 + 0.35 * ((i * 0.37) % 1)); return clump(a + g * Math.cos(q), b + g * Math.sin(q), r * 0.42, h * 0.42, GREEN[i % 3]!, 0.04 + h * (0.12 + 0.052 * i)); }))];
  return [
    ...LAWNS.map((q) => flat(q, 0.05, LAWN)), ...BEDS.map((q) => flat(q, 0.08, SOIL)),
    ...shrub(-11.95, 2.7, 0.72, 1.5), ...shrub(-10.35, 4.95, 0.78, 1.65), ...shrub(-9.75, 6.75, 0.7, 1.45),
    ...range(6).map((i) => clump(-9.35 + (i % 2) * 0.35 + (i > 3 ? 0.55 : 0), 7.75 + i * 0.66, 0.62, 0.36, GREEN[(i + 1) % 3]!)),
    ...nearOnly([...range(7).map((i) => clump(-12.9 + (i % 2) * 0.2, -3.05 + i * 0.68, 0.36, 0.38, i % 3 ? LEAFY : GREEN[1])), ...range(4).map((i) => clump(-11.5 - (i % 2) * 0.5, -9 + i * 0.62, 0.36, 0.4, i % 2 ? LEAFY : GREEN[1])), ...range(4).map((i) => clump(-12.75, -8.9 + i * 0.6, 0.3, 0.3, GREEN[1])), ...range(6).map((i) => clump(-10.05, 7.6 + i * 0.66, 0.34, 0.26, i % 2 ? GREEN[1] : LEAFY))]),
  ];
};

const signs = (): RoofPart[] => {
  const { F, s } = side([M, PORCH.s], [M, 3.13]), b = s(1.86), B = side([SIGN.a, SIGN.b0], [SIGN.a, SIGN.b1]).F, L = B.length, NAVY = '#1f2d4d', text = (y: number, t: string, h: number): RoofPart[] => lettering(B, 0.16, y, h, t, '#2c3a5e', { t: 0.02, deep: 0.05, bold: 0.24 }).flatMap((q) => nearOnly([q]));
  return [
    bar(F, b, b + 0.98, 2.5, 4.05, 0.06, '#d9dad3'), ...nearOnly([[0.03, 0.44, 3.36, 4.02, NAVY], [0.46, 0.7, 3.36, 4.02, '#b99a3a'], [0.72, 0.95, 3.7, 4.02, '#5d6064'], [0.72, 0.95, 3.36, 3.68, '#8b8d8d'], [0.03, 0.44, 3, 3.34, '#77797a'], [0.46, 0.95, 2.78, 3.34, '#3f9db5'], [0.03, 0.44, 2.53, 2.98, '#a88f3c'], [0.46, 0.95, 2.53, 2.76, NAVY]].map(([u0, u1, y0, y1, c]) => bar(F, b + (u0 as number), b + (u1 as number), y0 as number, y1 as number, 0.075, c as string))),
    ...nearOnly([0.03, L - 0.03].map((u) => prism(round(SIGN.a, SIGN.b0 + u, 0.16, 8), 0, 0.12, KERB))),
    bar(B, 0.06, L - 0.06, 0.42, 1.86, 0.03, '#d5d8d6', -0.03), ...[0.03, L - 0.03].map((u) => bar(B, u - 0.04, u + 0.04, 0, 1.72, 0.05, '#7f8587', -0.05)), ...nearOnly([[0.56, 0.6], [1.5, 1.54]].map(([y0, y1]) => bar(B, 0, L, y0!, y1!, 0.05, '#7f8587'))),
    ...text(1.62, 'TORONTO', 0.135), ...nearOnly([[1.13, 0.36, 0.62, 0.66, 0.8], [0.99, 0.2, 0.56, 0.6, 0.95], [0.85, 0.16, 0.3, 0.34, 0.62], [0.85, 0.66, 0.98, 0.98, 1], [0.66, 0.24, 0.4, 0.45, 0.9]].flatMap(([y, ...u]) => [[u[0]!, u[1]!], [u[2]!, u[3]!]].map(([p, q]) => bar(B, p!, q!, y!, y! + 0.055, 0.045, '#46547a')))),
  ];
};

const parts: RoofPart[] = [
  ...belts(), ...windows(), ...porch(), ...oriel(), ...streetGable(), ...roofs(), ...sideGables(), ...gableBay(),
  ...dormer(-0.3, 1, -1.3, 0.8, 1.08, 9.6, 10.95, 12.42, -3.8), ...dormer(4.1, 1, -1.3, 0.8, 1.08, 9.6, 10.95, 12.42, -3.8), ...dormer(RP, 1, 0.45, 1.15, 1.5, 10.05, 11.4, 12.95, -2.1),
  ...dormer(5.65, -1, -8.7, 0.95, 1.28, 9.8, 11.25, 12.72, -6.2), ...dormer(9.1, -1, -8.7, 1.2, 1.6, 9.8, 11.1, 12.6, -6.3),
  ...chimneys(), ...parapets(), ...drive(), ...garden(), ...signs(),
];
export default {
  osm: 'w22372217',
  name: 'Centre for Industrial Relations and Human Resources',
  style: 'blank', wall: BRICK, roof: FLAT, trim: STONE, glass: GLASS, surface: 'brick', mortar: MORTAR,
  roofParts: [...finely(parts), ...railings(), ...streetFence(), ...frontGarden(), ...SASHES.parts(), ...LIGHTS.parts(), ...PANES.map(({ dir, faces }): RoofPart => ({ type: 'scoreLines', faces, dir, pitch: dir === 'ribs' ? 0.19 : 0.23, width: 0.022, out: 0.014, colour: SASH }))],
} satisfies BuildingProfile;
