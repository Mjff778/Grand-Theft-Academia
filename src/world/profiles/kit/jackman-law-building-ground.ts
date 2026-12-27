import type { RoofPart } from '../../appearance/profile.ts';
import { BED, COURT, CRESCENT, FENCE, FENCE_N, FLOOR, fore, frame, GATE, GATE_BED, KERB, LANDING, PAVED, PEBBLES, RAMP, rampTop, range, ROUND, SIGN, slab, STAIR, walkEdge, type Frame, type XZ } from './jackman-law-building-plan.ts';
import { name } from './jackman-law-building-base.ts';
import { drum, rod, stone } from './jackman-law-building-walls.ts';
import { nearOnly } from './near-only.ts';

const CONCRETE = '#9b9891', PALE = '#aeaba3', FLAGS = '#95928b', SETS = '#5e5f61', RAIL = '#565f63', IRON = '#232526', GLASSY = '#a3aba8', GRANITE = '#a29d95', SOIL = '#4d4136', IVY = '#414c2b', TWIG = '#5a5037', LEAVES = ['#52663a', '#4a5c31', '#5f7040', '#56613a'], PEBBLE = '#a59f92', MULCH = '#544a3c';
const at = (p: XZ, y: number) => [p[0] - CRESCENT[0], y, p[1] - CRESCENT[1]] as const;
const ring = (points: readonly XZ[], y0: number, y1: number, colour: string): RoofPart => slab(CRESCENT, points, y0, y1, colour);

const SETTS: readonly (readonly XZ[])[] = [
  [[165.2, -330.4], [163.8, -324.5], [177.9, -338.5], [170.6, -339.4], [166.9, -339.5]],
  [[170.6, -339.4], [177.9, -338.5], [180.1, -336.9], [182.9, -339.7], [176, -342.9], [171.4, -342.9]],
  [[174, -334.4], [178.3, -334.9], [180.1, -336.9], [177.9, -338.5]],
];

function shrubs(F: Frame, s0: number, s1: number, t0: number, t1: number, y: number, colours: readonly string[], step = 0.75, size = 0.34): RoofPart[] {
  const n = Math.floor((s1 - s0) / step), m = Math.max(1, Math.round((t1 - t0) / step));
  const out: RoofPart[] = [{ type: 'crystal', colour: colours[0]!, corners: [[0, 0], [0.12, size * 0.3]].flatMap(([d, h]) => [F.p(s0 + d!, t0 + d!, y + h!), F.p(s1 - d!, t0 + d!, y + h!), F.p(s1 - d!, t1 - d!, y + h!), F.p(s0 + d!, t1 - d!, y + h!)]) }];
  for (const i of range(n)) for (const j of range(m)) {
    const h = ((i * 73 + j * 151 + 29) % 97) / 97, s = s0 + (i + 0.3 + 0.4 * h) * step, t = t0 + ((j + 0.5) * (t1 - t0)) / m + (h - 0.5) * 0.25, r = size * (0.75 + 0.5 * h);
    out.push({ type: 'crystal', colour: colours[(i * 3 + j * 5) % colours.length]!, corners: [...range(4).map((k) => { const a = h * 5 + k * 1.57; return F.p(s + Math.cos(a) * r * 0.75, t + Math.sin(a) * r * 0.75, y); }), ...range(5).map((k) => { const a = h * 9 + k * 1.257; return F.p(s + Math.cos(a) * r, t + Math.sin(a) * r, y + r * (0.42 + 0.16 * ((k * 2) % 3))); }), F.p(s + r * (h - 0.5) * 0.5, t, y + r * 0.95)] });
  }
  return out;
}

