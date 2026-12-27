import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import { BACK, BLOCK, BOX, COURT, FLOORS, PLANT, rect, SAW, VESTIBULE, WING, type AB } from './daniels-building-plan.ts';
import { at3, bar, fence, hull, lines, prism, range, SIDES, slab, slates, wallAt } from './daniels-building-stone.ts';
import { glazing } from './glass-walls.ts';
import { nearOnly } from './near-only.ts';
import type { Pt } from './newman-centre-pieces.ts';
import type { Face } from './stonework.ts';

const PANEL = '#9b9c9c', PANEL2 = '#74777a', RIB = '#b9b9b6', EDGE = '#c3c3bf', FIN = '#5b5f64', DARK = '#363a3e', DARK2 = '#25292c', FRAME = '#2b3033', GLASS = '#66736f', CONCRETE = '#bdbcb6', WHITE = '#cfd2d0', SEDUM = '#5f553f', SEDUM2 = '#524a37', PAVER = '#c9cac5', SKYLIGHT = '#3f6e64', STEEL = '#c6c9c8', SOFFIT = '#aab4cc';
export { CONCRETE, STEEL };

const TOPS: readonly Pt[] = [[-29.9, 17.2], [-20, 14.95], [-13.6, 14.8], [-9.2, 15.3]];
const topAt = (b: number): number => { const i = Math.max(1, Math.min(TOPS.length - 1, TOPS.findIndex(([v]) => v >= b))), [p, q] = [TOPS[i - 1]!, TOPS[i]!]; return p[1] + ((q[1] - p[1]) * (b - p[0])) / (q[0] - p[0]); };
const TIERS = [8.4, 11.1] as const, PITCH = 3.25, WIDE = 2.5, DARK0 = -29.9 + 5 * PITCH;
const flank = (d: 1 | -1): RoofPart[] => {
  const { F, s } = d > 0 ? wallAt([BLOCK.half, BLOCK.fold], [BLOCK.half, BLOCK.n]) : wallAt([-BLOCK.half, BLOCK.n], [-BLOCK.half, BLOCK.fold]), foot = d > 0 ? 3 : 1.2;
  const [near, far, pane] = d > 0 ? [0.1, 0.2, 0.05] : [0.06, 0.5, 0.44];
  const span = (p: number, q: number): { s0: number; s1: number } => ({ s0: Math.min(s(p), s(q)), s1: Math.max(s(p), s(q)) });
  const leaf = (b0: number, b1: number, y0: number, y1: number | null, t0: number, out0: number, out1: number, colour: string, up = 0): RoofPart & { type: 'crystal' } => {
    const y = (b: number): number => y1 ?? topAt(b) + up, P = (b: number, t: number, v: number): CrystalPoint => F.at3(s(b), t, v);
    return { type: 'crystal', colour, corners: [P(b0, t0, y0), P(b1, t0, y0), P(b0, out0, y0), P(b1, out1, y0), P(b0, t0, y(b0)), P(b1, t0, y(b1)), P(b0, out0, y(b0)), P(b1, out1, y(b1))] };
  };
  const cuts = [foot, ...TIERS, null] as const, slots: RoofPart[] = [], panels: RoofPart[] = [], ribs: CrystalPoint[][] = [];
  range(5).forEach((i) => {
    const b0 = -29.9 + i * PITCH, b1 = b0 + WIDE, b2 = b0 + PITCH;
    cuts.slice(0, -1).forEach((lo, k) => {
      const y1 = cuts[k + 1] ?? null, y0 = lo! + (k ? 0.05 : 0);
      panels.push(leaf(b0, b1, y0, y1 === null ? null : y1 - 0.05, i ? -0.1 : -0.55, near, far, PANEL, -0.05));
      const top = (b: number): number => (y1 ?? topAt(b)) - 0.12, q = [F.at3(s(b0), near, y0 + 0.06), F.at3(s(b1), far, y0 + 0.06), F.at3(s(b1), far, top(b1)), F.at3(s(b0), near, top(b0))];
      ribs.push(d > 0 ? [q[1]!, q[0]!, q[3]!, q[2]!] : q);
      slots.push(...glazing(F, { ...span(b1 + 0.03, b2 - 0.02), y0: y0 + 0.05, y1: (y1 ?? Math.min(topAt(b1), topAt(b2)) - 0.35) - 0.1 }, 1, 2, FRAME, GLASS, { out: pane + 0.05, bar: 0.09 }));
    });
    if (d < 0) panels.push(leaf(b2 - 0.02, b2 + 0.12, foot, null, -0.1, 0.58, 0.58, EDGE, 0.03));
  });
  const cap = TOPS.slice(1).map((q, i): RoofPart => { const p = TOPS[i]!; return { type: 'crystal', colour: DARK, corners: [-0.62, 0.16].flatMap((t) => [p, q].flatMap(([b, y]) => [F.at3(s(b), t, y - 0.16), F.at3(s(b), t, y + 0.06)])) }; });
  const tiers = cuts.slice(0, -1).map((lo, k) => [lo!, cuts[k + 1] ?? null] as const), fins = 10, wide = (BLOCK.fold - DARK0) / fins;
  const glass = (b0: number, b1: number, out: number): RoofPart[] => tiers.flatMap(([lo, hi]) => glazing(F, { ...span(b0, b1), y0: lo + 0.45, y1: (hi ?? topAt(b0) - 0.4) - 0.15 }, Math.max(1, Math.round((b1 - b0) / 0.9)), 2, FRAME, GLASS, { out, bar: 0.08 }));
  return [
    leaf(-29.3, DARK0, 0, null, -0.5, 0.04, 0.04, DARK), leaf(-29.9, DARK0, 0, foot + 0.02, -0.55, 0.12, 0.12, CONCRETE), ...panels, ...slots, ...cap,
    { type: 'scoreLines', faces: ribs, dir: 'ribs', pitch: d > 0 ? 0.41 : 0.36, width: d > 0 ? 0.17 : 0.035, out: 0.012, colour: d > 0 ? RIB : PANEL2 }, leaf(DARK0, BLOCK.fold, 0, null, -0.5, 0.1, 0.1, DARK),
    ...(d > 0
      ? [...glass(DARK0 + 0.1, DARK0 + 0.85, 0.16), ...glass(-10.6, -9.55, 0.16), ...nearOnly(TIERS.map((y) => { const { s0, s1 } = span(DARK0, BLOCK.fold); return bar(F, s0, s1, y - 0.06, y + 0.06, 0.14, DARK2); }))]
      : [...glass(DARK0 + 0.25, BLOCK.fold - 0.3, 0.16), ...nearOnly(range(fins).map((i) => { const b = DARK0 + (i + 0.6) * wide; return leaf(b - 0.035, b + 0.035, foot - 0.6, null, 0.1, 0.42, 0.42, FIN, -0.1); }))]),
    { type: 'crystal', colour: FIN, corners: [-0.3, 0.3].flatMap((t) => [[-9.35, 0], [-9.1, 0], [-9.75, 15.35], [-9.95, 15.35]].map(([b, y]) => F.at3(s(b!), t, y!))) },
    ...(() => { const G = (d > 0 ? [[26.4, -5.9], [26.4, -7.6], [BLOCK.half, BLOCK.fold]] : [[-BLOCK.half, BLOCK.fold], [-26.4, -7.6], [-26.4, -5.2]]) as AB[]; return G.slice(1).map((q, i): RoofPart => { const { F: W } = wallAt(G[i]!, q); return bar(W, 0, W.length, 0, 14.9, 0.05, DARK2); }); })(),
  ];
};

