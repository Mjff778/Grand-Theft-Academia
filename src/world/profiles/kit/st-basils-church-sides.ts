import type { RoofPart } from '../../appearance/profile.ts';
import { nearOnly } from './near-only.ts';
import { bar, box, disc, forward, joinery, range, type Pt } from './newman-centre-pieces.ts';
import { BAY, BLOCK, BUTTRESSES, LOW, NAVE, NORTH, RAMP, RANGE, roofAt, side, SIDE, TOWER, type Side } from './st-basils-church-plan.ts';
import { arch, archRing, BASE, brick, BRICK2, buttress, COPPER2, cross, eaves, foot, GLASS, hull, IRON, lancet, LEAD, lines, LOUVRE, MORTAR, OAK, pair, PIPE, pipe, pitched, prism, rake, REVEAL, SLAT, SLATE, SLATE2, slab, slates, sloped, spandrels, STONE, string, strokes, WOOD, fence } from './st-basils-church-stone.ts';
import type { Face } from './stonework.ts';

const N = NAVE, C = N.c, K = N.kink, E = N.eaves;
const cellar = (F: Face, s: number, w: number, y0: number, y1: number, o: { lintel?: boolean; lights?: number } = {}): RoofPart[] => {
  const h = 0.22, frame = '#8b8d88', n = o.lights ?? 2, top: Pt[] = [[s - w / 2, y1 - h], [s - w * 0.28, y1 - h * 0.25], [s, y1], [s + w * 0.28, y1 - h * 0.25], [s + w / 2, y1 - h]];
  return [
    { type: 'stripWindows', windows: [{ left: F.at(s - w / 2, 0), right: F.at(s + w / 2, 0), y: y0, height: y1 - y0 - 0.04 }], bar: 0.06, deep: 0.1, out: 0.06, glass: GLASS, colour: frame },
    ...nearOnly([
      ...range(4).filter((i) => i === 0 || i === 3).map((i) => F.solid([top[i]!, top[i + 1]!, [i ? s + w / 2 : s - w / 2, y1 + 0.02]], -0.02, 0.105, o.lintel ? STONE : BRICK2)),
      ...(o.lintel ? [] : strokes(F, top, 0.2, -0.02, 0.07, BRICK2)), bar(F, s - w / 2 - 0.05, s - w / 2 + 0.05, y0, y1 - h, 0.13, REVEAL), bar(F, s + w / 2 - 0.05, s + w / 2 + 0.05, y0, y1 - h, 0.13, REVEAL), bar(F, s - w / 2 - 0.1, s + w / 2 + 0.1, y0 - 0.12, y0, 0.12, STONE),
      ...range(n - 1).map((i) => bar(F, s - w / 2 + ((i + 1) * w) / n - 0.04, s - w / 2 + ((i + 1) * w) / n + 0.04, y0, y1 - 0.02, 0.12, frame)), bar(F, s - w / 2, s + w / 2, y0 + (y1 - y0) * 0.52, y0 + (y1 - y0) * 0.52 + 0.06, 0.12, frame),
      ...range(3).map((i) => bar(F, s - w / 2, s + w / 2, y0 + 0.3 + i * 0.5, y0 + 0.325 + i * 0.5, 0.17, IRON, 0.145)), ...range(Math.round(w / 0.28)).map((i) => bar(F, s - w / 2 + 0.14 + i * 0.28 - 0.012, s - w / 2 + 0.14 + i * 0.28 + 0.012, y0 + 0.05, y1 - 0.25, 0.17, IRON, 0.145)),
    ]),
  ];
};