function forecourt(): RoofPart[] {
  const F = frame(CRESCENT, fore(0, 0), fore(1, 0)), out: RoofPart[] = [], near: RoofPart[] = [], { half, risers, run, cheek } = STAIR;
  const L = (s0: number, s1: number, n0: number, n1: number, y0: number, y1: number, colour: string): RoofPart => F.box(s0, s1, -n1, -n0, y0, y1, colour);
  out.push(L(LANDING.door + 0.05, 0, LANDING.s, LANDING.n, 0, FLOOR, PALE));
  for (const i of range(risers - 1)) out.push(L(i * run, (i + 1) * run + 0.02, -half, half, 0, FLOOR * (1 - (i + 1) / risers), CONCRETE));
  near.push(...range(risers).map((i) => L(i * run - 0.05, i * run + 0.005, -half, half, FLOOR * (1 - i / risers) - 0.03, FLOOR * (1 - i / risers) + 0.004, '#5a5b5d')));
  const foot = (risers - 1) * run + 0.25;
  for (const [a, b] of [[-half - cheek, -half], [half, half + cheek]] as const) {
    const back = a < 0 ? -1.05 : -0.02;
    out.push({ type: 'crystal', colour: PALE, corners: [a, b].flatMap((n) => [F.p(back, -n, 0), F.p(foot, -n, 0), F.p(foot, -n, 0.98), F.p(foot - 0.35, -n, 0.98), F.p(0.15, -n, 2.06), F.p(back, -n, 2.06)]) });
    const n = a < 0 ? -half + 0.09 : half - 0.09;
    out.push(rod(F, [0, -n, FLOOR + 0.92], [foot - 0.1, -n, 0.92], 0.025, RAIL), rod(F, [-0.55, -n, FLOOR + 0.92], [0.02, -n, FLOOR + 0.92], 0.025, RAIL));
  }
  const T = (n: number): number => rampTop(n), r = RAMP;
  out.push({ type: 'crystal', colour: CONCRETE, corners: [r.s0, r.s1].flatMap((s) => [F.p(s, -LANDING.n, 0), F.p(s, -r.t1, 0), F.p(s, -r.t1, 0.11), F.p(s, -r.t0, FLOOR), F.p(s, -LANDING.n, FLOOR)]) });
  near.push({ type: 'crystal', colour: CONCRETE, corners: [r.s0, r.s1].flatMap((s) => [F.p(s, -r.t1 + 0.02, 0), F.p(s, -r.t1 + 0.02, 0.11), F.p(s, -r.t1 - 0.65, 0), F.p(s, -r.t1 - 0.65, 0.012)]) });
  for (const s of [r.s0 + 0.03, r.s1 - 0.03]) {
    const from = s > 0 ? half + cheek : -1.4, first = Math.max(from, LANDING.n - 0.1), n = 7;
    for (const i of range(n)) {
      const a = first + ((r.t1 - 0.6 - first) * i) / n + 0.02, b = first + ((r.t1 - 0.6 - first) * (i + 1)) / n - 0.02, low = (v: number): number => Math.min(FLOOR, T(v)) + 0.06;
      const strip = (y0: number, y1: number, d: number, colour: string): RoofPart => ({ type: 'crystal', colour, corners: [s - d, s + d].flatMap((q) => [F.p(q, -a, low(a) + y0), F.p(q, -b, low(b) + y0), F.p(q, -b, low(b) + y1), F.p(q, -a, low(a) + y1)]) });
      out.push(strip(-0.04, 0.08, 0.03, '#8c9293'), strip(0.98, 1.02, 0.02, GLASSY));
      for (const v of [a, b]) out.push(F.box(s - 0.012, s + 0.012, -v - 0.01, -v + 0.01, low(v), low(v) + 1, GLASSY));
    }
    near.push(rod(F, [s + (s > 0 ? -0.07 : 0.07), -(first + 0.1), Math.min(FLOOR, T(first)) + 0.9], [s + (s > 0 ? -0.07 : 0.07), -(r.t1 - 0.7), T(r.t1 - 0.7) + 0.9], 0.02, RAIL));
  }
  out.push({ type: 'crystal', colour: SOIL, corners: [F.p(r.s1 + 0.02, -1.62, 0), F.p(r.s1 + 0.02, -1.62, 1), F.p(2.45, -1.62, 0), F.p(2.45, -1.62, 0.28), F.p(r.s1 + 0.02, -9.6, 0), F.p(r.s1 + 0.02, -9.6, 0.32), F.p(1.4, -9.6, 0), F.p(1.4, -9.6, 0.1)] });
  near.push(...shrubs(frame(CRESCENT, fore(1.35, 1.9), fore(1.35, 9)), 0.1, 6.9, -0.7, 0.7, 0.42, [IVY, '#555f35', TWIG], 0.4, 0.2));
  for (const q of SETTS) near.push(ring(q, -1.5, 0.03, SETS))   ;
  const J = frame(CRESCENT, [164.6, -328.5], [177.6, -341.6]), far = ([x, z]: XZ): boolean => (x > 175.9 && z < -341.1) || (x > 178.8 && z < -339.2),
    inside = (p: XZ): boolean => SETTS.some((q) => { const side = q.map((a, i) => { const b = q[(i + 1) % q.length]!; return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]); }); return side.every((v) => v < 0.02) || side.every((v) => v > -0.02); });
  for (const i of range(44)) for (const j of range(16)) { const s = -3 + i * 0.55 + (j % 2) * 0.27, t = -4.4 + j * 0.62; if ([[s, t], [s + 0.5, t], [s, t + 0.58], [s + 0.5, t + 0.58]].every(([a, b]) => inside(J.w(a!, b!)) && !far(J.w(a!, b!)))) near.push(J.box(s, s + 0.5, t, t + 0.57, 0.02, 0.036, ['#66676a', '#57585a', '#6d6d6e'][(i * 2 + j * 3 + ((i * j) % 4)) % 3]!)); }
  const W = frame(CRESCENT, [164.75, -330.75], [166.55, -339.3]);
  out.push(W.box(0, W.len, -0.12, 0.12, 0, 0.42, PALE), W.box(0, W.len, -0.75, -0.12, 0, 0.33, SOIL));
  near.push(...shrubs(W, 0, W.len, -0.65, 0.05, 0.36, [IVY, '#3a462a', '#4c5a31'], 0.3, 0.2));
  for (const s of [3.4, 6]) out.push(W.box(s, s + 1.8, 0.5, 0.95, 0.4, 0.46, '#2c2e31'), W.box(s + 0.1, s + 0.16, 0.52, 0.93, 0, 0.4, '#2c2e31'), W.box(s + 1.64, s + 1.7, 0.52, 0.93, 0, 0.4, '#2c2e31'));
  near.push(...([[[165.9, -329], [168.6, -331.7], [167.6, -333.2], [166, -331.9]], [[157.4, -319.8], [160.3, -323.2], [159.4, -324], [156.5, -320.6]]] as const).map((g) => ring(g, 0.03, 0.045, '#6a6d6e')));
  return [...out, ...nearOnly(near)];
}

