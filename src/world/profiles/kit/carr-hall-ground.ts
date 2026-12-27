import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { LocalXZ, RoofPart } from '../../appearance/profile.ts';
import { APPROACH, at3, BASIN, BED_WALL, BEDS, BEECH, BOWL, BUSHES, eight, exact, FENCE, FLAGS, GARDEN, GATE, GUIDE, HALL, HEART, HEDGE, JOIN, LAMP, PLAQUE, place, rect, wall, WING, type UV } from './carr-hall-plan.ts';
import { CONCRETE, COPPER, dice, IRON, PATINA, PAVING, range, slab, YEW } from './carr-hall-stone.ts';
import type { FleckFace } from '../../appearance/parts/flecks.ts';
import { nearOnly } from './near-only.ts';


const next = dice(812);
const ring = (c: UV, r: number, n: number, turn = 0): UV[] => range(n).map((i) => { const a = turn + (2 * Math.PI * i) / n; return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]; });
const lift = (pts: readonly UV[], y: number): CrystalPoint[] => pts.map(([u, v]) => at3(u, v, y));
const hull = (colour: string, ...corners: CrystalPoint[][]): RoofPart => ({ type: 'crystal', colour, corners: corners.flat() });
const box = (u0: number, v0: number, u1: number, v1: number, y0: number, y1: number, colour: string): RoofPart => hull(colour, lift(rect(u0, v0, u1, v1), y0), lift(rect(u0, v0, u1, v1), y1));

const mix = (p: UV, q: UV, t: number): UV => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const line = (p: UV, q: UV): RoofPart => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), a = ((q[1] - p[1]) / l) * 0.008, b = (-(q[0] - p[0]) / l) * 0.008; return hull('#8f8373', lift([[p[0] + a, p[1] + b], [q[0] + a, q[1] + b], [q[0] - a, q[1] - b], [p[0] - a, p[1] - b]], 0.02), lift([[p[0] + a, p[1] + b], [q[0] + a, q[1] + b], [q[0] - a, q[1] - b], [p[0] - a, p[1] - b]], 0.034)); };

function bush(c: UV, r: number, h: number, colour: string, y = 0): RoofPart[] {
  const t = next(), n = 9, mound = (m: UV, a: number, b: number, col: string): RoofPart => hull(col, ...([[0, 0.8], [0.3, 1], [0.68, 0.86], [0.92, 0.5], [1, 0.16]] as const).map(([v, w]) => lift(ring(m, a * w, n, t + v), y + v * b)));
  const tuft = (k: number): RoofPart => { const a = 2 * Math.PI * (t + k * 0.43); return mound([c[0] + r * 0.42 * Math.cos(a), c[1] + r * 0.42 * Math.sin(a)], r * 0.62, h * (0.95 + 0.12 * k), YEW[(k + 1) % 4]!); };
  return [mound(c, r, h, colour), ...nearOnly([tuft(0), tuft(1)])];
}

