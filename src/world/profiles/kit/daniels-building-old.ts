import type { RoofPart } from '../../appearance/profile.ts';
import { ARM, BAY, CHAPEL, RANGE, STAIR, TOWER, WELL, WING } from './daniels-building-plan.ts';
import { archRing, bar, bigArch, BANDS, BRICK, buttress, chimney, disc, dormer, eaves, FLASHING, FRAME, gable, GLASS, HOOD, hull, lancet, LOUVRE, pinnacle, pipe, pitched, rake, range, rose, row, SIDES, SILL, SLATE, SLATE2, sloped, STRING, string, strings, wallAt, type Slope } from './daniels-building-stone.ts';
import { nearOnly } from './near-only.ts';
import type { Face } from './stonework.ts';

const SLOPE: Slope = (y) => (y - RANGE.eaves) * ((RANGE.s - RANGE.c) / (RANGE.ridge - RANGE.eaves));
const WINGS: Slope = (y) => (y - WING.eaves) * ((WING.out - WING.c) / (WING.ridge - WING.eaves));
const BAYS: Slope = (y) => (y - BAY.eaves) * ((BAY.s - BAY.c) / (BAY.ridge - BAY.eaves));
const LOW = [0.47, 1.2, 4.05] as const, UP = [0.46, 5.5, 8.2] as const, TOP = [0.38, 9.7, 12] as const, PAIR = [-0.62, 0.62] as const, TRIPLE = [-1.32, 0, 1.32] as const;
const spans = (at: readonly number[], w: number): (readonly [number, number])[] => at.map((s) => [s - w, s + w] as const).sort((p, q) => p[0] - q[0]);

const range3 = (d: 1 | -1): RoofPart[] => {
  const { F, s } = d < 0 ? wallAt([-WING.in, RANGE.s], [-BAY.half, RANGE.s]) : wallAt([BAY.half, RANGE.s], [WING.in, RANGE.s]), at = [10.15, 14.3, 18.45].map((a) => s(d * a)), l = F.length;
  return [
    ...strings(F, 0, l, { open: spans(at, 1.25) }), ...eaves(F, 0, l, RANGE.eaves, spans(at, 1.15)),
    ...at.flatMap((c) => [...row(F, c, PAIR, ...LOW), ...bigArch(F, c, 1.22, BANDS[0], 1.65), ...row(F, c, PAIR, ...UP, { hood: true }), ...dormer(F, c, { half: 1.12, shoulder: 12.35, apex: 13.95, foot: 10.2, slope: SLOPE }), ...row(F, c, [-0.52, 0.52], ...TOP, { out: 0.02 })]),
    ...[12.25, 16.4].flatMap((a) => pipe(F, s(d * a), RANGE.eaves - 0.1)),
  ];
};
const bayFront = (d: 1 | -1): RoofPart[] => {
  const { F, s } = d < 0 ? wallAt([-BAY.half, BAY.s], [-TOWER.half, BAY.s]) : wallAt([TOWER.half, BAY.s], [BAY.half, BAY.s]), c = s(d * 5.1), l = F.length, o = s(d * (BAY.half - 0.02));
  return [
    ...strings(F, 0, l, { open: [[c - 1.2, c + 1.2]] }), ...eaves(F, 0, l, BAY.eaves, [[c - 2, c + 2]]),
    ...row(F, c, PAIR, ...LOW), ...bigArch(F, c, 1.2, BANDS[0], 1.6), ...row(F, c, PAIR, ...UP, { hood: true }), ...nearOnly([string(F, 0, l, 9.5, 0.09)]),
    ...dormer(F, c, { half: 1.95, shoulder: 13.3, apex: 16.75, foot: 11.4, slope: BAYS, knees: 0.34 }), ...row(F, c, [-0.56, 0.56], 0.42, 9.75, 12.35, { hood: true, out: 0.02 }),
    ...nearOnly([F.solid(disc(c, 13.75, 0.44, 10), 0, 0.09, HOOD), F.solid(disc(c, 13.75, 0.3, 10), 0, 0.11, BRICK)]),
    ...buttress(F, o + (d < 0 ? 0.42 : -0.42), 0.42, [[11.1, 0.16], [4.6, 0.36]]), ...pinnacle(d * (BAY.half - 0.4), BAY.s + 0.05, 0.27, 11.2, 13.1, 15.1, SILL),
    ...pipe(F, s(d * (BAY.half - 1.15)), BAY.eaves - 0.2),
  ];
};
const baySide = (d: 1 | -1): RoofPart[] => {
  const { F, s } = d < 0 ? wallAt([-BAY.half, BAY.n], [-BAY.half, BAY.s]) : wallAt([BAY.half, BAY.s], [BAY.half, BAY.n]), [n, f] = [s(RANGE.s), s(BAY.s)].sort((p, q) => p - q), c = s(BAY.c), foot = BAY.eaves;
  return [
    ...strings(F, n!, f!), ...gable(F, c, BAY.s - BAY.c, foot, BAY.ridge, 0.02, 0.4), ...rake(F, [[s(BAY.n + 0.4), 12.1], [c, BAY.ridge + 0.12], [s(BAY.s + 0.1), foot - 0.05]].sort((p, q) => p[0]! - q[0]!) as [number, number][], { thick: 0.5 }),
    ...chimney(d * (BAY.half - 0.45), BAY.c, 0.95, 1.15, 16.2, 20.4),
  ];
};