function sign(): RoofPart[] {
  const F = frame(CRESCENT, SIGN[0], SIGN[1]), l = F.len, d = 0.55, out: RoofPart[] = [], near: RoofPart[] = [], loop = [F.w(0, 0), F.w(l, 0), F.w(l, -d), F.w(0, -d), F.w(0, 0)];
  out.push(...loop.slice(1).flatMap((q, i) => stone(CRESCENT, [loop[i]!, q], 0, 1.08, 0.22)), F.box(0.06, l - 0.28, -0.1, 0.045, 0.6, 1.08, '#b5afa3'), F.box(-0.06, l + 0.06, -d - 0.06, 0.09, 1.08, 1.22, PALE));
  for (const k of [0.36, 0.66]) near.push(F.box(l * k, l * k + 0.008, 0.045, 0.049, 0.6, 1.08, '#8f897e'));
  out.push(...name(F, 0.22, l - 0.42, 0.7, 0.29, 0.045, '#2b2a28', { bold: 0.16, deep: 0.03 }));
  const K = BED;
  K.forEach((p, i) => { if (i === 3) return; const G = frame(CRESCENT, p, K[(i + 1) % K.length]!), n = Math.max(1, Math.round(G.len / 1.4)); out.push(G.box(0, G.len, 0.02, 0.22, 0, 0.18, GRANITE)); near.push(...range(n).map((k) => G.box((k * G.len) / n, (k * G.len) / n + 0.02, 0.21, 0.225, 0.02, 0.185, '#77736c'))); });
  out.push(ring(K, 0, 0.14, SOIL));
  const B = frame(CRESCENT, [164.8, -323.3], [178.8, -337.4]);
  near.push(...shrubs(B, 0.2, 14.2, -0.8, 0.85, 0.13, LEAVES, 0.36, 0.22), ...shrubs(B, 14.2, 17.6, 0.32, 0.85, 0.13, LEAVES, 0.3, 0.2));
  for (const p of [[173.55, -332], [173.95, -332.45]] as const) out.push(drum(CRESCENT, p, 0.1, 0, 2.25, '#465a61', 12), drum(CRESCENT, p, 0.11, 2.25, 2.3, '#8c9296', 12));
  return [...out, ...nearOnly(near)];
}