function approach(): RoofPart[] {
  const { wall: u0, thick, v0, v1, top } = APPROACH, u1 = u0 + thick, [lu, lv] = LAMP, parts: RoofPart[] = [], near: RoofPart[] = [];
  parts.push(box(u0 - 0.03, v0, u1 + 0.03, v1 + 0.03, 0, top - 0.13, CONCRETE), box(u0 - 0.05, v0, u1 + 0.05, v1 + 0.06, top - 0.13, top, '#b4afa3'));
  near.push(...range(4).map((i) => box(u0 - 0.036, v0 + 1.2 + i * 1.3, u1 + 0.036, v0 + 1.215 + i * 1.3, 0.02, top - 0.13, '#8f8a7e')));
  parts.push(box(lu - 0.27, lv - 0.27, lu + 0.27, lv + 0.42, 0, 0.98, CONCRETE), box(lu - 0.2, lv - 0.2, lu + 0.2, lv + 0.2, 0.98, 2.34, '#beb7a8'), box(lu - 0.21, lv - 0.21, lu + 0.21, lv + 0.21, 2.34, 2.42, PATINA));
  const L = 0.17, pane = (a: UV, b: UV) => ({ from: at3(...a, 2.61), to: at3(...b, 2.61), width: 0.34 });
  parts.push({ type: 'crystal', colour: '#6d7a70', glass: '#d9d8c8', corners: [...lift(rect(lu - L, lv - L, lu + L, lv + L), 2.42), ...lift(rect(lu - L, lv - L, lu + L, lv + L), 2.8)],
    bands: [pane([lu - 0.14, lv + L], [lu + 0.14, lv + L]), pane([lu - 0.14, lv - L], [lu + 0.14, lv - L]), pane([lu - L, lv - 0.14], [lu - L, lv + 0.14]), pane([lu + L, lv - 0.14], [lu + L, lv + 0.14])] });
  parts.push(hull(COPPER, lift(rect(lu - 0.25, lv - 0.25, lu + 0.25, lv + 0.25), 2.8), lift(rect(lu - 0.24, lv - 0.24, lu + 0.24, lv + 0.24), 2.84), [at3(lu, lv, 3.06)]));
  parts.push({ type: 'block', outline: ([[JOIN.e + 1.25, WING.s + 0.06], [u0 - 0.05, WING.s + 0.06], [u0 - 0.05, 4.05], [19.95, 4.05], [18.6, 2.4], [19.3, 1.7], [19.3, -2.5]] as UV[]).map(([u, v]) => exact(u, v)), y: 0, height: 0.03, colour: PAVING });
  const [pu, pv] = PLAQUE, P = (a: number, b: number, y: number): CrystalPoint => at3(pu + a, pv + b, y);
  near.push(hull('#8f8c85', lift(rect(pu - 0.6, pv - 0.6, pu + 0.6, pv + 0.6), 0).map((c) => [c[0], -0.02, c[2]] as CrystalPoint), lift(rect(pu - 0.42, pv - 0.42, pu + 0.42, pv + 0.42), 0.12)));
  parts.push(box(pu - 0.05, pv - 0.04, pu + 0.05, pv + 0.04, 0, 0.98, '#26282a'), hull('#6b2a35', [P(-0.42, 0.24, 0.86), P(0.42, 0.24, 0.86), P(-0.42, -0.24, 1.18), P(0.42, -0.24, 1.18), P(-0.42, 0.26, 0.9), P(0.42, 0.26, 0.9), P(-0.42, -0.22, 1.22), P(0.42, -0.22, 1.22)]));
  return [...parts, ...nearOnly(near)];
}