const corners = (F: Face, l: number): RoofPart[] => [0.42, l - 0.42].flatMap((s) => buttress(F, s, 0.42, [[4.3, 0.2], [1.3, 0.36]]));
const bigGable = (F: Face, c: number, half: number, foot: number, apex: number, block = true): RoofPart[] => [
  ...gable(F, c, half, foot, apex, 0.02, 0.45), ...rake(F, [[c - half - 0.12, foot - 0.12], [c, apex + 0.06], [c + half + 0.12, foot - 0.12]], { thick: 0.55, up: 0.16, down: 0.14, out: 0.14 }),
  ...nearOnly(SIDES.map((d) => bar(F, c + d * (half - 0.05) - 0.3, c + d * (half - 0.05) + 0.3, foot - 0.75, foot + 0.02, 0.17, SILL))),
  ...(block ? [F.solid([[c - 0.42, apex - 0.55], [c + 0.42, apex - 0.55], [c + 0.42, apex + 0.6], [c - 0.42, apex + 0.6]], -0.62, 0.1, HOOD), F.solid([[c - 0.5, apex + 0.58], [c + 0.5, apex + 0.58], [c + 0.5, apex + 0.74], [c - 0.5, apex + 0.74]], -0.7, 0.18, FLASHING)] : []),
];
const wingFront = (d: 1 | -1): RoofPart[] => {
  const { F } = d < 0 ? wallAt([-WING.out, WING.s], [-WING.in, WING.s]) : wallAt([WING.in, WING.s], [WING.out, WING.s]), l = F.length, c = l / 2;
  return [
    ...strings(F, 0, l, { open: [[c - 2, c + 2]] }), ...bigGable(F, c, c, WING.eaves, WING.ridge + 0.35), ...corners(F, l),
    ...row(F, c, TRIPLE, ...LOW, { hood: true }), ...row(F, c, TRIPLE, ...UP, { hood: true }), ...row(F, c, [-0.68, 0, 0.68], 0.27, 9.75, 11.45, { hood: true, out: 0.02, rail: false }),
    ...nearOnly([...archRing(F, c, 0.8, 12.55, 1.3, 0.16, 0, 0.16, HOOD, 4), bar(F, c - 0.95, c + 0.95, 12.4, 12.56, 0.17, STRING), F.solid(disc(c, 13, 0.3, 8), 0, 0.1, HOOD), bar(F, c - 1.15, c + 1.15, 9.35, 9.52, 0.16, STRING)]),
  ];
};
const wingSide = (d: 1 | -1, north: number, o: { single: readonly number[]; pair: readonly number[]; dormers: readonly number[]; mid: number; stair?: readonly number[]; pipes: readonly number[] }): RoofPart[] => {
  const { F, s } = d < 0 ? wallAt([-WING.out, north], [-WING.out, WING.s]) : wallAt([WING.out, WING.s], [WING.out, north]), l = F.length, m = s(o.mid);
  const singles = o.single.map(s), pairs = o.pair.map(s), up = [...spans(singles, 0.55), ...spans([...pairs, m], 1.15), ...(o.stair ?? []).map((b) => [s(b) - 0.35, s(b) + 0.35] as const)].sort((p, q) => p[0] - q[0]);
  return [
    ...strings(F, 0, l, { open: up }), ...eaves(F, 0, l, WING.eaves, [...spans(o.dormers.map(s), 0.95), [m - 1.8, m + 1.8] as const].sort((p, q) => p[0] - q[0])),
    ...singles.flatMap((c) => [...lancet(F, c, ...LOW, { hood: true }), ...lancet(F, c, ...UP, { hood: true })]), ...pairs.flatMap((c) => [...row(F, c, PAIR, ...LOW, { hood: true }), ...row(F, c, PAIR, ...UP, { hood: true })]),
    ...row(F, m, PAIR, ...UP, { hood: true }), ...dormer(F, m, { half: 1.75, shoulder: 13, apex: 15.4, foot: 10.3, slope: WINGS, knees: 0.36 }), ...row(F, m, [-0.52, 0.52], 0.34, 10, 12.2, { hood: true, out: 0.02 }),
    ...o.dormers.map(s).flatMap((c) => [...dormer(F, c, { half: 0.92, shoulder: 12.1, apex: 13.45, foot: 10.3, slope: WINGS, knees: 0.3 }), ...lancet(F, c, 0.44, 9.75, 11.95, { out: 0.02 })]),
    ...(o.stair ?? []).flatMap((b, i) => [[2.1, 4.1], [5.6, 7.1]].flatMap(([p, q]) => lancet(F, s(b), 0.27, p! + i * 0.55, q! + i * 0.55, { hood: true, rail: false }))), ...o.pipes.flatMap((b) => pipe(F, s(b), WING.eaves - 0.1)),
    ...buttress(F, d < 0 ? l - 0.42 : 0.42, 0.42, [[4.3, 0.2], [1.3, 0.36]]),
  ];
};