export const roof = (): RoofPart[] => {
  const b0 = N.n + 0.4, b1 = 25.55, q = (d: number, b: number, k: 1 | -1): readonly [number, number, number] => [C + k * d, b, roofAt(d)];
  const flat = (k: 1 | -1, to: number): RoofPart[] => { const f = [q(K.half, b0, k), q(K.half, to, k), q(E.half, to, k), q(E.half, b0, k)]; return [hull(SLATE, ...f, ...f.map(([a, b, y]) => [a, b, y - 0.22] as const)), slates([f], 0.24, SLATE2)]; };
  return [
    hull(SLATE, [C, b0, N.ridge], [C, b1, N.ridge], ...([-1, 1] as const).flatMap((k) => [[C + k * K.half, b0, K.y], [C + k * K.half, b1, K.y]] as const)),
    ...([-1, 1] as const).map((k) => slates([[q(0, b0, k), q(0, k > 0 ? TOWER.n : b1, k), q(K.half, k > 0 ? TOWER.n : b1, k), q(K.half, b0, k)]], 0.24, SLATE2)), ...flat(-1, BAY.c), ...flat(1, TOWER.n + 0.05),
    hull(SLATE2, [C - 0.12, b0, 18.42], [C + 0.12, b0, 18.42], [C, b0, 18.62], [C - 0.12, b1, 18.42], [C + 0.12, b1, 18.42], [C, b1, 18.62]),
    ...([[-1, 13.8], [-1, 5.2], [-1, -3.8], [-1, -12.4], [1, 14.2], [1, -12.4]] as const).flatMap(([k, b]): RoofPart[] => {
      const w = 0.72, d = 5.05, p = (u: number): number => C + k * u, F = (k < 0 ? side([p(d), b - w], [p(d), b + w]) : side([p(d), b + w], [p(d), b - w])).F, m = F.length / 2, foot0 = roofAt(d) - 0.15, eave = 13.05, top = 14.75, back = (y: number): number => ((N.ridge - y) * K.half) / (N.ridge - K.y);
      return [
        hull(WOOD, ...([[b - w, foot0], [b + w, foot0], [b + w, eave], [b - w, eave], [b, top - 0.18]] as const).flatMap(([x, y]) => [[p(d), x, y], [p(2.6), x, y]] as const)),
        ...[-1, 1].map((j) => hull(SLATE, [p(d + 0.25), b, top], [p(back(top) - 0.1), b, top], [p(d + 0.25), b + j * (w + 0.26), eave - 0.32], [p(back(eave) + 0.4), b + j * (w + 0.26), eave - 0.32], [p(d + 0.25), b, top - 0.16], [p(back(top) - 0.1), b, top - 0.16], [p(d + 0.25), b + j * (w + 0.26), eave - 0.46], [p(back(eave) + 0.4), b + j * (w + 0.26), eave - 0.46])),
        ...nearOnly([F.solid([...arch(m, 0.36, 12.75, 0.7, 0, 3), [m + 0.36, 11.95], [m - 0.36, 11.95]], -0.02, 0.03, LOUVRE), ...archRing(F, m, 0.36, 12.75, 0.7, 0.1, 0, 0.07, '#9a917f', 3), ...range(5).map((i) => bar(F, m - 0.34, m + 0.34, 12.02 + i * 0.2, 12.13 + i * 0.2, 0.06, '#8f8a7c')), ...rake(F, [[m - w - 0.2, eave - 0.36], [m, top - 0.06], [m + w + 0.2, eave - 0.36]], -0.12, '#3b3a39', 0.0, 0.16)]),
      ];
    }),
  ];
};