function planting(): RoofPart[] {
  const { u0, u1, v0, v1, top } = HEDGE, parts: RoofPart[] = [];
  const cuts = [u0, 3.6, 6.4, 9.1, u1], tops = [top, top - 0.05, top + 0.03, top - 0.02];
  range(4).forEach((i) => { const a = cuts[i]!, b = cuts[i + 1]! + 0.05; parts.push(hull(YEW[i % 3]!, lift(rect(a, v0, b, v1), 0), lift(rect(a, v0 - 0.02, b, v1 + 0.03), tops[i]! * 0.7), lift(rect(a + 0.02, v0 + 0.08, b - 0.02, v1 - 0.08), tops[i]!))); });
  const front = wall([u0, v1], [u1, v1]), side = wall([u0, v0], [u0, v1]), leaves: FleckFace[] = [[front, 0.05], [side, 0.02]].map(([F, t]) => ({ left: (F as typeof front).at(0.05, t as number), right: (F as typeof front).at((F as typeof front).length - 0.05, t as number), y0: 0.05, y1: top * 0.72 }));
  parts.push({ type: 'flecks', faces: leaves, density: 34, size: 0.2, colours: ['#46562f', '#2e3b23', '#52643a', '#3b4a2a'], out: 0.03 });
  parts.push({ type: 'block', outline: ([[22.65, WING.s - 0.02], [51.4, WING.s - 0.02], [51.4, 4.2], [22.65, 4.2]] as UV[]).map(([u, v]) => exact(u, v)), y: 0, height: 0.045, colour: '#6d8140' });
  for (const [u, v, r, h, k] of [[38.3, -2.2, 1.15, 1.9, 0], [39.9, -2.35, 1.35, 2.35, 1], [41.4, -2.3, 1.05, 1.8, 2]] as const) parts.push(...bush([u, v], r, h, ['#6b7038', '#747a3e', '#626a36'][k]!));
  for (const [i, [p, r, h]] of BUSHES.entries()) parts.push(...bush(p, r, h, i === 1 ? '#5f7a3c' : YEW[i % 4]!));
  for (const [v0, v1] of [[-8.0, -3.9], [-15.0, -11.1]] as const) {
    parts.push(hull(YEW[1], lift(rect(WING.e + 0.12, v0, WING.e + 1.35, v1), 0), lift(rect(WING.e + 0.1, v0, WING.e + 1.4, v1), 0.42), lift(rect(WING.e + 0.16, v0 + 0.08, WING.e + 1.3, v1 - 0.08), 0.62)), box(WING.e + 1.5, v0 - 0.15, WING.e + 1.64, v1 + 0.15, 0, 0.14, CONCRETE), box(WING.e + 0.06, v0 - 0.15, WING.e + 1.5, v0 - 0.02, 0, 0.14, CONCRETE), box(WING.e + 0.06, v1 + 0.02, WING.e + 1.5, v1 + 0.15, 0, 0.14, CONCRETE));
    const F = wall([WING.e + 1.4, v1], [WING.e + 1.4, v0]);
    parts.push({ type: 'flecks', faces: [{ left: F.at(0.03, 0), right: F.at(F.length - 0.03, 0), y0: 0.04, y1: 0.46 }], density: 40, size: 0.17, colours: ['#46562f', '#2e3b23', '#52643a', '#3b4a2a'], out: 0.03 });
  }
  for (const [u0, v0, u1, v1] of [[WING.e + 0.03, -10.95, WING.e + 2.6, -8.15], [13, -19.8, 16.6, HALL.n - 0.03]] as const) parts.push({ type: 'block', outline: rect(u0, v0, u1, v1).map(([u, v]) => exact(u, v)), y: 0, height: 0.03, colour: PAVING });
  parts.push({ type: 'block', outline: rect(20.4, -17.75, 48.4, WING.n - 0.02).map(([u, v]) => exact(u, v)), y: 0, height: 0.04, colour: '#6e594a' }, box(20.4, -17.9, 48.4, -17.75, 0, 0.13, CONCRETE));
  const heads: RoofPart[] = [];
  for (const i of range(17)) {
    const p: UV = [21.4 + i * 1.6 + next() * 0.5, WING.n - 0.95 - (i % 3) * 0.42], r = 0.52 + next() * 0.25, h = 0.62 + next() * 0.32;
    parts.push(...bush(p, r, h, ['#40602f', '#4a6a35', '#38562b'][i % 3]!));
    for (const _ of range(4)) { const a = Math.PI * (1 + next()), k = r * (0.4 + next() * 0.45), q: UV = [p[0] + k * Math.cos(a), p[1] + k * Math.sin(a)], y = h * (0.75 + next() * 0.25); heads.push(hull(['#b9c49a', '#a5b385'][Math.floor(next() * 2)]!, lift(ring(q, 0.1, 6), y), [at3(q[0], q[1], y + 0.13)], lift(ring(q, 0.06, 6), y - 0.06))); }
  }
  return [...parts, ...nearOnly(heads)];
}

function gate(): RoofPart[] {
  const parts: RoofPart[] = [], near: RoofPart[] = [];
  for (const [i, [u, v]] of GATE.entries()) {
    parts.push(box(u - 0.38, v - 0.38, u + 0.38, v + 0.38, 0, 0.12, CONCRETE), box(u - 0.17, v - 0.17, u + 0.17, v + 0.17, 1.42, 1.52, IRON), hull(IRON, lift(rect(u - 0.17, v - 0.17, u + 0.17, v + 0.17), 1.52), lift(rect(u - 0.08, v - 0.08, u + 0.08, v + 0.08), 1.6)));
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) parts.push(box(u + a * 0.14 - 0.03, v + b * 0.14 - 0.03, u + a * 0.14 + 0.03, v + b * 0.14 + 0.03, 0.12, 1.42, IRON));
    const x = u + (i ? 0.1 : -0.1), z = v - 0.17, bar = (d0: number, d1: number, y0: number, y1: number, y2: number, y3: number): RoofPart => hull(IRON, [-0.015, 0.015].flatMap((t) => [at3(x + t, z - d0, y0), at3(x + t, z - d1, y1), at3(x + t, z - d1, y2), at3(x + t, z - d0, y3)]));
    parts.push(bar(0, 1.1, 0.14, 0.14, 0.19, 0.19), bar(0, 1.1, 1.28, 0.98, 1.03, 1.33), bar(1.07, 1.11, 0.14, 0.14, 1.0, 1.0));
    near.push(...range(7).map((k) => { const d = 0.13 + k * 0.135; return bar(d, d + 0.02, 0.16, 0.16, 1.3 - 0.27 * d, 1.3 - 0.27 * d); }));
  }
  const [u, v] = GUIDE;
  parts.push(box(u - 0.38, v - 0.38, u + 0.38, v + 0.38, 0, 0.12, CONCRETE), hull('#5b6062', lift(ring(GUIDE, 0.05, 8), 0), lift(ring(GUIDE, 0.05, 8), 2.5)), box(u - 0.7, v - 0.02, u + 0.75, v + 0.02, 2.26, 2.42, '#e6e8e8'), box(u - 0.05, v - 0.025, u + 0.75, v + 0.025, 2.06, 2.2, '#e6e8e8'), box(u - 0.09, v - 0.03, u + 0.09, v + 0.03, 2.44, 2.6, '#2c5fa8'));
  return [...parts, ...nearOnly(near)];
}