const arm = (): RoofPart[] => {
  const W = wallAt([ARM.w, ARM.n], [ARM.w, ARM.s]), c = W.F.length / 2, S = wallAt([ARM.w, ARM.s], [-WING.out, ARM.s]), N = wallAt([-WING.out, ARM.n], [ARM.w, ARM.n]);
  const flank = ({ F, s }: typeof S, at: readonly number[], roofs: readonly number[]): RoofPart[] => [
    ...strings(F, 0, F.length, { open: spans(at.map(s), 0.55) }), ...eaves(F, 0, F.length, ARM.eaves, spans(roofs.map(s), 0.95)),
    ...at.flatMap((a) => [...lancet(F, s(a), ...LOW, { hood: true }), ...lancet(F, s(a), ...UP, { hood: true })]),
    ...roofs.flatMap((a) => [...dormer(F, s(a), { half: 0.92, shoulder: 12.1, apex: 13.45, foot: 10.3, slope: WINGS, knees: 0.3 }), ...lancet(F, s(a), 0.44, 9.75, 11.95, { out: 0.02 })]),
  ];
  return [
    ...strings(W.F, 0, W.F.length, { open: [[c - 2, c + 2]] }), ...bigGable(W.F, c, c, ARM.eaves, ARM.ridge + 0.35), ...corners(W.F, W.F.length),
    ...row(W.F, c, TRIPLE, ...LOW, { hood: true }), ...row(W.F, c, TRIPLE, ...UP, { hood: true }), ...row(W.F, c, [-0.52, 0.52], 0.33, 9.55, 11.35, { hood: true, out: 0.02 }), ...row(W.F, c, [-2.45, 2.45], 0.44, 9.6, 11.2, { hood: true, out: 0.02, rise: 0.32 }),
    ...nearOnly([bar(W.F, c - 0.75, c + 0.75, 12.75, 14.2, 0.1, FRAME), ...range(8).map((i) => sloped(W.F, c - 0.68, c + 0.68, 12.84 + i * 0.165, 0.18, 12.95 + i * 0.165, 0.09, LOUVRE, 0.02))]),
    ...flank(S, [-36.1, -31.6], [-35.6, -31.8]), ...flank(N, [-36.4, -33.2], [-33.2]), ...pipe(S.F, S.s(-33.8), ARM.eaves - 0.1),
  ];
};