const prow = (d: 1 | -1): RoofPart[] => {
  const p = (a: number, b: number, y: number): [number, number, number] => [d * a, b, y], corners = [[28.3, -7.5, 17.6], [28.3, -2.2, 15.6], [20.9, -3.6, 14.7], [24.9, -8.9, 14.8]] as const;
  const { F } = d > 0 ? wallAt([28.3, -2.2], [28.3, -7.5]) : wallAt([-28.3, -7.5], [-28.3, -2.2]), l = F.length, [hi, lo] = [17.6, 15.6], at = (s: number): number => (d > 0 ? s : l - s);
  const shape: Pt[] = [[at(0), 8], [at(l), 8], [at(l), hi], [at(0), lo]];
  return [
    hull(DARK, ...corners.flatMap(([a, b, y]) => [p(a, b, 0), p(a, b, y - 0.1)])), hull('#7f8689', ...corners.flatMap(([a, b, y]) => [p(a, b, y - 0.12), p(a, b, y)])),
    ...(d > 0 ? [lines(F, shape, 0, 'ribs', 1.1, 0.03, DARK2)] : nearOnly(range(11).map((i) => { const q = (i + 0.5) * (l / 11), y = hi + ((lo - hi) * q) / l; return bar(F, q - 0.035, q + 0.035, 8, y - 0.1, 0.3, FIN); }))), ...glazing(F, { s0: Math.min(at(l - 1.6), at(l - 2.35)), s1: Math.max(at(l - 1.6), at(l - 2.35)), y0: 9.4, y1: 16 }, 1, 3, FRAME, GLASS, { out: 0.06, bar: 0.09 }),
  ];
};