const AW = side([N.w, N.n], [N.w, BAY.n]), AS = side([N.e, TOWER.n], [N.e, RANGE.s]), AN = side([N.e, BLOCK.n], [N.e, N.n]);
const STAGES = [[7.35, 0.5], [4.2, 0.74], [2.3, 0.8]] as const;
export const westAisle = (): RoofPart[] => {
  const { F, s } = AW, ends = [BAY.n + 0.1, ...BUTTRESSES, N.n + 0.35], mid = range(ends.length - 1).map((i) => (ends[i]! + ends[i + 1]!) / 2);
  return [
    ...BUTTRESSES.filter((b) => Math.abs(b + 1.45) > 0.1).flatMap((b) => buttress(F, s(b), 0.37, STAGES)), ...buttress(F, s(-1.45), 0.37, [STAGES[0], [4.2, 0.74]], { from: SIDE.flat.top }), ...buttress(F, 0.42, 0.42, STAGES),
    ...mid.flatMap((b, i) => [
      ...pair(F, s(b), 0.48, 0.29, 4.64, 7.85), ...nearOnly(range(2).map((j) => bar(F, s(b) + (j - 0.5) * 0.96 - 0.29, s(b) + (j - 0.5) * 0.96 + 0.29, 5.52, 5.6, 0.12, '#cfd2cd', 0.05))),
      ...(i === 4 ? [] : [...cellar(F, s(b) - 0.56, 0.86, 0.35, 2.12, { lintel: true }), ...cellar(F, s(b) + 0.56, 0.86, 0.35, 2.12, { lintel: true }), bar(F, s(b) - 1.12, s(b) + 1.12, 2.12, 2.52, 0.07, STONE),
        ...nearOnly([F.solid(box(s(b) - 1.15, s(b) + 1.15, 0, 0.18), 0.75, 0.9, BASE), F.solid(box(s(b) - 1.15, s(b) - 1.0, 0, 0.18), 0, 0.8, BASE), F.solid(box(s(b) + 1.0, s(b) + 1.15, 0, 0.18), 0, 0.8, BASE)])]),
    ]),
    ...eaves(F, 0.02, F.length, E.y, 0.4), foot(F, 0, F.length, 0.3), ...[11.05, -5.55, -14.2].flatMap((b) => pipe(F, s(b), 0, 9.1)),
  ];
};
export const eastAisle = (): RoofPart[] => {
  const { F, s } = AS, n = AN.F, t = AN.s;
  return [
    ...[15.95, 11.5].flatMap((b) => buttress(F, s(b), 0.4, STAGES)), ...[18.2, 13.65, 9.75].flatMap((b, i) => [...pair(F, s(b), 0.46, 0.27, 4.8, 7.85, { hood: true }), ...(i ? cellar(F, s(b), 1.05, 0.25, 1.35) : [])]),
    ...eaves(F, 0, F.length, E.y, 0.4), foot(F, 0, F.length, 0.35), ...pipe(F, s(13.05) + 0.9, 0, 9.1), ...pipe(F, F.length - 0.35, 0, 9.1),
    ...pair(n, t(-16.35), 0.46, 0.27, 5.6, 7.95), ...buttress(n, t(-19.35), 0.4, [[7.2, 0.5], [3.6, 0.74]]), ...buttress(n, t(-23.72), 0.43, [[7.2, 0.5], [3.6, 0.78]]), ...cellar(n, t(-21.75), 1.35, 0.42, 2.12), ...eaves(n, 0, n.length, E.y, 0.4), foot(n, 0, n.length, 0.85),
    ...nearOnly([-18.2, -20.1].map((b) => bar(n, t(b) - 0.15, t(b) + 0.15, 8.2, 8.5, 0.03, LOUVRE))),
  ];
};

export const northGable = (): RoofPart[] => {
  const { F, s } = side([N.e, N.n], [N.w, N.n]), c = s(C), g = NORTH, half = C - N.w, J = joinery('#9c968a', GLASS, { bar: 0.09, deep: 0.1 });
  const at = (y: number): number => (y < g.foot ? half : y < g.kink.y ? g.kink.half + ((g.kink.y - y) * (half - g.kink.half)) / (g.kink.y - g.foot) : ((g.peak - y) * g.kink.half) / (g.peak - g.kink.y));
  for (const a of [1.85, -8.95]) for (const k of [-1, 1]) J.add(F, s(a) + k * 0.31 - 0.29, s(a) + k * 0.31 + 0.29, 3.5, 5.75, { rail: 0.5 });
  return [
    ...spandrels(F, c, N.top, g.peak, at, () => 0, { thick: 0.5, step: 0.33 }), ...rake(F, [[c - half - 0.08, g.foot - 0.05], [c - g.kink.half, g.kink.y], [c, g.peak], [c + g.kink.half, g.kink.y], [c + half + 0.08, g.foot - 0.05]], 0.5),
    ...[-1, 1].map((k) => F.solid([[c + k * (half - 0.35), 9.1], [c + k * (half + 0.42), 9.45], [c + k * (half + 0.42), 9.85], [c + k * (half - 0.35), 10.05]], -0.5, 0.12, STONE)), ...cross(F, c, g.peak + 0.05, 1.0, -0.22, IRON),
    ...[2.0, -9.1].flatMap((a) => [...lancet(F, s(a), 0.5, 6.26, 9.65, { k: 3, tint: '#4a535c' }), ...nearOnly([bar(F, s(a) - 0.035, s(a) + 0.035, 6.26, 8.5, 0.15, STONE), ...strokes(F, disc(s(a), 8.85, 0.24, 8).concat([[s(a) + 0.24, 8.85]]), 0.06, 0.08, 0.15, STONE), ...[-1, 1].flatMap((k) => strokes(F, arch(s(a) + k * 0.25, 0.23, 8.2, 0.35, 0, 2), 0.06, 0.08, 0.15, STONE))])]),
    ...lancet(F, c, 1.08, 9.25, 13.9, { k: 4, rise: 2.0, tint: '#4a535c', order: true }), ...nearOnly([...[-0.36, 0.36].map((d) => bar(F, c + d - 0.045, c + d + 0.045, 9.25, 12.2, 0.16, STONE)), ...[-0.72, 0, 0.72].flatMap((d) => strokes(F, arch(c + d, 0.33, 11.7, 0.5, 0, 3), 0.07, 0.08, 0.16, STONE)), ...strokes(F, disc(c, 12.85, 0.38, 10).concat([[c + 0.38, 12.85]]), 0.08, 0.08, 0.16, STONE)]),
    ...J.parts(), ...nearOnly([1.85, -8.95].flatMap((a) => [bar(F, s(a) - 0.75, s(a) + 0.75, 3.32, 3.5, 0.13, STONE), bar(F, s(a) - 0.68, s(a) + 0.68, 5.75, 5.98, 0.05, BRICK2)])),
    ...[1.45, -3.6, -9.05].flatMap((a) => cellar(F, s(a), 1.42, 0.3, 2.14)), string(F, 0.2, F.length - 0.2, 3.1, 0.06, 0.1),
    ...buttress(F, s(-11.1), 0.42, [[6.5, 0.45], [3.3, 0.72]]), foot(F, 0, F.length, 0.95), ...pipe(F, s(3.95), 0.2, 9.2, 0.18),
  ];
};