const GUTTER = '#8f9492';
const sash = (F: Face, s: number, w: number, y0: number, y1: number): RoofPart[] => [
  { type: 'stripWindows', windows: [{ left: F.at(s - w, 0), right: F.at(s + w, 0), y: y0, height: y1 - y0 }], bar: 0.09, deep: 0.095, out: 0.065, glass: GLASS, colour: FRAME },
  ...nearOnly([bar(F, s - w + 0.03, s + w - 0.03, y0 + (y1 - y0) * 0.5, y0 + (y1 - y0) * 0.5 + 0.08, 0.105, FRAME, 0), sloped(F, s - w - 0.12, s + w + 0.12, y0 - 0.2, 0.17, y0 + 0.02, 0.07, SILL, 0.08), bar(F, s - w - 0.12, s + w + 0.12, y1, y1 + 0.24, 0.1, HOOD)]),
];
const chapel = (): RoofPart[] => {
  const { F } = wallAt([CHAPEL.e, CHAPEL.s], [CHAPEL.e, CHAPEL.n]), l = F.length, c = l / 2, apex = CHAPEL.ridge + 0.45, foot = CHAPEL.eaves;
  const S = wallAt([WING.out, CHAPEL.s], [CHAPEL.e, CHAPEL.s]), N = wallAt([CHAPEL.e, CHAPEL.n], [WING.out, CHAPEL.n]);
  const turret = (b: number): RoofPart[] => {
    const a = CHAPEL.e - 0.05, ring = (r: number, y: number): [number, number, number][] => range(8).map((i) => [a + r * Math.cos(((i + 0.5) * Math.PI) / 4), b + r * Math.sin(((i + 0.5) * Math.PI) / 4), y]);
    return [hull(BRICK, ...ring(0.62, 0), ...ring(0.62, 10.9)), hull(HOOD, ...ring(0.76, 10.85), ...ring(0.76, 11.1)), hull('#767d82', ...ring(0.74, 11.08), [a, b, 14.3]), ...nearOnly([hull(FLASHING, ...ring(0.09, 14.1), [a, b, 14.6]), hull(SILL, ...ring(0.8, 5.4), ...ring(0.62, 5.95)), hull(SILL, ...ring(0.86, 1.3), ...ring(0.62, 1.9)), hull('#b2a891', ...ring(0.72, 0), ...ring(0.72, 5.45))])];
  };
  return [
    ...strings(F, 0, l, { bands: [5.05] }), ...bigGable(F, c, c, foot, apex, false), ...turret(CHAPEL.s + 0.1), ...turret(CHAPEL.n - 0.1),
    ...SIDES.flatMap((d) => [-0.72, 0.72].flatMap((k) => [...lancet(F, c + d * 2.75 + k, 0.5, 5.35, 7.55, { hood: true }), ...sash(F, c + d * 2.75 + k, 0.52, 1.5, 3.9)])),
    ...nearOnly(SIDES.flatMap((d) => [bar(F, c + d * 2.75 - 1.24, c + d * 2.75 + 1.24, 4.14, 4.98, 0.06, HOOD), ...[-1.3, 0, 1.3].map((k) => bar(F, c + d * 2.75 + k - 0.06, c + d * 2.75 + k + 0.06, 1.3, 7, 0.11, STRING))])),
    ...buttress(F, c, 0.34, [[4.7, 0.42]]),
    ...rose(F, c, 9.75, 0.66, 0.36),
    ...nearOnly([
      string(F, c - 2.6, c + 2.6, 12.75, 0.12, 0.18), ...([[-0.44, 14], [0, 14.7], [0.44, 14]] as const).flatMap(([k, y]) => [bar(F, c + k - 0.15, c + k + 0.15, 13.05, y - 0.3, 0.1, FLASHING), ...archRing(F, c + k, 0.17, y - 0.35, 0.32, 0.1, 0, 0.15, HOOD, 2)])]),
    ...([S, N] as const).flatMap(({ F: G, s }, i) => [...strings(G, 0, G.length, { bands: [5.05] }), ...nearOnly([bar(G, 0, G.length, foot - 0.16, foot - 0.02, 0.28, GUTTER, 0.1), bar(G, 0, G.length, foot - 0.4, foot - 0.14, 0.12, HOOD)]),
      ...(i ? [32.1, 36.2] : [31.1, 32.6, 36]).flatMap((a) => [...sash(G, s(a), 0.46, 1.5, 3.95), ...sash(G, s(a), 0.46, 5.5, 7.6)]), ...buttress(G, s(34.4), 0.32, [[4.6, 0.34]])]),
  ];
};