const NORTH = wallAt([BLOCK.half, BLOCK.n], [-BLOCK.half, BLOCK.n]), GLAZED = { half: 27.2, knee: 13.6, mid: 13.9, end: 15.6, n: 36 } as const;
const topN = (a: number): number => GLAZED.mid + ((GLAZED.end - GLAZED.mid) * Math.max(0, Math.abs(a) - GLAZED.knee)) / (GLAZED.half - GLAZED.knee);
const front = (): RoofPart[] => {
  const { F, s } = NORTH, w = (2 * GLAZED.half) / GLAZED.n, rows = [0.06, 2.55, FLOORS[0], 6.9, FLOORS[1], FLOORS[2], 15.9] as const, out = 0.12;
  const field = (a0: number, a1: number): RoofPart => {
    const s0 = s(a1), n = Math.round((a1 - a0) / w);
    return {
      type: 'crystal', colour: FRAME, glass: GLASS, corners: [-0.1, out].flatMap((t) => [[a0, 0], [a1, 0], [a1, topN(a1)], [a0, topN(a0)]].map(([a, y]) => F.at3(s(a!), t, y!))),
      bands: range(n).flatMap((i) => rows.slice(1).map((y1, k) => { const q = s0 + (i + 0.5) * w; return { from: F.at3(q, out, rows[k]! + 0.05), to: F.at3(q, out, y1 - (y1 === FLOORS[0] || y1 === FLOORS[1] ? 0.24 : 0.05)), width: w - 0.1 }; })),
    };
  };
  const { half: h, knee: k } = GLAZED, cap = (a0: number, a1: number): RoofPart => ({ type: 'crystal', colour: DARK, corners: [-0.55, 0.2].flatMap((t) => [a0, a1].flatMap((a) => [topN(a) - 0.02, topN(a) + 0.62].map((y) => F.at3(s(a), t, y)))) });
  const door = (a: number): RoofPart[] => [
    ...nearOnly([bar(F, s(a) - 1.02, s(a) + 1.02, 2.38, 2.5, 0.3, FRAME), ...[-1.02, 0, 1.02].map((q) => bar(F, s(a) + q - 0.05, s(a) + q + 0.05, 0, 2.4, 0.26, FRAME)), ...SIDES.map((q) => bar(F, s(a) + q * 0.13 - 0.015, s(a) + q * 0.13 + 0.015, 0.8, 1.5, 0.32, STEEL))]),
  ];
  return [
    field(-h, -k), field(-k, k), field(k, h), cap(-h - 0.5, -k), cap(-k, k), cap(k, h + 0.5),
    ...nearOnly([...range(GLAZED.n + 1).map((i) => { const a = -h + i * w; return bar(F, s(a) - 0.035, s(a) + 0.035, 0, topN(a), 0.32, FRAME, 0.1); }), ...FLOORS.slice(0, 2).map((y) => bar(F, s(h), s(-h), y - 0.24, y + 0.03, 0.18, DARK2)), ...range(9).map((i) => bar(F, s(-h + (4 * i + 3) * w), s(-h + (4 * i + 2) * w), 10.05, 10.13, 0.17, FRAME))]),
    ...door(4.53), ...door(-4.53),
  ];
};