function garden(): RoofPart[] {
  const parts: RoofPart[] = [], near: RoofPart[] = [], EARTH = '#544b3f', flat = (pts: readonly UV[], y: number, h: number, colour: string): RoofPart => ({ type: 'block', outline: pts.map(([u, v]) => exact(u, v)), y, height: h, colour });
  const [gu, gv] = GARDEN;
  parts.push(flat(FLAGS, 0, 0.03, '#bdb3a4'), flat([[gu - 1, gv - 6.9], [gu + 1, gv - 6.9], [-11.6, -17.4], [-13.7, -17.4]], 0, 0.026, '#a7a49d'));
  for (const r of [2.5, 3.75, 5, 6.2]) { const o = eight(r); near.push(...range(8).map((i) => line(o[i]!, o[(i + 1) % 8]!))); }
  near.push(...range(16).map((i) => { const a = (i * Math.PI) / 8, k = i % 2 ? 6.55 : 7.1; return line([gu + 1.3 * Math.cos(a), gv + 1.3 * Math.sin(a)], [gu + k * Math.cos(a), gv + k * Math.sin(a)]); }));
  const BLACK = '#26282b', TOP = '#4b4e52', GREEN = ['#4c5d33', '#5a6b3a', '#43532e', '#66713f'];
  for (const bed of BEDS) {
    const [a, b, c, d, e] = bed as [UV, UV, UV, UV, UV], m: UV = mix(mix(a, e, 0.5), c, 0.45), inner = (p: UV, k = 0.9): UV => mix(m, p, k);
    for (const [p, q] of [[b, c], [c, d]] as const) {
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n: UV = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l], out = (n[0] * (p[0] - m[0]) + n[1] * (p[1] - m[1]) > 0 ? 1 : -1), side = (t: number, w: number): UV => [mix(p, q, t)[0] + n[0] * out * w, mix(p, q, t)[1] + n[1] * out * w];
      const run = (t0: number, t1: number, w0: number, w1: number, y0: number, y1: number, colour: string): RoofPart => hull(colour, lift([side(t0, w0), side(t1, w0), side(t1, w1), side(t0, w1)], y0), lift([side(t0, w0), side(t1, w0), side(t1, w1), side(t0, w1)], y1));
      parts.push(run(0, 1, -0.28, 0, 0, BED_WALL - 0.05, BLACK), run(-0.01, 1.01, -0.31, 0.03, BED_WALL - 0.05, BED_WALL, TOP));
      parts.push(...[0.2, 0.5, 0.8].map((t) => run(t - 0.085, t + 0.085, -0.27, -0.03, BED_WALL, BED_WALL + 0.12, '#33302e')));
    }
    parts.push(hull(BLACK, lift([a, mix(a, b, 1), inner(b, 0.8), inner(a, 0.8)], 0), lift([a, b, inner(b, 0.8), inner(a, 0.8)], 0.3)), hull(BLACK, lift([e, d, inner(d, 0.8), inner(e, 0.8)], 0), lift([e, d, inner(d, 0.8), inner(e, 0.8)], 0.3)), hull(EARTH, lift([a, b, c, d, e], 0), lift([a, b, c, d, e].map((p) => inner(p)), 0.26)));
    for (const i of range(13)) { const t = (i + 0.5) / 13, c0 = mix(mix(a, e, t), mix(mix(b, d, t), c, 0.7 * (1 - Math.abs(2 * t - 1))), 0.25 + 0.4 * next()), p = inner(c0, 0.92), r = 0.24 + next() * 0.12, h = 0.28 + next() * 0.24; (i % 3 ? near : parts).push(hull(GREEN[i % 4]!, lift(ring(p, r * 0.8, 7, i), 0.22), lift(ring(p, r, 7, i), 0.22 + h * 0.4), lift(ring(p, r * 0.4, 7, i), 0.22 + h))); }
  }
  parts.push(hull(TOP, lift(HEART, 0), lift(HEART, 0.32)), hull(EARTH, lift(eight(1.02), 0.2), lift(eight(1), 0.34)), box(gu - 0.34, gv - 0.34, gu + 0.34, gv + 0.34, 0.3, 0.85, '#8f887c'));
  for (const i of range(8)) { const a = (2 * Math.PI * i) / 8 + 0.3, p: UV = [gu + 0.74 * Math.cos(a), gv + 0.74 * Math.sin(a)]; near.push(hull(GREEN[i % 4]!, lift(ring(p, 0.18, 6, i), 0.32), lift(ring(p, 0.23, 6, i), 0.42), lift(ring(p, 0.1, 6, i), 0.56))); }
  const B = '#3a3630', blob = (u: number, v: number, r: number, y0: number, y1: number, colour = B): RoofPart => hull(colour, lift(ring([gu + u, gv + v], r * 0.72, 8), y0), lift(ring([gu + u, gv + v], r, 8), y0 + (y1 - y0) * 0.45), lift(ring([gu + u, gv + v], r * 0.6, 8), y1));
  parts.push(hull(B, lift(ring([gu, gv], 0.3, 9), 0.85), lift(ring([gu, gv - 0.02], 0.25, 9), 1.45), lift(ring([gu, gv + 0.03], 0.2, 9), 1.8)), hull('#413c35', lift(ring([gu, gv + 0.03], 0.2, 8), 1.72), lift(ring([gu - 0.02, gv + 0.12], 0.27, 8), 2.08), lift(ring([gu - 0.01, gv + 0.17], 0.13, 8), 2.24)), blob(-0.01, 0.27, 0.13, 2.14, 2.44, '#47423a'),
    hull(B, [at3(gu + 0.24, gv + 0.12, 2.08), at3(gu + 0.3, gv + 0.08, 2.0), at3(gu + 0.36, gv + 0.36, 1.66), at3(gu + 0.28, gv + 0.38, 1.6), at3(gu + 0.22, gv + 0.2, 1.92)]), hull(B, lift(ring([gu + 0.33, gv + 0.38], 0.022, 6), 0.85), lift(ring([gu + 0.31, gv + 0.36], 0.018, 6), 2.3)));
  const COPPER_LEAF = ['#7a5438', '#83603f', '#715033', '#8a6643'], leaves: FleckFace[] = [], { r, half, top } = BEECH, o = eight(r);
  for (const i of range(8)) {
    const p = o[i]!, q = o[(i + 1) % 8]!, l = Math.hypot(q[0] - p[0], q[1] - p[1]), d: UV = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], trim = (k: number): number => (k === 6 ? 1.35 : k === 2 ? 0.65 : -0.12), s0 = trim(i), s1 = l - trim((i + 1) % 8);
    const at = (s: number, t: number): UV => [p[0] + d[0] * s + d[1] * t, p[1] + d[1] * s - d[0] * t];
    for (const k of range(3)) { const a = s0 + ((s1 - s0) * k) / 3, b = s0 + ((s1 - s0) * (k + 1)) / 3 + (k < 2 ? 0.06 : 0), h = top - 0.05 + next() * 0.1, w = half * (0.94 + next() * 0.12), c4 = (w1: number, e: number): UV[] => [at(a + e, -w1), at(b - e, -w1), at(b - e, w1), at(a + e, w1)]; parts.push(hull(COPPER_LEAF[(i + k) % 3]!, lift(c4(w * 0.85, 0.04), 0.05), lift(c4(w, 0), h * 0.45), lift(c4(w * 0.98, 0), h * 0.86), lift(c4(w * 0.75, 0.05), h))); }
    for (const w of [1, -1]) { const F = w > 0 ? wall(at(s1, half), at(s0, half)) : wall(at(s0, -half), at(s1, -half)); leaves.push({ left: F.at(0, 0.02), right: F.at(F.length, 0.02), y0: 0.06, y1: top }); }
  }
  parts.push({ type: 'flecks', faces: leaves, density: 46, size: 0.2, colours: ['#96683d', '#7d5233', '#a67b4b', '#67442c'], out: 0.035 });
  for (const v of [-13.3, -11.9]) parts.push(box(-1.65, v, -0.75, v + 1, 0.08, 1.05, '#a5a7a3'), box(-1.7, v - 0.05, -0.7, v + 1.05, 0, 0.1, CONCRETE), ...nearOnly(range(6).map((i) => box(-1.665, v + 0.08, -1.645, v + 0.92, 0.2 + i * 0.13, 0.26 + i * 0.13, '#7f827f'))));
  const { u0, u1, v: at, h } = FENCE, F = wall([u0, at], [u1, at]), L = F.length, n = Math.round(L / 0.165);
  parts.push({ type: 'crystal', colour: '#56643a', corners: [F.at3(0, -0.62, -0.02), F.at3(L, -0.62, -0.02), F.at3(L, 0.62, -0.02), F.at3(0, 0.62, -0.02), F.at3(0.05, -0.44, 0.13), F.at3(L - 0.05, -0.44, 0.13), F.at3(L - 0.05, 0.44, 0.13), F.at3(0.05, 0.44, 0.13)] });
  const bar = (s0: number, s1: number, y0: number, y1: number, d: number): RoofPart => slab(F, s0, s1, y0, y1, d, IRON, -d);
  parts.push(bar(0, L, h - 0.2, h - 0.15, 0.02), bar(0, L, 0.18, 0.23, 0.02));
  for (const s of range(12).map((i) => (i * L) / 11)) parts.push(bar(Math.max(0, s - 0.03), Math.min(L, s + 0.03), 0, h + 0.02, 0.03));
  for (const i of range(n - 1)) {
    const s = ((i + 1) * L) / n;
    near.push(bar(s - 0.012, s + 0.012, 0.1, h - 0.06, 0.012), F.solid([[s - 0.014, h - 0.1], [s + 0.014, h - 0.1], [s + 0.03, h - 0.02], [s, h + 0.1], [s - 0.03, h - 0.02]], -0.012, 0.012, IRON), F.solid([[s - 0.016, h - 0.09], [s + 0.016, h - 0.09], [s + 0.062, h], [s + 0.05, h + 0.015], [s, h - 0.05], [s - 0.05, h + 0.015], [s - 0.062, h]], -0.01, 0.01, IRON));
  }
  return [...parts, ...nearOnly(near)];
}