function gate(): RoofPart[] {
  const F = frame(CRESCENT, GATE[0], GATE[1]), mid = F.len / 2, out: RoofPart[] = [], near: RoofPart[] = [], half = 0.95, cage = 0.42;
  const curl = (s: number, y: number, r: number, turn: number, way: 1 | -1): void => { let p: [number, number] | null = null; for (const i of range(6)) { const a = turn + way * i * 0.95, q = r * (1 - i * 0.12), n: [number, number] = [s + Math.cos(a) * q, y + Math.sin(a) * q]; if (p) near.push(rod(F, [p[0], 0, p[1]], [n[0], 0, n[1]], 0.027, IRON)); p = n; } };
  for (const side of [-1, 1] as const) {
    const a = mid + side * half, b = a + side * cage, [p, q] = a < b ? [a, b] : [b, a];
    for (const s of [p, q - 0.07]) for (const t of [-0.2, 0.13]) out.push(F.box(s, s + 0.07, t, t + 0.07, 0, 2.15, IRON));
    out.push(F.box(p - 0.04, q + 0.04, -0.24, 0.24, 2.15, 2.25, IRON), F.box(p - 0.02, q + 0.02, -0.22, 0.22, 0, 0.1, IRON), F.box(p, q, -0.2, 0.2, 1.8, 1.84, IRON));
    const c = (p + q) / 2;
    out.push(drum(CRESCENT, F.w(c, 0), 0.05, 2.25, 2.85, IRON, 8, 0.02), drum(CRESCENT, F.w(c, 0), 0.07, 2.85, 2.95, IRON, 8, 0.01));
    for (const d of [-1, 1] as const) { curl(c + d * 0.17, 2.38, 0.11, d > 0 ? Math.PI : 0, d > 0 ? -1 : 1); curl(c + d * 0.1, 2.62, 0.09, d > 0 ? Math.PI : 0, d > 0 ? -1 : 1); curl(c + d * 0.1, 1.45, 0.1, d > 0 ? Math.PI : 0, d > 0 ? -1 : 1); curl(c + d * 0.1, 0.9, 0.1, d > 0 ? Math.PI : 0, d > 0 ? 1 : -1); }
    near.push(F.box(c - 0.012, c + 0.012, -0.012, 0.012, 0.1, 1.8, IRON), F.box(p, q, 0.19, 0.21, 1.98, 2, IRON));
    const w = b + side * 0.34, [u, v] = b < w ? [b, w] : [w, b];
    out.push(F.box(u, v, -0.02, 0.02, 0.12, 0.16, IRON), F.box(w - 0.02, w + 0.02, -0.02, 0.02, 0, 1.25, IRON), rod(F, [w, 0, 1.25], [b, 0, 1.75], 0.02, IRON));
    curl((u + v) / 2, 0.95, 0.14, 0, side); curl((u + v) / 2, 0.5, 0.14, Math.PI, side);
  }
  const arch = range(13).map((i): [number, number] => { const k = i / 12, s = mid - half + 2 * half * k; return [s, 2.2 + 0.42 * Math.sin(Math.PI * k) ** 1.6]; });
  arch.slice(1).forEach((q, i) => out.push(rod(F, [arch[i]![0], 0, arch[i]![1]], [q[0], 0, q[1]], 0.055, IRON)));
  out.push(F.box(mid - half, mid + half, -0.02, 0.02, 1.8, 1.84, IRON), F.box(mid - half, mid + half, -0.02, 0.02, 1.92, 1.95, IRON));
  for (const d of [-1, 1] as const) { curl(mid + d * 0.12, 2.28, 0.13, d > 0 ? Math.PI : 0, d > 0 ? -1 : 1); curl(mid + d * 0.4, 2.14, 0.12, d > 0 ? Math.PI : 0, d > 0 ? 1 : -1); curl(mid + d * 0.68, 2.08, 0.1, d > 0 ? Math.PI : 0, d > 0 ? -1 : 1); }
  near.push(F.box(mid - 0.012, mid + 0.012, -0.012, 0.012, 1.95, 2.6, IRON), F.box(mid - 0.3, mid + 0.3, -0.012, 0.012, 2.1, 2.12, IRON));
  const tall = (list: readonly RoofPart[]): RoofPart[] => list.map((q) => (q.type === 'crystal' ? { ...q, corners: q.corners.map(([x, y, z]) => [x, y * 1.27, z] as const) } : q));
  const iron = [...tall(out), ...nearOnly(tall(near))];
  out.length = 0; near.length = 0;
  const [p, , q] = GATE_BED, B = frame(CRESCENT, fore(p[0], (p[1] + q[1]) / 2), fore(q[0], (p[1] + q[1]) / 2)), w = (q[1] - p[1]) / 2;
  out.push(B.box(0, B.len, -w, w, 0, 0.14, SOIL), B.box(-0.12, B.len + 0.12, -w - 0.12, -w, 0, 0.17, GRANITE), B.box(-0.12, B.len + 0.12, w, w + 0.12, 0, 0.17, GRANITE), B.box(-0.12, 0, -w, w, 0, 0.17, GRANITE), B.box(B.len, B.len + 0.12, -w, w, 0, 0.17, GRANITE));
  near.push(...shrubs(B, 0.1, B.len, -w + 0.15, w - 0.15, 0.12, [IVY, '#555a35', '#4a522d'], 0.36, 0.24));
  return [...iron, ...out, ...nearOnly(near)];
}