const saw = (d: 1 | -1): RoofPart[] => {
  const p = (a: number, b: number, y: number): [number, number, number] => [d * a, b, y], h = SAW.half;
  return SAW.rows.slice(0, 3).flatMap((n, i): RoofPart[] => {
    const s = SAW.rows[i + 1]!, inner = i < 2 ? 5 : 0.02, y = i < 2 ? 17.35 : 16.9, high = 19.4;
    const N = d > 0 ? wallAt([h, n], [inner, n]) : wallAt([-inner, n], [-h, n]), top = (a: number): number => y + ((high - y) * (a - inner)) / (h - inner);
    const P = (a: number, t: number, v: number): CrystalPoint => N.F.at3(N.s(d * a), t, v), low = i < 2 ? 6.6 : 2.5, wide = (h - 0.7 - low) / 6;
    return [
      hull(WHITE, p(h, n, high), p(inner, n, y), p(0.02, s, 16.65), p(h, s, 16.65), p(h, n, 14.6), p(inner, n, 14.6), p(0.02, s, 14.6), p(h, s, 14.6)),
      { type: 'crystal', colour: DARK, corners: [-0.1, 0.12].flatMap((t) => [P(h, t, high + 0.12), P(inner, t, y + 0.12), P(h, t, 15.9), P(inner, t, 15.9)]) },
      { type: 'crystal', colour: FRAME, glass: '#7f8a80', corners: [0, 0.16].flatMap((t) => [P(low, t, 16.5), P(h - 0.7, t, 16.5), P(h - 0.7, t, top(h - 0.7) - 0.85), P(low, t, Math.max(16.6, top(low) - 0.75))]), bands: range(6).map((k) => ({ from: P(low + (k + 0.5) * wide, 0.16, 16.56), to: P(low + (k + 0.5) * wide, 0.16, 19.4), width: wide - 0.1 })) },
      ...(i < 2 ? [
        { ...hull('#5b6a67', p(0, n, 18.35), p(5, n, 17.35), p(0, s, 16.7), p(0, n, 14.6), p(5, n, 14.6), p(0, s, 14.6)), glass: SKYLIGHT, bands: [{ from: at3(d * 2.2, n, 17.9), to: at3(d * 0.4, s, 16.6), width: 9 }] } as RoofPart,
        slates([[p(0, n, 18.41), p(5, n, 17.41), p(0, s, 16.76)]], 0.95, FRAME, { dir: 'ribs', width: 0.06, out: 0.03 }),
      ] : []),
    ];
  });
};
const plant = (d: 1 | -1): RoofPart[] => {
  const [a0, a1] = [Math.min(d * PLANT.in, d * PLANT.out), Math.max(d * PLANT.in, d * PLANT.out)], { n, s, foot, top } = PLANT, t = 0.35;
  const beam = (p: AB, q: AB): RoofPart => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = (-(q[1] - p[1]) / l) * 0.13, v = ((q[0] - p[0]) / l) * 0.13; return prism([[p[0] + u, p[1] + v], [q[0] + u, q[1] + v], [q[0] - u, q[1] - v], [p[0] - u, p[1] - v]], top - 0.3, top - 0.05, STEEL); };
  return [
    slab(a0 - 0.05, n - 0.05, a0 + t, s + 0.05, 14.3, top, DARK), slab(a1 - t, n - 0.05, a1 + 0.05, s + 0.05, 14.3, top, DARK), slab(a0, n - 0.05, a1, n + t, 14.3, top, DARK), slab(a0, s - t, a1, s + 0.05, 14.3, top, DARK),
    slab(a0 + t, n + t, a1 - t, s - t, foot - 0.02, foot + 0.06, '#5d6162'), ...[-22.4, -18.6].map((b) => slab((a0 + a1) / 2 - 1.1, b - 1.1, (a0 + a1) / 2 + 1.1, b + 1.1, foot, foot + 1.3, '#8e9493')),
    ...[[[a0, n], [a1, -18.2]], [[a1, -18.2], [a0, s]], [[a0, -18.2], [a1, -18.2]]].map(([p, q]) => beam(p as unknown as AB, q as unknown as AB)),
    ...lineWalls([[a0 - 0.05, n - 0.05], [a1 + 0.05, n - 0.05], [a1 + 0.05, s + 0.05], [a0 - 0.05, s + 0.05]], 14.4, top - 0.05),
  ];
};
const lineWalls = (ring: readonly AB[], y0: number, y1: number): RoofPart[] => ring.map((l, i): RoofPart => { const { F } = wallAt(ring[(i + 1) % ring.length]!, l); return lines(F, [[0, y0], [F.length, y0], [F.length, y1], [0, y1]], 0, 'ribs', 0.4, 0.05, DARK2); });
const roofs = (): RoofPart[] => {
  const { half: h, n, s, top } = BOX, t = 0.4, box = rect(-h - 0.06, n - 0.06, h + 0.06, s + 0.06);
  return [
    slab(-27.2, -28.8, 27.2, BLOCK.fold, BLOCK.top - 0.1, BLOCK.top + 0.08, WHITE), slab(-26.3, BLOCK.fold - 0.1, 26.3, -4, BLOCK.top - 0.1, BLOCK.top + 0.06, WHITE), slab(-WING.in - 0.4, -4.1, WING.in + 0.4, BACK.n, COURT - 0.1, COURT + 0.06, WHITE), slab(-WING.in - 0.2, BACK.n - 0.1, WING.in + 0.2, 19.5, BACK.top - 0.1, BACK.top + 0.06, WHITE),
    hull(DARK, [-13.7, -28.6, 14.42], [13.7, -28.6, 14.42], [0, SAW.rows[0] - 0.05, 18.4], [-13.7, SAW.rows[0] - 0.05, 14.42], [13.7, SAW.rows[0] - 0.05, 14.42], [0, -28.6, 14.2]), slates([[[-13.7, -28.6, 14.42], [13.7, -28.6, 14.42], [0, SAW.rows[0] - 0.05, 18.4]]], 0.45, DARK2, { dir: 'ribs', width: 0.06, out: 0.02 }),
    ...SIDES.flatMap((d) => [
      ...saw(d), ...plant(d),
      prism(([[17.5, -11.5], [22.8, -11.5], [21.8, -8.6], [16, -4.6], [15.5, -7.2]] as AB[]).map(([a, b]): AB => [d * a, b]), 14.3, 17.35, DARK), prism(([[17.8, -11.2], [22.3, -11.2], [21.4, -8.8], [16.2, -5.2], [15.9, -7]] as AB[]).map(([a, b]): AB => [d * a, b]), 17.3, 17.42, SEDUM),
      hull(SEDUM, ...([[15.6, -1, 16.4], [15.6, 8.7, 17.8], [20.4, -1, 15], [20.4, 14.3, 15.1], [9.5, 14.3, 14.7], [9.5, 8.7, 15.8], [15.6, -1, 14.1], [20.4, -1, 14.1], [20.4, 14.3, 13.7], [9.5, 14.3, 13.7]] as const).map(([a, b, y]): [number, number, number] => [d * a, b, y])),
    ]),
    slab(-h - 0.06, n - 0.06, -h + t, s + 0.06, COURT, top + 0.3, DARK), slab(h - t, n - 0.06, h + 0.06, s + 0.06, COURT, top + 0.3, DARK), slab(-h, n - 0.06, h, n + t, COURT, top + 0.3, DARK), slab(-h, s - t, h, s + 0.06, COURT, top + 0.3, DARK), ...lineWalls(box, 16.4, top + 0.28),
    ...fence([...box, box[0]!].map(([a, b]) => [a, b, top + 0.3] as const), 0.95, DARK2, { pitch: 0.3, width: 0.06, posts: false }),
    slab(-h + t, n + t, h - t, s - t, top - 0.05, top + 0.04, SEDUM2), slab(-12.7, -5, 12.7, 6.4, top, top + 0.07, PAVER), slab(-11.6, -4, 11.6, 0.1, top, top + 0.12, SEDUM), slab(-11.6, 1.3, 11.6, 5.4, top, top + 0.12, SEDUM),
    ...nearOnly([...range(11).map((i) => slab(-11.6 + (i + 1) * 1.93 - 0.04, -4, -11.6 + (i + 1) * 1.93 + 0.04, 5.4, top + 0.05, top + 0.14, PAVER)), ...range(6).flatMap((i) => [n + 1.2, s - 1.2].map((b) => slab(-10.5 + i * 4.2 - 0.5, b - 0.7, -10.5 + i * 4.2 + 0.5, b + 0.7, top, top + 0.1, PAVER)))]),
  ];
};

