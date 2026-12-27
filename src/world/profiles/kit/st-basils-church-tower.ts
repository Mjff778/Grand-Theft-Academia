import type { RoofPart } from '../../appearance/profile.ts';
import { nearOnly } from './near-only.ts';
import { bar, box, disc, forward, range } from './newman-centre-pieces.ts';
import { ab, PORCH, side, SPIRE, spireAt, STEPS, TOWER, type AB } from './st-basils-church-plan.ts';
import { arch, archRing, BASE, BRICK, brick, BRICK2, buttress, COPPER, COPPER2, cross, fence, foot, GLASS, halfAt, hull, IRON, lancet, lines, LOUVRE, MORTAR, OAK, PINK, pipe, rake, REVEAL, SEAM, SLAT, slab, slates, sloped, spandrels, STEP, STONE, string, STRING, strokes, WHITE } from './st-basils-church-stone.ts';
import { corbels, type Face } from './stonework.ts';

const T = TOWER, L = T.e - T.w, M = L / 2, P = PORCH, W = 0.9;
const FS = side([T.w, T.s], [T.e, T.s]), FE = side([T.e, T.s], [T.e, T.n]), FN = side([T.e, T.n], [T.w, T.n]), FW = side([T.w, T.n], [T.w, T.s]);
const clasp = (p: AB, u: AB, v: AB, d: number, y0: number, y1: number, w = W): RoofPart => {
  const at = (x: number, z: number): AB => [p[0] + u[0] * x - v[0] * z, p[1] + u[1] * x - v[1] * z];
  const path = d > 0 ? [at(-w, -0.02), at(-w, d), at(d, d), at(d, -w), at(-0.02, -w)] : [at(-w, 0), at(0, 0), at(0, -w)];
  return { type: 'wallCourse', path: path.map(([a, b]) => ab(a, b)), y: y0, height: y1 - y0, depth: 0.28, colour: BRICK, surface: 'brick', mortar: MORTAR };
};
const CORNERS = [[[T.e, T.s], [1, 0], [0, -1]], [[T.e, T.n], [0, -1], [-1, 0]], [[T.w, T.n], [-1, 0], [0, 1]], [[T.w, T.s], [0, 1], [1, 0]]] as const satisfies readonly (readonly [AB, AB, AB])[];
const belfry = (F: Face, o: { arcade: boolean }): RoofPart[] => {
  const I = forward(F, -T.in);
  const opening = (s: number): RoofPart[] => {
    const w = 0.4, sill = 14.72, apex = 19.15, rise = 0.95, y = apex - rise;
    return [
      I.solid([...arch(s, w + 0.03, y, rise + 0.03, 0, 3), [s + w + 0.03, sill], [s - w - 0.03, sill]], -0.05, 0.03, LOUVRE),
      lines(I, box(s - w, s + w, sill, y - 0.05), 0.03, 'courses', 0.24, 0.1, SLAT),
      ...nearOnly([...archRing(I, s, w, y, rise, 0.12, -0.02, 0.15, REVEAL, 3), ...archRing(I, s, w + 0.12, y, rise + 0.15, 0.13, -0.02, 0.2, STONE, 3),
        ...[-1, 1].map((k) => bar(I, s + k * (w + 0.06) - 0.06, s + k * (w + 0.06) + 0.06, sill, y, 0.15, REVEAL)),
        ...strokes(I, disc(s, y + 0.36, 0.2, 8).concat([[s + 0.2, y + 0.36]]), 0.07, 0.02, 0.12, STONE), ...strokes(I, arch(s, w - 0.03, y - 0.42, 0.5, 0, 3), 0.07, 0.02, 0.12, STONE),
      ]),
    ];
  };
  return [
    ...[-0.65, 0.65].flatMap((d) => opening(M + d)), sloped(I, W, L - W, 14.36, 0.28, 14.72, 0.05, STRING, 0.12),
    brick(F, W - 0.02, L - W + 0.02, 20.5, T.top, 0, 0.24), ...corbels(I, W + 0.12, L - W - 0.12, 20.16, 0.34, 0.17, 0.22, 0.4, BRICK2),
    F.solid(box(-0.09, L + 0.09, 21.42, 21.68), -0.2, 0.09, BRICK2), F.solid(box(-0.2, L + 0.2, 21.68, 22.02), -0.2, 0.2, '#b5a383'), ...nearOnly([F.solid(box(-0.14, L + 0.14, 21.58, 21.7), -0.2, 0.14, REVEAL)]),
    ...(o.arcade ? [
      ...range(4).flatMap((i): RoofPart[] => { const s = M + (i - 1.5) * 0.81, glazed = i === 1 || i === 2; return glazed ? lancet(I, s, 0.21, 11.64, 13.2, { sill: false, order: false, leads: false }) : nearOnly([I.solid([...arch(s, 0.21, 12.76, 0.44, 0, 2), [s + 0.21, 11.64], [s - 0.21, 11.64]], -0.05, 0.02, BRICK2), ...archRing(I, s, 0.21, 12.76, 0.44, 0.09, -0.02, 0.1, REVEAL, 2)]); }),
      ...nearOnly(range(4).flatMap((i) => archRing(I, M + (i - 1.5) * 0.81, 0.3, 12.76, 0.56, 0.08, -0.02, 0.14, BRICK2, 2))), string(I, W, L - W, 13.98, 0.16),
    ] : []),
    sloped(F, 0.4, L - 0.4, 11.12, 0.06, 11.62, -T.in, STONE, 0.1),
  ];
};
const caps = (F: Face, top: number, out: number, next: number): RoofPart[] => [sloped(F, -out - 0.05, W + 0.04, top - 0.05, out + 0.05, top + 0.45, next, STONE, 0.1), sloped(F, L - W - 0.04, L + out + 0.05, top - 0.05, out + 0.05, top + 0.45, next, STONE, 0.1)];
export const tower = (): RoofPart[] => {
  const S = FS.F, s = FS.s, E = FE.F;
  return [
    ...[FS, FE, FN, FW].flatMap((q, i) => [...belfry(q.F, { arcade: i < 3 }), ...caps(q.F, 17.55, 0.34, 0)]),
    ...CORNERS.flatMap(([p, u, v]) => [clasp(p, u, v, 0, T.low, T.top), clasp(p, u, v, 0.34, T.low - 0.1, 17.55)]),
    ...buttress(S, 4.66, 0.56, [[11.1, 0.62], [6.05, 0.95], [2.45, 1.02]]), ...buttress(E, 0.44, 0.46, [[11.1, 0.5]], { from: P.piers.top }), ...buttress(E, L - 0.44, 0.46, [[11.1, 0.5]], { from: P.piers.top }),
    ...lancet(S, s(2.75), 0.27, 7.66, 9.7, { hood: true }), ...lancet(S, s(2.75), 0.31, 4.46, 6.0, { hood: true }), string(S, s(1.3), s(4.35), 7.32), bar(S, s(2.75) - 0.26, s(2.75) + 0.26, 0.42, 2.1, 0.04, GLASS), bar(S, s(2.75) - 0.42, s(2.75) + 0.42, 2.1, 2.42, 0.06, STONE),
    foot(S, s(1.25), L), ...pipe(S, s(1.42), 0, 12.6, 0.2),
    brick(E, M - 1.6, M + 1.6, 6.9, T.low, 0.012, 0.67), brick(E, T.in, L - T.in, T.low - 0.1, T.top, -T.in, T.e - T.in - P.door + 0.02),
    ...spire(),
  ];
};