function quad(): RoofPart[] {
  const parts: RoofPart[] = [], near: RoofPart[] = [], c = BASIN, n = 48, { r, thick, top } = BOWL, stones = ['#94796a', '#a08676', '#876f63', '#a99182', '#8d7568', '#9c8070'];
  const outwards = (f: CrystalPoint[]): CrystalPoint[] => { const [a, b, q] = f as [CrystalPoint, CrystalPoint, CrystalPoint], m = at3(c[0], c[1], 0), u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [q[0] - b[0], q[1] - b[1], q[2] - b[2]], nx = u[1]! * w[2]! - u[2]! * w[1]!, nz = u[0]! * w[1]! - u[1]! * w[0]!; return nx * (a[0] - m[0]) + nz * (a[2] - m[2]) > 0 ? f : [...f].reverse(); };
  const path = (radius: number): LocalXZ[] => range(n + 1).map((i) => { const a = -(2 * Math.PI * i) / n; return exact(c[0] + radius * Math.cos(a), c[1] + radius * Math.sin(a)); });
  parts.push({ type: 'wallCourse', path: path(r), y: 0, height: top - 0.07, depth: thick, colour: '#7d665b' }, { type: 'wallCourse', path: path(r + 0.03), y: top - 0.08, height: 0.08, depth: thick + 0.06, colour: '#a58e80' });
  const P = (j: number, y: number, o: number): CrystalPoint => { const a = -(2 * Math.PI * j) / n; return at3(c[0] + (r + o) * Math.cos(a), c[1] + (r + o) * Math.sin(a), y); }, tones = new Map<string, CrystalPoint[][]>(), joints: CrystalPoint[][] = [];
  for (const k of range(4)) for (const j of range(n)) {
    const y0 = k * 0.105, y1 = y0 + 0.1, odd = (j + k) % 2, colour = stones[Math.abs(Math.floor(Math.sin((Math.floor((j + (k % 2)) / 2) % (n / 2)) * 12.99 + k * 78.2) * 437.5)) % 6]!, a = P(j + 1, y0, 0), b = P(j, y0, 0);
    tones.set(colour + k, [...(tones.get(colour + k) ?? []), [a, b, P(j, y1, 0), P(j + 1, y1, 0)].reverse()]);
    if (odd) joints.push([P(j + 0.04, y0, 0), P(j, y0, 0), P(j, y1, 0), P(j + 0.04, y1, 0)].reverse());
  }
  for (const [key, faces] of tones) parts.push({ type: 'scoreLines', faces: faces.map(outwards), dir: 'courses', pitch: 99, start: Number(key.at(-1)) * 0.105 + 0.05, width: 0.092, out: 0.012, colour: key.slice(0, 7) });
  parts.push({ type: 'scoreLines', faces: joints.map(outwards), dir: 'ribs', pitch: 99, width: 0.014, out: 0.018, colour: '#5d4c43' });
  parts.push(hull('#6a5f52', lift(ring(c, r - thick + 0.04, 16), 0), lift(ring(c, r - thick + 0.04, 16), 0.34)));
  for (const i of range(40)) { const a = 2 * Math.PI * next(), d = 1.9 * Math.sqrt(next()), w = 0.06 + next() * 0.08; near.push(hull(['#8f8a82', '#a39c92', '#7c756b'][i % 3]!, lift(ring([c[0] + d * Math.cos(a), c[1] + d * Math.sin(a)], w, 5, a), 0.33), [at3(c[0] + d * Math.cos(a), c[1] + d * Math.sin(a), 0.34 + w * 0.7)])); }
  const [ox, oz] = [420.5, -300.3], p = (x: number, z: number, y: number): CrystalPoint => { const [u, v] = place(ox + x, oz + z); return at3(u, v, y); };
  const sheet = (colour: string, t: number, ...q: readonly (readonly [x: number, z: number, y: number])[]): RoofPart => hull(colour, q.flatMap(([x, z, y]) => [p(x, z, y), p(x - t, z, y)]));
  parts.push(
    sheet('#e2e3e0', 0.05, [0.42, -0.11, 4.12], [0.3, -1.03, 3.8], [0.5, -0.8, 0.38], [0.55, -0.7, 0.38]),
    hull('#b9bcba', [p(0.42, -0.11, 4.12), p(-0.32, -0.2, 3.95), p(0.55, -0.7, 0.38), p(0.42, -0.72, 0.38), p(0.36, -0.13, 4.1), p(-0.3, -0.25, 3.93)]),
    sheet('#dadcdb', 0.05, [-0.1, 1.16, 0.86], [0.75, 0.05, 0.4], [0.5, -0.38, 2.2], [0.36, -0.32, 2.82]),
    hull('#acb0b0', [p(0.75, 0.05, 0.4), p(0.12, -0.2, 0.38), p(0.5, -0.38, 2.2), p(0.42, -0.4, 2.2), p(0.7, 0.03, 0.38)]),
    sheet('#bfc2c1', 0.05, [-0.3, 0.17, 3.74], [-0.28, -0.28, 3.72], [-0.1, -0.36, 1.2], [-0.35, 0.26, 1.7]),
    hull('#6e6f62', [p(-0.05, -0.12, 0.38), p(0.0, -0.62, 0.38), p(-0.2, -0.3, 2.3), p(-0.24, -0.15, 2.3)]));
  near.push(...range(3).map((i) => sheet('#8f989d', 0.02, [-0.285, 0.06 - i * 0.11, 3.72], [-0.285, 0.04 - i * 0.11, 3.72], [-0.13, 0.06 - i * 0.12, 1.5], [-0.13, 0.08 - i * 0.12, 1.5])));
  return [...parts, ...nearOnly(near)];
}

export const ground = (): RoofPart[] => [...approach(), ...planting(), ...gate(), ...garden(), ...quad()];