const smallTower = (): RoofPart[] => {
  const { w, e, n, s, top } = STAIR, E = wallAt([e, s], [e, n]), S = wallAt([w, s], [e, s]), N = wallAt([e, n], [w, n]), W = wallAt([w, n], [w, s]), a = (w + e) / 2, b = (n + s) / 2, half = (e - w) / 2;
  const belfry = ({ F }: typeof E, low: number): RoofPart[] => {
    const l = F.length, c = l / 2;
    return [
      ...row(F, c, [-0.62, 0.62], 0.33, 13, 15.55, { hood: true, dark: true }), ...nearOnly([string(F, 0, l, 12.55, 0.14, 0.2), string(F, 0, l, 14.95, 0.07, 0.1), ...[0.2, l - 0.2].map((q) => bar(F, q - 0.2, q + 0.2, low, 15, 0.09, BRICK)), ...range(9).map((i) => bar(F, 0.12 + i * ((l - 0.24) / 8) - 0.09, 0.12 + i * ((l - 0.24) / 8) + 0.09, top - 0.75, top - 0.3, 0.16, HOOD))]),
      bar(F, -0.28, l + 0.28, top - 0.3, top + 0.02, 0.3, '#5c6266'),
      F.solid([[c - 1.02, top], [c + 1.02, top], [c, top + 2.5]], -0.5, 0.02, BRICK), ...rake(F, [[c - 1.12, top - 0.05], [c, top + 2.55], [c + 1.12, top - 0.05]], { thick: 0.6, up: 0.09, down: 0.05, colour: '#7b8286' }),
      ...nearOnly(([[-0.3, 0.75], [0, 1.3], [0.3, 0.75]] as const).flatMap(([k, h]) => [bar(F, c + k - 0.09, c + k + 0.09, top + 0.3, top + 0.3 + h, 0.06, FLASHING), ...archRing(F, c + k, 0.1, top + 0.3 + h, 0.2, 0.06, 0, 0.09, HOOD, 2)])),
    ];
  };
  const { F } = E, c = F.length / 2;
  return [
    ...belfry(E, 10.6), ...belfry(S, 12.4), ...belfry(N, 12.4), ...belfry(W, 12.6), ...strings(F, 0, F.length), ...nearOnly([string(F, 0, F.length, 10.3, 0.1)]),
    ...row(F, c, [-0.72, 0.72], 0.3, 6.3, 8.1, { hood: true, rail: false }), ...row(F, c, [-0.72, 0.72], 0.3, 10.65, 12.1, { hood: true, rail: false }), ...lancet(F, c + 0.75, 0.34, 2.4, 4.3, { hood: true, rail: false }),
    ...SIDES.flatMap((p) => SIDES.flatMap((q) => pinnacle(a + p * (half - 0.12), b + q * (half - 0.12), 0.26, top - 0.1, top + 1.35, top + 2.75, HOOD, '#7b8286'))),
    hull(SLATE2, [a - 1.45, b - 1.45, top], [a + 1.45, b - 1.45, top], [a + 1.45, b + 1.45, top], [a - 1.45, b + 1.45, top], [a, b, 23.2]), ...nearOnly([hull(FLASHING, [a - 0.05, b, 23], [a + 0.05, b, 23], [a, b - 0.05, 23], [a, b + 0.05, 23], [a, b, 23.9])]),
    ...chimney(w - 0.1, n - 0.35, 0.8, 0.8, 13, 20.2),
  ];
};