const glassDoors = (F: Face, s: number, half = 0.95, out = 0.14): RoofPart[] => nearOnly([bar(F, s - half - 0.05, s + half + 0.05, 2.3, 2.42, out + 0.06, FRAME, out - 0.05), ...[-half, 0, half].map((q) => bar(F, s + q - 0.05, s + q + 0.05, 0.02, 2.32, out + 0.05, FRAME, out - 0.05)), ...SIDES.map((q) => bar(F, s + q * 0.13 - 0.015, s + q * 0.13 + 0.015, 0.8, 1.5, out + 0.1, STEEL, out))]);
const east = (): RoofPart[] => {
  const [p, q, r, u] = VESTIBULE.plan as [AB, AB, AB, AB], faces = [wallAt(q, p), wallAt(r, q), wallAt(u, r)] as const, [N, E, S] = faces, m = E.s(-11);
  return [
    hull(CONCRETE, [27.5, -19.3, 3.2], [35.2, -10, 3.2], [27.5, -8.4, 3.2], [27.5, -19.3, 3.42], [35.2, -10, 4.65], [27.5, -8.4, 4.5]), prism(VESTIBULE.plan, 2.85, 3.22, FRAME),
    hull(SOFFIT, ...[3.17, 3.21].flatMap((y): [number, number, number][] => [[27.7, -19, y], [35, -10.02, y], [27.7, -8.5, y]])), ...[q, r].map(([a, b]) => prism(rect(a - 0.12, b - 0.12, a + 0.12, b + 0.12), 0, 2.9, FRAME)),
    ...glazing(N.F, { s0: 0.05, s1: N.F.length - 0.05, y0: 0.05, y1: 2.9 }, 4, 1, FRAME, GLASS, { out: 0.1 }), ...glazing(E.F, { s0: 0.05, s1: E.F.length - 0.05, y0: 0.05, y1: 2.9 }, 3, 1, FRAME, GLASS, { out: 0.1 }), ...glazing(S.F, { s0: 0.05, s1: S.F.length - 0.05, y0: 0.05, y1: 2.9 }, 3, 1, FRAME, GLASS, { out: 0.1 }), ...glassDoors(E.F, m, 0.95, 0.12),
  ];
};
const west = (): RoofPart[] => {
  const { F, s } = wallAt([-BLOCK.half, BLOCK.n], [-BLOCK.half, BLOCK.fold]), m = s(-10.5);
  return [
    hull(CONCRETE, ...([[-27.7, -12, 5], [-34.7, -12.4, 5.75]] as const).flatMap(([a, b, y]): [number, number, number][] => [[a, b - 0.17, 0], [a, b + 0.17, 0], [a, b - 0.17, y], [a, b + 0.17, y]])),
    hull(CONCRETE, [-27.7, -11.9, 4.2], [-34.2, -12.3, 4.55], [-27.7, -6.25, 2.85], [-31.2, -6.45, 2.85], [-27.7, -11.9, 4.75], [-34.2, -12.3, 5.15], [-27.7, -6.25, 3.35], [-31.2, -6.45, 3.35]), hull(SOFFIT, ...[-0.08, 0.02].flatMap((y): [number, number, number][] => [[-27.8, -11.75, 4.2 + y], [-34, -12.05, 4.52 + y], [-27.8, -6.4, 2.87 + y], [-31.1, -6.55, 2.87 + y]])), prism([[-31.2, -6.5], [-27.6, -6.4], [-27.6, -6.15], [-31.2, -6.25]], 0, 3.1, CONCRETE),
    ...glazing(F, { s0: m - 1.05, s1: m + 1.05, y0: 0.03, y1: 2.42 }, 2, 1, FRAME, GLASS, { out: 0.24 }), ...glassDoors(F, m, 1, 0.26),
  ];
};

export const addition = (): RoofPart[] => [...SIDES.flatMap((d) => [...flank(d), ...prow(d)]), ...front(), ...roofs(), ...east(), ...west()];