function fence(path: readonly XZ[]): RoofPart[] {
  const out: RoofPart[] = [], near: RoofPart[] = [];
  path.slice(1).forEach((q, i) => {
    const F = frame(CRESCENT, path[i]!, q), n = Math.max(1, Math.round(F.len / 2.4)), m = Math.round(F.len / 0.14);
    out.push(F.box(0, F.len, -0.24, 0.24, 0, 0.12, '#525c37'), F.box(0, F.len, -0.018, 0.018, 0.98, 1.02, IRON), F.box(0, F.len, -0.018, 0.018, 0.12, 0.16, IRON));
    for (const k of range(n + 1)) out.push(F.box((k * F.len) / n - 0.03, (k * F.len) / n + 0.03, -0.03, 0.03, 0, 1.2, IRON));
    for (const k of range(m)) near.push({ type: 'crystal', colour: IRON, corners: [[0, 0.011], [1.14, 0.002]].flatMap(([y, r]) => [[-r!, -r!], [r!, -r!], [r!, r!], [-r!, r!]].map(([a, b]) => F.p(((k + 0.5) * F.len) / m + a!, b!, y!))) });
  });
  return [...out, ...nearOnly(near)];
}

function court(): RoofPart[] {
  const out: RoofPart[] = [], near: RoofPart[] = [];
  for (const p of PAVED) out.push(ring(p, 0, COURT, FLAGS));
  out.push({ type: 'crystal', colour: FLAGS, corners: [at(walkEdge(1, 'w'), 0), at(walkEdge(1, 'e'), 0), at(walkEdge(1, 'w'), COURT), at(walkEdge(1, 'e'), COURT), at(walkEdge(0, 'w'), 0), at(walkEdge(0, 'e'), 0), at(walkEdge(0, 'w'), 0.11), at(walkEdge(0, 'e'), 0.11)] });
  near.push({ type: 'crystal', colour: FLAGS, corners: (['w', 'e'] as const).flatMap((e) => [at(walkEdge(0.001, e), 0), at(walkEdge(0.001, e), 0.11), at(walkEdge(-0.032, e), 0), at(walkEdge(-0.032, e), 0.012)]) });
  const back: readonly XZ[] = [[126.8, -316], [124.6, -315.35], [122.9, -314.5], [120.4, -313.8], [118.3, -313.1], [115.6, -312.4], [113.4, -311.4], [114, -309], [114.6, -306.6], [115.2, -304.6], [115.8, -302.6], [116.4, -300.6], [117, -298.6], [117.5, -297]];
  KERB.slice(1).forEach((q, i) => {
    const F = frame(CRESCENT, KERB[i]!, q);
    out.push(F.box(-0.04, F.len + 0.04, -0.24, 0.02, 0, 1.08, '#9d9a92'), ring([KERB[i]!, q, back[i + 1]!, back[i]!], 0, 0.99, '#3a4129'));
    near.push(...shrubs(F, 0.1, F.len, 0.1, 0.9, 0.92, [IVY, '#4c5a31', '#36422a'], 0.34, 0.22));
  });
  const Z = frame(CRESCENT, KERB[KERB.length - 1]!, back[back.length - 1]!);
  out.push(Z.box(-0.04, Z.len, -0.24, 0.02, 0, 1.08, '#9d9a92'));
  const stoneBlock = (F: Frame, s0: number, long: number, t0: number, deep: number, high: number, tone: number): void => { out.push(F.box(s0, s0 + long, t0, t0 + deep, 0, high, ['#8f897d', '#817a70', '#99927f', '#79736b'][tone % 4]!)); };
  [0.63, 0.7, 0.77].forEach((k, row) => {
    const p = walkEdge(k, 'e', 0.75), q = walkEdge(k, 'e', 1.75), F = frame(CRESCENT, p, q);
    for (const [i, long] of [1.55, 1.35, 1.7].entries()) stoneBlock(F, [0, 1.6, 3][i]! + row * 0.25, long - 0.05, 0, 0.62, 0.42 + row * 0.24, row * 2 + i);
  });
  const L = frame(CRESCENT, walkEdge(0.03, 'e', 0.1), walkEdge(0.88, 'e', 0.1)), longs = [1.7, 1.35, 1.9, 1.5, 1.25, 1.8];
  for (let s = 0, i = 0; s < L.len - 1; i++) { const long = Math.min(longs[i % 6]!, L.len - s), rise = COURT * (0.03 + (0.85 * s) / L.len); stoneBlock(L, s, long - 0.04, 0.02, 0.62, rise + 0.36 + 0.05 * ((i * 2) % 3), i); s += long; }
  for (const [s0, long, t] of [[6.2, 1.6, 1], [7.9, 1.3, 2], [9.3, 1.8, 0], [11.2, 1.2, 3]] as const) stoneBlock(L, s0, long, 0.68, 0.55, 0.26, t);
  near.push(ring(PEBBLES, -1.5, 0.035, PEBBLE), ring([...ROUND, [128.6, -258.8], [130, -261.2], [134, -269.2], [138.6, -280]], -1.5, 0.05, MULCH));
  ROUND.slice(3, 10).forEach((q, i) => { const F = frame(CRESCENT, ROUND[i + 2]!, q); near.push(...shrubs(F, 0.05, F.len - 0.05, 0.45, 1.25, 0, LEAVES, 0.42, 0.3)); });
  for (const [x, z, long, high, t] of [[125.6, -289, 1.2, 0.45, 0], [128.2, -285, 1.1, 0.4, 1], [131, -286, 1.4, 0.45, 2], [122.6, -281.6, 1.3, 0.5, 3], [124.6, -286.6, 0.9, 0.35, 1]] as const) stoneBlock(frame(CRESCENT, [x, z], [x + 0.934, z + 0.357]), 0, long, 0, 0.6, high, t);
  ROUND.slice(1).forEach((q, i) => { const F = frame(CRESCENT, ROUND[i]!, q); out.push(F.box(-0.05, F.len + 0.05, -0.27, 0.27, 0, 0.22, i % 2 ? '#96928a' : '#8d8981'), F.box(-0.06, F.len + 0.06, -0.3, 0.3, 0.22, 0.3, PALE)); });
  for (const k of [0.15, 0.42, 0.68]) { const p = walkEdge(k, 'w', -0.75), q = walkEdge(k + 0.085, 'w', -0.75), F = frame(CRESCENT, p, q); out.push(F.box(0, F.len, -0.24, 0.24, 0.42, 0.5, '#8a6b4a'), F.box(0.15, 0.4, -0.2, 0.2, 0, 0.42, CONCRETE), F.box(F.len - 0.4, F.len - 0.15, -0.2, 0.2, 0, 0.42, CONCRETE)); }
  return [...out, ...nearOnly(near)];
}

export const grounds = (): RoofPart[] => [...forecourt(), ...sign(), ...gate(), ...fence(FENCE), ...fence(FENCE_N), ...court()];