const spire = (): RoofPart[] => {
  const { a, b, tip } = SPIRE, y0 = T.eaves, oct = (y: number): (readonly [number, number, number])[] => { const r = spireAt(y) / Math.cos(Math.PI / 8); return range(8).map((i) => [a + r * Math.cos((Math.PI * (i + 0.5)) / 4), b + r * Math.sin((Math.PI * (i + 0.5)) / 4), y] as const); };
  const lo = oct(y0 + 0.5), hi = oct(tip), K = forward(FS.F, -(T.s - b)), m = M, bronze = '#3f3a35';
  const lucarne = (F: Face): RoofPart[] => {
    const w = 0.72, f = 0.02, back = (y: number): number => spireAt(y) - M;
    return [
      F.solid(box(m - w, m + w, y0 - 0.05, 24.95), -1.0, f, BRICK),
      { type: 'crystal', colour: COPPER, corners: [...[-1, 1].flatMap((k) => [F.at3(m + k * (w + 0.1), f + 0.1, 24.86), F.at3(m + k * (w + 0.1), f + 0.1, 25.0), F.at3(m + k * (w + 0.1), back(25) - 0.3, 24.86), F.at3(m + k * (w + 0.02), back(25.4) - 0.2, 25.4)]), F.at3(m - 0.06, back(28.4) + 0.03, 28.4), F.at3(m + 0.06, back(28.4) + 0.03, 28.4), F.at3(m, back(28.4) - 0.4, 28.2)] },
      F.solid([...arch(m, 0.27, 23.75, 0.55, 0, 3), [m + 0.27, 22.45], [m - 0.27, 22.45]], -0.05, f + 0.03, LOUVRE), lines(F, box(m - 0.26, m + 0.26, 22.45, 23.75), f + 0.03, 'courses', 0.2, 0.08, SLAT), ...nearOnly([...archRing(F, m, 0.27, 23.75, 0.55, 0.12, 0, f + 0.09, BRICK2, 3), bar(F, m - 0.39, m - 0.27, 22.45, 23.75, f + 0.09, BRICK2), bar(F, m + 0.27, m + 0.39, 22.45, 23.75, f + 0.09, BRICK2)]),
      { type: 'crystal', colour: LOUVRE, corners: [-0.36, 0.36].flatMap((k) => [F.at3(m + k, back(33.45) + 0.12, 33.45), F.at3(m + k, back(34.55) + 0.2, 34.55), F.at3(m + k, back(33.45) - 0.3, 33.45), F.at3(m + k, back(34.55) - 0.3, 34.55)]) },
      ...nearOnly([{ type: 'crystal', colour: COPPER2, corners: [-0.42, 0.42].flatMap((k) => [F.at3(m + k, back(34.55) + 0.28, 34.5), F.at3(m + k, back(34.55) - 0.2, 34.5), F.at3(m + k, back(35.0), 35.0)]) }, ...range(4).map((i): RoofPart => ({ type: 'crystal', colour: SLAT, corners: [-0.34, 0.34].flatMap((k) => { const y = 33.58 + i * 0.24, t = back(33.45) + 0.12 + i * 0.02; return [F.at3(m + k, t - 0.02, y), F.at3(m + k, t + 0.05, y), F.at3(m + k, t - 0.02, y + 0.09), F.at3(m + k, t + 0.05, y + 0.09)]; }) }))]),
    ];
  };
  return [
    ...[FS, FE, FN, FW].flatMap(({ F }) => [-1, 1].map((k): RoofPart => ({ type: 'crystal', colour: COPPER, corners: [[0.76, 0.76], [M + 0.36, M]].flatMap(([p, q]) => [F.at3(m + k * p!, 0.36, y0 - 0.1), F.at3(m + k * p!, 0.36, y0 + 0.02), F.at3(m + k * q!, -0.06, y0 + 0.62), F.at3(m + k * q!, -0.6, y0 + 0.62), F.at3(m + k * q!, -0.6, y0 - 0.1)]) }))),
    hull(COPPER, ...lo, ...hi),
    ...([[1, 1], [1, -1], [-1, -1], [-1, 1]] as const).flatMap(([p, q]) => { const h = M - 0.03, i = spireAt(24.6) * Math.SQRT1_2 + 0.28, k = spireAt(28) * Math.SQRT1_2, r = (y: number): number => spireAt(y) * Math.tan(Math.PI / 8), at = (x: number, z: number, y: number): readonly [number, number, number] => [a + p * x, b + q * z, y], y1 = y0 + 0.5; return [
      hull(COPPER, at(h, h, y1), at(h, r(y1), y1), at(r(y1), h, y1), at(1, 1, y1), at(i, i, 24.6), at(spireAt(24.6), r(24.6), 24.6), at(r(24.6), spireAt(24.6), 24.6), at(1, 1, 24.6)),
      hull(COPPER, at(i, i, 24.6), at(spireAt(24.6), r(24.6), 24.6), at(r(24.6), spireAt(24.6), 24.6), at(1, 1, 24.6), at(k, k, 28), at(k - 0.3, k - 0.3, 27.6)),
    ]; }),
    slates(range(8).map((i) => [lo[i]!, lo[(i + 1) % 8]!, hi[(i + 1) % 8]!, hi[i]!]), 0.56, SEAM, { dir: 'ribs', width: 0.045, out: 0.02 }), slates(range(8).map((i) => [lo[i]!, lo[(i + 1) % 8]!, hi[(i + 1) % 8]!, hi[i]!]), 1.9, SEAM, { width: 0.035, out: 0.018 }),
    ...[FS, FE, FN, FW].flatMap((q) => lucarne(q.F)),
    ...[[44.3, 0.2, 44.6, 0.33], [44.6, 0.33, 44.95, 0.12]].map(([v0, r0, v1, r1]) => hull(bronze, ...range(6).flatMap((i) => { const q = (Math.PI * i) / 3; return [[a + r0! * Math.cos(q), b + r0! * Math.sin(q), v0!], [a + r1! * Math.cos(q), b + r1! * Math.sin(q), v1!]] as const; }))),
    K.solid([[m - 0.09, 44.85], [m + 0.09, 44.85], [m + 0.07, 47.7], [m + 0.17, 48.3], [m - 0.17, 48.3], [m - 0.07, 47.7]], -0.08, 0.08, bronze), ...[-1, 1].map((k) => K.solid([[m, 46.93], [m, 47.09], [m + k * 0.62, 47.1], [m + k * 0.98, 47.2], [m + k * 0.98, 46.82], [m + k * 0.62, 46.92]], -0.08, 0.08, bronze)),
    ...strokes(K, disc(m, 47.0, 0.5, 12).concat([[m + 0.5, 47.0]]), 0.1, -0.06, 0.06, bronze),
  ];
};