const roofs = (): RoofPart[] => {
  const o = -0.04, w = WING, c = CHAPEL, high = [WELL.w - 0.2, WELL.e + 0.2, WELL.n - 0.2, WELL.s + 0.2] as const, tip = [(WELL.w + WELL.e) / 2, (WELL.n + WELL.s) / 2] as const;
  const foot = (eave: number, ridge: number, run: number): number => eave - (o * (ridge - eave)) / run;
  return [
    ...pitched('b', -w.c, -(w.in - o), -(w.out + o), ARM.c, w.s - 0.1, w.ridge, foot(w.eaves, w.ridge, w.out - w.c), SLATE, SLATE2), ...pitched('b', w.c, w.in - o, w.out + o, c.c, w.s - 0.1, w.ridge, foot(w.eaves, w.ridge, w.out - w.c), SLATE, SLATE2),
    ...pitched('a', ARM.c, ARM.s + o, ARM.n - o, ARM.w + 0.1, -w.in + 0.1, ARM.ridge, foot(ARM.eaves, ARM.ridge, 4.4), SLATE, SLATE2), ...pitched('a', c.c, c.s + o, c.n - o, w.in - 0.1, c.e - 0.1, c.ridge, foot(c.eaves, c.ridge, 6.1), SLATE, SLATE2),
    ...SIDES.flatMap((d) => pitched('a', RANGE.c, RANGE.s + o, RANGE.n, ...([d * BAY.half, d * (w.in + 3.6)].sort((p, q) => p - q) as [number, number]), RANGE.ridge, foot(RANGE.eaves, RANGE.ridge, RANGE.s - RANGE.c), SLATE, SLATE2, { yFoot1: 12.6 })),
    ...pitched('a', BAY.c, BAY.s + o, BAY.n - 0.2, -BAY.half + 0.1, BAY.half - 0.1, BAY.ridge, foot(BAY.eaves, BAY.ridge, BAY.s - BAY.c), SLATE, SLATE2, { yFoot1: 12.4 }),
    hull(SLATE, [high[0], high[2], WELL.top], [high[1], high[2], WELL.top], [high[1], high[3], WELL.top], [high[0], high[3], WELL.top], [tip[0], tip[1], WELL.tip]),
    ...([[0, -1], [1, 0], [0, 1], [-1, 0]] as const).map(([p, q]) => hull(SLATE2, [tip[0], tip[1], WELL.tip - 0.5], ...SIDES.map((k): [number, number, number] => [tip[0] + p * 3.75 + q * k * 1.5, tip[1] + q * 3.75 + p * k * 1.5, WELL.top]), [tip[0] + p * 3.75, tip[1] + q * 3.75, WELL.top + 2.3], [tip[0], tip[1], WELL.top])),
    ...SIDES.flatMap((d) => [13.7, 17.9].flatMap((a) => chimney(d * a, 24.05, 0.85, 0.85, 13.8, 17.5))), ...chimney(-w.c - 1.4, 13, 0.95, 0.95, 13.4, 18), ...chimney(-w.c + 2.2, 0.8, 1.7, 0.7, 12.4, 17.2), ...chimney(w.c - 1.6, 14.5, 0.9, 0.9, 13.2, 17.6),
  ];
};

export const old = (): RoofPart[] => [
  ...SIDES.flatMap((d) => [...range3(d), ...bayFront(d), ...baySide(d), ...wingFront(d)]),
  ...wingSide(-1, ARM.s, { single: [26, 22.3, 5.4], pair: [9.1], dormers: [26, 22.3, 9.1, 5.4], mid: 17, stair: [14.2, 12.9], pipes: [20.2, 11.4] }),
  ...wingSide(1, STAIR.s, { single: [26.6, 10.4], pair: [22.1, 13.5], dormers: [22.1, 13.5], mid: 17.6, pipes: [24.3, 11.7] }),
  ...arm(), ...chapel(), ...smallTower(), ...roofs(),
];