const RB = '#a79b83', RSLATE = '#5a5855', RS = side([N.e, RANGE.s], [RANGE.e, RANGE.s]), RN = side([RANGE.e, RANGE.n], [N.e, RANGE.n]);
export const rangeEnd = (): RoofPart[] => {
  const R = RANGE, { F, s } = RS, G = RN.F, g = RN.s, pitch = (R.ridge - R.eave) / (R.s + R.out - R.c), J = joinery('#8d8678', GLASS, { bar: 0.07, deep: 0.13, out: 0.06 }), at = [8.06, 11.36, 14.86];
  for (const a of at) for (const [y0, y1, r] of [[6.4, 8.4, 0.5], [2.6, 4.7, 0.5], [0.3, 1.2, 0]] as const) J.add(F, s(a) - 0.525, s(a) + 0.525, y0, y1, { lights: 2, ...(r ? { rail: r } : {}) });
  const s0 = R.c + R.s + R.out - R.c, n0 = R.c - (s0 - R.c), foot0 = R.eave;
  const dormer = (H: Side, a: number, k: 1 | -1): RoofPart[] => {
    const Q = H.F, x = H.s(a), w = 0.72, wall = k > 0 ? R.s : R.n, back = (y: number): number => R.c + k * ((R.ridge - y) / pitch), top = 13.05, eave = 11.5;
    J.add(forward(Q, 0.19), x - 0.5, x + 0.5, 10.02, 11.25, { lights: 2, rail: 0.5 });
    return [
      hull('#b5aa90', ...([[a - w, 9.9], [a + w, 9.9], [a + w, eave], [a - w, eave], [a, top - 0.15]] as const).flatMap(([p, y]) => [[p, wall + k * 0.1, y], [p, k * Math.min(k * back(y), k * wall - 0.2) - k * 0.1, y]] as const)),
      ...[-1, 1].map((j) => hull(RSLATE, ...[0, -0.14].flatMap((d) => [[a, wall + k * 0.34, top + d], [a, back(top) - k * 0.15, top + d], [a + j * (w + 0.2), wall + k * 0.34, eave - 0.24 + d], [a + j * (w + 0.2), back(eave) - k * 0.1, eave - 0.24 + d]] as const))),
      ...nearOnly([bar(Q, x - w, x - 0.55, 10, 11.4, 0.17, '#c4b99e'), bar(Q, x + 0.55, x + w, 10, 11.4, 0.17, '#c4b99e'), bar(Q, x - w, x + w, 11.28, 11.5, 0.18, '#c4b99e'), ...rake(forward(Q, 0.2), [[x - w - 0.16, eave - 0.2], [x, top - 0.02], [x + w + 0.16, eave - 0.2]], -0.02, '#c4b99e', 0, 0.12)]),
    ];
  };
  const dormers = [...at.flatMap((a) => dormer(RS, a, 1)), ...[8.05, 13.35].flatMap((a) => dormer(RN, a, -1))];
  const tones = (H: Face, s0: number, s1: number, y0: number, y1: number): { left: ReturnType<Face['at']>; right: ReturnType<Face['at']>; y0: number; y1: number } => ({ left: H.at(s0, 0.022), right: H.at(s1, 0.022), y0, y1 }), gaps = [0.6, ...at.flatMap((a) => [s(a) - 0.65, s(a) + 0.65]), F.length];
  return [
    { type: 'brickRuns', faces: [...range(4).map((i) => tones(F, gaps[i * 2]!, gaps[i * 2 + 1]!, 0, 9.7)), ...at.flatMap((a) => [[1.2, 2.4], [4.95, 6.2], [8.65, 9.7]].map(([y0, y1]) => tones(F, s(a) - 0.65, s(a) + 0.65, y0!, y1!))), tones(G, 0, g(BLOCK.e), LOW.top + 0.15, 9.7)], share: 0.34, longest: 2, colours: ['#9b8e75', '#b2a78f', '#93876f', '#ada087', '#a0927a'], out: 0.012, seed: 41 },
    brick(F, 0.02, F.length, 0, R.top, 0.02, 0.1, RB), brick(G, 0, g(BLOCK.e) + 0.02, LOW.top - 0.1, R.top, 0.02, 0.1, RB),
    hull(RSLATE, ...[C + 1.5, R.e].flatMap((a) => [[a, R.c, R.ridge], [a, s0, foot0], [a, n0, foot0], [a, s0, foot0 - 0.12], [a, n0, foot0 - 0.12]] as const)),
    slates([[[C + 2, R.c, R.ridge], [R.e, R.c, R.ridge], [R.e, s0, foot0], [C + 2, s0, foot0]], [[C + 2, R.c, R.ridge], [R.e, R.c, R.ridge], [R.e, n0, foot0], [C + 2, n0, foot0]]], 0.24, '#4b4a48'),
    prism([[C + 1.8, R.c - 0.4], [R.e, R.c - 0.4], [R.e, R.c + 0.4], [C + 1.8, R.c + 0.4]], 15.7, 16.2, '#37373a'),
    F.solid(box(0.3, F.length, 9.86, 10.02), R.out - 0.12, R.out + 0.05, '#37373a'), G.solid(box(0, G.length - 0.3, 9.86, 10.02), R.out - 0.12, R.out + 0.05, '#37373a'),
    ...dormers, ...J.parts(), ...nearOnly(at.flatMap((a) => [[6.4, 8.4], [2.6, 4.7]].flatMap(([y0, y1]) => [bar(F, s(a) - 0.62, s(a) + 0.62, y0! - 0.13, y0!, 0.13, '#8f8573'), bar(F, s(a) - 0.6, s(a) + 0.6, y1!, y1! + 0.24, 0.05, '#8c826c')]))), ...pipe(F, 0.5, 0, 9.9, 0.18),
  ];
};
export const corner = (): RoofPart[] => {
  const B = BLOCK, NF = side([B.e, B.n], [N.e, B.n]), EF = side([B.e, RANGE.n], [B.e, B.n]), LN = side([LOW.e, LOW.n], [B.e, LOW.n]), LE = side([LOW.e, LOW.s], [LOW.e, LOW.n]), LS = side([RANGE.e, LOW.s], [LOW.e, LOW.s]), J = joinery('#7a756b', GLASS, { bar: 0.08, deep: 0.1 });
  J.add(NF.F, NF.s(7.1) - 0.55, NF.s(7.1) + 0.55, 3.45, 4.95, { lights: 2 });
  for (const a of [18.6, 15.2]) J.add(LN.F, LN.s(a) - 0.6, LN.s(a) + 0.6, 3.6, 5.1, { lights: 2 });
  const louvre = (F: Face, s: number, w: number, y0: number, y1: number): RoofPart[] => [bar(F, s - w / 2, s + w / 2, y0, y1, 0.04, LOUVRE), lines(F, box(s - w / 2, s + w / 2, y0, y1), 0.045, 'courses', 0.13, 0.06, SLAT), ...nearOnly([bar(F, s - w / 2 - 0.08, s + w / 2 + 0.08, y0 - 0.12, y0, 0.1, STONE)])];
  const edge = (F: Face, y: number, colour: string, s0 = 0, s1 = F.length): RoofPart => F.solid(box(s0 - 0.08, s1 + 0.08, y - 0.12, y + 0.14), -0.35, 0.09, colour);
  return [
    ...J.parts(), ...louvre(NF.F, NF.s(7.1), 1.1, 6.85, 9.05), ...louvre(EF.F, EF.s(-12.2), 0.8, 6.9, 9.3), ...louvre(LN.F, LN.s(11.4), 2.4, 0.3, 1.5), edge(NF.F, B.top, COPPER2), edge(EF.F, B.top, COPPER2, 0.3), edge(LN.F, LOW.top, STONE), edge(LE.F, LOW.top, STONE), edge(LS.F, LOW.top, STONE),
    bar(NF.F, NF.s(5.9) - 0.5, NF.s(5.9) + 0.5, RAMP.top, 2.45, 0.05, '#5c544a'), ...nearOnly([bar(NF.F, NF.s(5.9) - 0.6, NF.s(5.9) + 0.6, 2.45, 2.62, 0.09, STONE), bar(NF.F, NF.s(5.9) + 0.3, NF.s(5.9) + 0.36, 1.3, 1.5, 0.12, IRON)]),
    LN.F.solid(box(LN.s(9.9) - 0.4, LN.s(9.9) + 0.4, 0, 3), -0.05, 0.5, '#9a9da0'),
    hull('#aca79b', [N.e, RAMP.n, -0.02], [RAMP.e - 0.2, RAMP.n, -0.02], [N.e, RAMP.n, 0.02], [RAMP.e - 0.2, RAMP.n, 0.02], [N.e, RAMP.s, RAMP.top], [RAMP.e - 0.2, RAMP.s, RAMP.top], [N.e, B.n, RAMP.top], [RAMP.e - 0.2, B.n, RAMP.top], [N.e, B.n, -0.02], [RAMP.e - 0.2, B.n, -0.02]),
    slab(RAMP.e - 0.22, RAMP.n, RAMP.e, B.n, 0, 0.62, '#bdb7a8'),
    ...fence([[RAMP.e - 0.11, RAMP.n + 0.1, 0.6], [RAMP.e - 0.11, -18.9, 0.6], [RAMP.e - 0.11, B.n - 0.1, 0.6]], 0.9, '#c9c5b4', { pitch: 1.6, width: 0.05, foot: 0.4 }),
  ];
};
export const sidePorch = (): RoofPart[] => {
  const Q = SIDE, { F, s } = side([Q.w, Q.n], [Q.w, Q.s]), c = s(Q.c), half = (Q.s - Q.n) / 2, board = '#c6baa2', R = side([Q.flat.w, Q.flat.n], [Q.flat.w, Q.n]), J = joinery('#5a5349', GLASS, { bar: 0.07, deep: 0.1 });
  J.add(R.F, 1.0, 2.3, 1.0, 2.05, { lights: 2 });
  return [
    ...spandrels(F, c, Q.top, Q.peak - 0.12, (y) => ((Q.peak - 0.12 - y) * half) / (Q.peak - Q.top), () => 0, { thick: 0.3, step: 0.2 }), ...pitched('a', Q.c, Q.n - 0.3, Q.s + 0.3, Q.w - 0.42, N.w + 0.02, Q.peak, Q.top - 0.28, SLATE, SLATE2, { thick: 0.12 }),
    ...rake(forward(F, 0.36), [[c - half - 0.32, Q.top - 0.32], [c, Q.peak - 0.03], [c + half + 0.32, Q.top - 0.32]], -0.0, board, 0, 0.26),
    F.solid([...arch(c, 0.52, 1.75, 0.72, 0, 3), [c + 0.52, 0.04], [c - 0.52, 0.04]], -0.05, 0.05, '#6b4a30'), ...nearOnly([...archRing(F, c, 0.52, 1.75, 0.72, 0.13, -0.02, 0.12, BRICK2, 3), bar(F, c - 0.3, c + 0.3, 1.15, 1.95, 0.075, '#3a4147', 0.02), bar(F, c - 0.02, c + 0.02, 1.15, 1.95, 0.1, OAK, 0.02), bar(F, c + 0.36, c + 0.41, 0.95, 1.1, 0.12, IRON), bar(F, c - 0.16, c + 0.16, 2.72, 2.98, 0.04, LOUVRE)]),
    slab(Q.w - 0.95, Q.c - 0.85, Q.w + 0.02, Q.c + 0.85, 0, 0.05, '#aca79b'),
    prism([[Q.flat.w - 0.2, Q.flat.n - 0.2], [N.w + 0.05, Q.flat.n - 0.2], [N.w + 0.05, Q.n + 0.1], [Q.flat.w - 0.2, Q.n + 0.1]], Q.flat.top - 0.08, Q.flat.top + 0.14, board), ...J.parts(),
  ];
};
export { MORTAR, PIPE };