const G = side([P.a, T.s], [P.a, T.n]);
export const porch = (): RoofPart[] => {
  const { F, s } = G, c = s(P.b), rise = 2.72, apex = P.spring + rise, hole = (y: number): number => (y < apex ? halfAt(y, P.half, P.spring, rise) : 0), edge = (y: number): number => Math.min(1.72, ((P.peak - y) * 1.74) / (P.peak - P.foot));
  const orders = 4, step = (P.half - P.inner) / orders, back = P.door - P.a, D = forward(F, back), O = 0.96, over = arch(c, P.inner, P.spring, rise * 0.76, 0, 4);
  return [
    ...spandrels(F, c, P.spring, P.foot, () => P.half + 0.14, hole, { thick: 0.5, step: 0.26 }), ...spandrels(F, c, P.foot, P.peak, edge, hole, { thick: 0.5, step: 0.24 }), ...rake(F, [[c - 1.86, P.foot - 0.1], [c, P.peak], [c + 1.86, P.foot - 0.1]], 0.5), ...cross(F, c, P.peak + 0.08, 0.72, -0.2),
    ...nearOnly([F.solid(disc(c, 7.72, 0.21, 8), -0.05, 0.03, REVEAL), ...strokes(F, disc(c, 7.72, 0.25, 10).concat([[c + 0.25, 7.72]]), 0.09, -0.02, 0.09, STONE)]),
    ...[-1, 1].map((k) => hull(COPPER2, [P.a - 0.45, P.b, 8.42], [T.e - 0.05, P.b, 8.42], [P.a - 0.45, P.b + k * 1.75, 6.05], [T.e - 0.05, P.b + k * 1.75, 6.05], [P.a - 0.45, P.b, 8.2], [T.e - 0.05, P.b, 8.2], [P.a - 0.45, P.b + k * 1.75, 5.85], [T.e - 0.05, P.b + k * 1.75, 5.85])),
    ...range(orders).flatMap((i): RoofPart[] => { const w = P.half - (i + 1) * step, t1 = 0.04 - 0.2 * i, col = i % 2 ? REVEAL : STONE; return [...nearOnly(archRing(F, c, w, P.spring, rise - (i + 1) * step * 1.25, step + 0.05, t1 - 0.4, t1, col, 5)), ...[-1, 1].map((k) => bar(F, Math.min(c + k * w, c + k * (w + step + 0.05)), Math.max(c + k * w, c + k * (w + step + 0.05)), 0, P.spring, t1, col, t1 - 0.4))]; }),
    ...nearOnly([...archRing(F, c, P.half + 0.02, P.spring, rise + 0.03, 0.12, -0.02, 0.16, STRING, 6), ...[-1, 1].map((k) => bar(F, c + k * (P.half + 0.08) - 0.12, c + k * (P.half + 0.08) + 0.12, P.spring - 0.14, P.spring + 0.05, 0.19, STRING))]),
    ...nearOnly([-1, 1].flatMap((k) => [[1.5, 0.12], [1.24, -0.22]].flatMap(([d, t]) => { const x = c + k * d!; return [F.solid(box(x - 0.15, x + 0.15, P.floor, 1.95), t! - 0.28, t! + 0.02, STONE), hull(PINK, ...range(6).flatMap((i) => { const q = (Math.PI * i) / 3, r = 0.1, pa = P.a + t! - 0.13 + r * Math.cos(q), pb = P.b - k * d! + r * Math.sin(q); return [[pa, pb, 1.95], [pa, pb, 3.98]] as const; })), F.solid([[x - 0.11, 3.95], [x + 0.11, 3.95], [x + 0.18, 4.27], [x - 0.18, 4.27]], t! - 0.3, t! + 0.06, STRING)]; }))),
    ...[-1, 1].map((k) => bar(F, Math.min(c + k * P.inner, c + k * 1.3), Math.max(c + k * P.inner, c + k * 1.3), 0, P.spring, -0.6, REVEAL, back - 0.02)), ...range(8).map((i): RoofPart => { const p = over[i]!, q = over[i + 1]!; return { type: 'crystal', colour: REVEAL, corners: [back - 0.02, -0.7].flatMap((t) => [F.at3(p[0], t, p[1]), F.at3(q[0], t, q[1]), F.at3(q[0], t, apex + 0.2), F.at3(p[0], t, apex + 0.2)]) }; }),
    { ...D.solid([...arch(c, O + 0.04, P.spring, 1.75, 0, 4), [c + O + 0.04, 4.02], [c - O - 0.04, 4.02]], -0.05, 0.04, OAK), glass: '#2b3340', bands: [{ from: D.at3(c, 0.04, 4.02), to: D.at3(c, 0.04, 6), width: 2 * O }] },
    bar(D, c - O - 0.12, c + O + 0.12, P.floor, 4.06, 0.09, OAK), ...nearOnly(archRing(D, c, O, P.spring, 1.72, 0.14, -0.02, 0.2, OAK, 4)),
    ...nearOnly([
      ...range(10).flatMap((i) => { const y = P.floor + 0.12 + i * 0.32, h = 0.72; return y + h < 4 ? [-1, 1].flatMap((k) => strokes(D, [[c + k * (O - 0.05), y + h], [c + k * 0.05, y]], 0.022, 0.08, 0.102, '#4b2d18')) : []; }),
      bar(D, c - 0.02, c + 0.02, P.floor, 4.05, 0.12, '#3a2212'), bar(D, c - O - 0.12, c + O + 0.12, 4.0, 4.2, 0.2, OAK), ...[-1, 1].flatMap((k) => [...[1.75, 3.55].flatMap((y) => [bar(D, Math.min(c + k * O, c + k * 0.35), Math.max(c + k * O, c + k * 0.35), y - 0.03, y + 0.03, 0.13, IRON), ...strokes(D, disc(c + k * 0.55, y, 0.14, 6), 0.035, 0.08, 0.13, IRON)]), bar(D, c + k * 0.1 - 0.025, c + k * 0.1 + 0.025, 2.25, 2.65, 0.17, IRON)]),
      ...strokes(D, disc(c, 5.12, 0.34, 10).concat([[c + 0.34, 5.12]]), 0.07, 0.06, 0.17, OAK), ...[-1, 1].flatMap((k) => strokes(D, arch(c + k * O * 0.5, O * 0.46, 4.3, 0.5, 0, 3), 0.07, 0.06, 0.17, OAK)),
    ]),
    ...piers(F, s), ...steps(),
  ];
};
const piers = (F: Face, s: (b: number) => number): RoofPart[] => [-1, 1].flatMap((k): RoofPart[] => {
  const b = P.b + k * (P.piers.in + P.piers.out) / 2, x = s(b), h = (P.piers.out - P.piers.in) / 2, top = P.piers.top, left = k > 0;
  const band = (y0: number, y1: number, colour: string, out = 0.075): RoofPart => bar(F, x - 0.31, x + 0.31, y0, y1, out, colour, 0.02), n = 4;
  const colours = left ? ['#d98a2b', WHITE, '#b3262c', WHITE, '#1f4a38', WHITE] : ['#d98a2b', WHITE, '#1f4a38', WHITE, '#b3262c', WHITE], levels = [2.95, 3.5, 3.78, 4.55, 4.82, 5.62, 5.86];
  return [
    F.solid(box(x - h - 0.08, x + h + 0.08, top - 0.05, top + 0.12), -0.75, 0.1, STONE), F.solid([[x - h - 0.02, top + 0.1], [x + h + 0.02, top + 0.1], [x, top + 0.95]], -0.12, 0.05, STONE), F.solid([[x - h - 0.06, top + 0.1], [x + h + 0.06, top + 0.1], [x, top + 0.92]], -0.72, -0.1, COPPER2),
    ...colours.map((col, i) => (col === WHITE ? null : band(levels[i]!, levels[i + 1]!, col))).filter((p): p is RoofPart => p !== null),
    ...nearOnly([
      ...colours.flatMap((col, i) => (col === WHITE ? [band(levels[i]!, levels[i + 1]!, col), bar(F, x - 0.24, x + 0.24, (levels[i]! + levels[i + 1]!) / 2 - 0.04, (levels[i]! + levels[i + 1]!) / 2 + 0.05, 0.08, '#8f8d86', 0.02)] : [])), bar(F, x - 0.35, x + 0.35, 5.86, 5.9, 0.12, IRON), bar(F, x - 0.33, x + 0.33, 2.9, 2.95, 0.1, IRON),
      ...range(n).map((i) => bar(F, x - 0.22, x + 0.22, 3.03 + i * 0.11, 3.07 + i * 0.11, 0.08, '#9c5f18', 0.02)),
      ...(left ? [F.solid([[x - 0.15, 5.42], [x + 0.15, 5.42], [x + 0.06, 5.2], [x - 0.06, 5.2]], 0.02, 0.085, '#d9b13a'), bar(F, x - 0.02, x + 0.02, 5.02, 5.22, 0.085, '#d9b13a', 0.02), F.solid([[x - 0.12, 4.95], [x + 0.12, 4.95], [x + 0.03, 5.05], [x - 0.03, 5.05]], 0.02, 0.085, '#d9b13a'), ...[-1, 1].map((q) => F.solid([[x, 3.98], [x + q * 0.21, 4.06], [x + q * 0.21, 4.36], [x, 4.28]], 0.02, 0.085, WHITE))]
        : [...strokes(F, disc(x, 5.22, 0.2, 10).concat([[x + 0.2, 5.22]]), 0.06, 0.02, 0.085, '#22335a'), bar(F, x - 0.03, x + 0.03, 5.08, 5.36, 0.085, '#22335a', 0.02), bar(F, x - 0.035, x + 0.035, 3.9, 4.42, 0.085, '#d9b13a', 0.02), bar(F, x - 0.15, x + 0.15, 4.18, 4.25, 0.085, '#d9b13a', 0.02)]),
    ]),
    F.solid(box(x - h - 0.05, x + h + 0.05, 0, 0.6), -0.6, 0.08, BASE), sloped(F, x - h - 0.05, x + h + 0.05, 2.38, 0.07, 2.56, 0, STRING, 0.06, -0.6),
  ];
});
const steps = (): RoofPart[] => {
  const { F, s } = G, x = s(P.b) - 0.95, bronze = '#2a2c2c';
  return [
    slab(P.door, P.b - 1.6, P.land, P.b + 1.6, 0, P.floor, STEP), ...nearOnly(STEPS.map(({ y, a, half }) => slab(P.door + 0.4, P.b - half, a, P.b + half, 0, y, STEP))), ...nearOnly([{ y: P.floor, a: P.land, half: 1.3 }, ...STEPS].map(({ y, a, half }) => slab(a - 0.03, P.b - half, a + 0.05, P.b + half, y - 0.05, y + 0.004, '#a9a18f'))),
    ...[-1, 1].flatMap((k) => { const b0 = P.b + k * 1.34, b1 = P.b + k * 1.9, lo = Math.min(b0, b1), hi = Math.max(b0, b1), a1 = STEPS[4]!.a - 0.05; return [slab(P.a, lo, a1, hi, 0, 1.12, BASE), hull(STONE, [P.a, lo - 0.05, 1.12], [P.a, hi + 0.05, 1.12], [a1 + 0.06, lo - 0.05, 1.12], [a1 + 0.06, hi + 0.05, 1.12], [P.a, lo - 0.05, 1.42], [P.a, hi + 0.05, 1.42], [a1 - 0.3, lo + 0.08, 1.42], [a1 - 0.3, hi - 0.08, 1.42], [a1 + 0.06, lo - 0.05, 1.2], [a1 + 0.06, hi + 0.05, 1.2])]; }),
    ...[-1, 1].flatMap((k) => fence([[P.land - 0.45, P.b + k * 1.12, P.floor], [P.land + 0.05, P.b + k * 1.12, P.floor], [STEPS[6]!.a - 0.1, P.b + k * 1.12, STEPS[6]!.y]], 0.95, IRON, { foot: 0.14 })),
    ...nearOnly([bar(F, x + 0.28, x + 0.34, 6.5, 6.55, 0.55, IRON), F.solid(box(x + 0.18, x + 0.44, 5.72, 6.25), 0.32, 0.58, '#e6dfc9'), F.solid([[x + 0.14, 6.25], [x + 0.48, 6.25], [x + 0.31, 6.52]], 0.28, 0.62, bronze), F.solid(box(x + 0.15, x + 0.47, 5.64, 5.73), 0.3, 0.6, bronze)]),
  ];
};
