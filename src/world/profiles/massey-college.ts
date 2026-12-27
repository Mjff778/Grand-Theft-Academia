import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { StripWindow } from '../appearance/parts/strip-windows.ts';
import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { lettering, textWidth } from './kit/lettering.ts';
import { blades, EAST, FLIGHTS, GARDEN, GATE, HALL, LANE, NORTH, on, PIECES, POOL, PORT, ROOM, ROUND, SE, STRIP, TERRACE, TOP, uv, WEST, type Flight, type Length, type Stretch, type UV, type Way } from './kit/massey-college-plan.ts';
import { nearOnly } from './kit/near-only.ts';
import { circle, face, loft, type Face } from './kit/stonework.ts';

const BRICK = '#a67b58', MORTAR = '#bda58c', FLAT = '#a57b5a', CONCRETE = '#aa9f8e', PANEL = '#958b7b', PALE = '#b4a996', SHADOW = '#33302c';
const COPPER = '#71887c', COPING = '#4d4a45', IRON = '#24262a', DOOR = '#2b2421', GLASS = '#3b454c', DARKGLASS = '#262b30', STONE = '#a29c92', PLATE = '#3d4650';
const ROOF = '#8e8d86', WHITE = '#dcdcd8', STRIPE = '#c9c2b2', WATER = '#2f3a37', FLAG = '#aaa49a', JOINT = '#7f7a71', LEAF = '#4c5f35', LEAF2 = '#5d7040', TIMBER = '#6b5644';

const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, from = -0.06): RoofPart & { type: 'crystal' } => { const a = Math.min(s0, s1), b = Math.max(s0, s1); return F.solid([[a, y0], [b, y0], [b, y1], [a, y1]], from, out, colour); };
const prism = (at: readonly UV[], y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: at.map(([u, v]) => uv(u, v)), y: y0, height: y1 - y0, colour });
const slab = (u0: number, v0: number, u1: number, v1: number, y0: number, y1: number, colour: string): RoofPart => prism([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], y0, y1, colour);
const at3 = (u: number, v: number, y: number): CrystalPoint => { const [x, z] = uv(u, v); return [x, y, z]; };
const pipe = (u: number, v: number, r: number, y0: number, y1: number, colour: string, n = 6): RoofPart => loft(circle(uv(u, v), r, n), y0, circle(uv(u, v), r, n), y1, colour);
const free = (way: Way, line: number, p: number, q: number): Stretch => {
  const lo = Math.min(p, q), hi = Math.max(p, q), flip = way === 'e' || way === 'n', [l, r] = flip ? [hi, lo] : [lo, hi], up = way === 'e' || way === 'w', back = way === 'e' || way === 's' ? -1 : 1;
  const F = up ? face(uv(line, l), uv(line, r), uv(line + back, (lo + hi) / 2)) : face(uv(l, line), uv(r, line), uv((lo + hi) / 2, line + back));
  return { F, s: (x) => (flip ? hi - x : x - lo), len: hi - lo };
};
const lines = (F: Face, s0: number, s1: number, y0: number, y1: number, t: number, dir: 'courses' | 'ribs', pitch: number, width: number, colour: string): RoofPart =>
  ({ type: 'scoreLines', faces: [[F.at3(s0, t, y0), F.at3(s1, t, y0), F.at3(s1, t, y1), F.at3(s0, t, y1)]], dir, pitch, width, colour, out: 0.012 });
const brick = (path: readonly UV[], y: number, height: number, depth: number): RoofPart => ({ type: 'wallCourse', path: path.map(([u, v]) => uv(u, v)), y, height, depth, surface: 'brick', mortar: MORTAR, colour: BRICK });

const PANES: StripWindow[] = [], DARK: StripWindow[] = [];
const two = (F: Face, s0: number, s1: number, t = 0): { left: LocalXZ; right: LocalXZ } => { const l = F.at3(s0, t, 0), r = F.at3(s1, t, 0); return { left: [l[0], l[2]], right: [r[0], r[2]] }; };
const pane = (to: StripWindow[], F: Face, s0: number, s1: number, y0: number, y1: number, n = 1, t = 0): void => { to.push({ ...two(F, s0, s1, t), y: y0, height: y1 - y0, ...(n > 1 ? { lights: range(n).map(() => 1) } : {}) }); };

const stack = (way: Way, line: number, p: number, q: number, o: { door?: boolean; y0?: number; y1?: number; free?: boolean } = {}): RoofPart[] => {
  const { F, len } = (o.free ? free : on)(way, line, p, q), { door = false, y1 = 8.7 } = o, y0 = o.y0 ?? (door ? 2.3 : 0.25), n = Math.max(1, Math.round((y1 - y0) / 1.55)), h = (y1 - y0) / n, a = 0.06, b = len - 0.06;
  for (const i of range(n)) pane(DARK, F, a, b, y0 + i * h + 0.03, y0 + (i + 1) * h - 0.03, len > 1.2 ? 2 : 1, 0.05);
  return [bar(F, a - 0.03, b + 0.03, door ? 0 : y0 - 0.05, y1 + 0.05, 0.05, IRON), ...(door ? [bar(F, a + 0.05, Math.min(b, a + 1) - 0.02, 0.17, 2.2, 0.11, DOOR), ...nearOnly([bar(F, a + 0.12, a + 0.17, 0.95, 1.25, 0.18, STONE)]), bar(F, -0.02, len + 0.02, 0, 0.15, 0.5, STONE)] : [])];
};
const flight = (f: Flight): RoofPart[] => {
  const k = f.way === 'e' ? -1 : 1, bs = blades(f), line = f.front + k * 0.17;
  return f.slots.flatMap((s, i): RoofPart[] => {
    const top = Math.min(bs[i]!.top, i ? bs[i - 1]!.top : 99) - 0.12, a = s - f.slot / 2 - 0.05, b = s + f.slot / 2 + 0.05, { F, len } = free(f.way, line, a, b), n = Math.round(top / 1.7);
    for (const j of range(n)) pane(DARK, F, 0, len, 0.12 + (j * (top - 0.12)) / n, 0.12 + ((j + 1) * (top - 0.12)) / n, 1, 0.03);
    return [f.way === 'n' ? slab(a, line, b, f.back + 0.05, 0, top, IRON) : slab(Math.min(line, f.back), a, Math.max(line, f.back), b, 0, top, IRON), ...nearOnly([lines(F, 0, len, 0.12, top, 0.07, 'courses', 0.33, 0.035, IRON)])];
  });
};

const STOREYS = [[0.5, 2.55], [3.4, 5.35], [6.2, 8.1]] as const;
const bay = ({ p, q, at, low }: Length, way: Way): RoofPart[] => {
  const { F, len: w } = on(way, at, p, q), n = Math.max(3, Math.round((w - 0.3) / 0.54)), d = (w - 0.3) / n, foot = low ? TOP.porch : 0, posts = range(n + 1).map((i) => 0.15 + i * d);
  const rows = STOREYS.filter(([y]) => y > foot - 0.5);
  for (const [y0, y1] of rows) for (const i of range(n)) pane(PANES, F, posts[i]! + 0.04, posts[i + 1]! - 0.04, y0, y1, 1, 0.07);
  return [
    bar(F, 0.02, w - 0.02, foot, 8.96, 0.07, CONCRETE),
    ...nearOnly(posts.flatMap((s) => [bar(F, s - 0.065, s + 0.065, foot + 0.05, 9.2, 0.27, PALE), bar(F, s - 0.045, s + 0.045, 9.2, 9.42, 0.2, PALE, 0.02)])),
    ...nearOnly(rows.flatMap(([y0]) => [bar(F, 0.1, w - 0.1, y0 - 0.13, y0 - 0.02, 0.2, PALE), bar(F, 0.1, w - 0.1, y0 - 0.62, y0 - 0.5, 0.15, PANEL)])),
    lines(F, 0.15, w - 0.15, foot + 2.62, foot ? 6.1 : 3.3, 0.07, 'courses', 0.12, 0.03, PANEL),
  ];
};
const quad = (): RoofPart[] => ([[EAST, 'w'], [NORTH, 's'], [WEST, 'e']] as const).flatMap(([ls, way]) => ls.flatMap((l) => (l.kind === 'bay' ? bay(l, way) : l.kind === 'gap' && !l.low ? [...stack(way, l.at, l.p, l.p + (l.q - l.p) * 0.45, { door: true }), ...stack(way, l.at, l.p + (l.q - l.p) * 0.55, l.q)] : [])));

const streets = (): RoofPart[] => {
  const out: RoofPart[] = [
    ...FLIGHTS.flatMap(flight),
    ...stack('e', 20.2, 15.9, 14.8, { door: true }), ...stack('e', 19.2, -1.7, -2.6, { door: true }), ...stack('e', 19.6, -10.7, -12), ...stack('e', 18.3, -29.1, -30.6), ...stack('n', -40.3, 7.8, 8.9),
    ...stack('w', -21.3, -10.4, -9.1), ...stack('w', -20.7, -1.4, 0.1), ...stack('w', -20.5, 16, 17.3, { y0: 0.9 }),
  ];
  const S = on('e', 21.6, 15.9, 20), c = S.s(18), size = 0.135, w = textWidth('MASSEY COLLEGE', size);
  out.push(bar(S.F, c - 0.98, c + 0.98, 1.58, 1.94, 0.09, PLATE), ...nearOnly(lettering(S.F, c - w / 2, 1.69, size, 'MASSEY COLLEGE', PALE, { bold: 0.2, deep: 0.13 })));
  const N = on('e', 20.5, -30.6, -36.7), f = N.s(-31.3);
  out.push(...nearOnly([-0.16, 0.16].map((d) => bar(N.F, f + d - 0.08, f + d + 0.08, 0.67, 0.83, 0.24, '#a23329'))));
  const E = on('e', SE.front, 25.4, SE.notch[1]);
  for (const v of [29.05, 30.15, 31.25, 32.35, 33.5, 34.6, 35.7, 36.85]) { const s = E.s(v); pane(DARK, E.F, s - 0.16, s + 0.16, 4.3, 5.72, 1, 0.05); out.push(bar(E.F, s - 0.2, s + 0.2, 4.2, 4.3, 0.12, COPPER), bar(E.F, s - 0.2, s + 0.2, 5.72, 5.8, 0.1, COPING)); }
  const line = SE.box - 0.35, [first, last] = [SE.slots[0] - 0.14, SE.slots[5] + 0.14];
  SE.slots.forEach((v, i) => { const q = free('e', line, v - 0.18, v + 0.18); for (const j of range(3)) pane(DARK, q.F, 0, q.len, 0.12 + j * 1.13, 1.22 + j * 1.13, 1, 0.03); if (i) out.push(brick([[SE.box, v - 0.14], [SE.box, SE.slots[i - 1]! + 0.14]], 0, 3.55, 0.5)); });
  out.push(slab(SE.front - 0.1, first, line, last, 0, 3.55, IRON), slab(SE.front - 0.1, first - 0.05, SE.box + 0.04, last + 0.05, 3.5, 3.75, COPPER));
  const P = free('e', PORT.back, PORT.v0, PORT.v1);
  out.push(slab(SE.front - 0.3, PORT.v0 + 0.05, SE.front + 0.08, PORT.v1 - 0.05, PORT.clear - 0.01, 3.12, CONCRETE), bar(P.F, 0.3, P.len - 0.3, 0.05, 2.5, 0.1, IRON), ...nearOnly([lines(P.F, 0.35, P.len - 0.35, 0.1, 2.45, 0.1, 'courses', 0.5, 0.03, SHADOW)]));
  const D = free('n', PORT.v1, 16.8, 18.8);
  out.push(bar(D.F, 0.4, 1.45, 0.45, 2.55, 0.09, DOOR), ...range(3).map((i) => slab(16.7, PORT.v1 - 1.5 + i * 0.35, 19, PORT.v1 - 0.05, 0, 0.15 * (i + 1), STONE)));
  const O = on('e', SE.box, SE.boxV[0], SE.slots[0] - 0.14), o = O.s(34.05), oval = range(12).map((i): [number, number] => [o + 0.17 * Math.cos((i * Math.PI) / 6), 1.75 + 0.23 * Math.sin((i * Math.PI) / 6)]);
  out.push(...nearOnly([O.F.solid(oval, 0, 0.09, '#2c4f86')]));
  out.push(slab(21.95, SE.boxV[1], 22.1, GARDEN.eastV, 0.05, 2.3, TIMBER), slab(21.6, SE.boxV[1] - 0.05, 22.4, GARDEN.eastV + 0.05, 2.4, 2.65, CONCRETE), slab(21.9, SE.boxV[1], 22.15, GARDEN.eastV, 2.3, 2.4, IRON));
  return out;
};

const gate = (): RoofPart[] => {
  const G = GATE, out: RoofPart[] = [], fins = 9;
  const sides: [Way, number, number, number][] = [['e', G.u1, G.v0, G.v1], ['w', G.u0, G.v0, G.v1], ['n', G.v0, G.u0, G.u1], ['s', G.v1, G.u0, G.u1]];
  for (const [way, line, p, q] of sides) {
    const { F, len } = on(way, line, p, q), front = way === 'e' || way === 'w', d = (len - 0.24) / (fins - 1), at = range(fins).map((i) => 0.12 + i * d), y0 = front ? 6.05 : way === 'n' ? 8.6 : 6.7;
    out.push(...at.map((s) => bar(F, s - 0.1, s + 0.1, y0, 10.85, 0.27, CONCRETE, -0.12)), ...nearOnly(at.map((s) => bar(F, s - 0.06, s + 0.06, 10.85, 11.05, 0.2, PALE, -0.05))));
    out.push(bar(F, 0, len, 9, 9.12, 0.12, CONCRETE, -0.15), bar(F, 0, len, 9.95, 10.65, 0.12, CONCRETE, -0.2));
    out.push(...nearOnly(at.slice(1).flatMap((s, i) => { const a = at[i]! + 0.1, b = s - 0.1, m = (a + b) / 2, k = 0.035; const strap = (x0: number, v0: number, x1: number, v1: number): RoofPart => F.solid([[x0 - k, v0], [x0 + k, v0], [x1 + k, v1], [x1 - k, v1]], -0.06, 0.04, CONCRETE); return [strap(a + k, 9.12, b - k, 9.53), strap(b - k, 9.12, a + k, 9.53), strap(a + k, 9.53, b - k, 9.95), strap(b - k, 9.53, a + k, 9.95), bar(F, m - 0.09, m + 0.09, 9.42, 9.64, 0.06, PALE, -0.08)]; })));
    if (!front) continue;
    out.push(...nearOnly([7.5, 7.95, 8.45].map((y) => bar(F, 0, len, y, y + 0.14, 0.14, PALE))), bar(F, -0.02, len + 0.02, 5.95, 6.15, 0.2, CONCRETE));
    at.slice(1).forEach((s, i) => pane(PANES, F, at[i]! + 0.1, s - 0.1, 6.25, 7.4, 1, 0.06));
    for (const s of [0.42, len - 0.42]) pane(PANES, F, s - 0.24, s + 0.24, 3.85, 5.4, 1, 0.07);
    out.push(bar(F, 0.8, len - 0.8, 3.75, 5.9, 0.1, CONCRETE), ...nearOnly([[0.12, 0.05], [0.72, 0.05], [len - 0.77, 0.05], [len - 0.17, 0.05]].map(([s, w]) => bar(F, s!, s! + w!, 3.75, 5.9, 0.16, PALE))));
    out.push(bar(F, -0.02, len + 0.02, 2.84, 3.32, 0.32, CONCRETE), bar(F, 0.25, len - 0.25, 3.32, 3.55, 0.24, CONCRETE), bar(F, 0.75, len - 0.75, 3.55, 3.75, 0.17, CONCRETE), ...[0.3, len - 0.3].map((s) => bar(F, s - 0.3, s + 0.3, 3.32, 3.72, 0.28, CONCRETE)));
    const c = len / 2, y = 4.8, carve = (pts: readonly [number, number][], t: number, colour = PALE): RoofPart => F.solid(pts.map(([a, b]): [number, number] => [c + a, y + b]), 0.05, t, colour);
    out.push(...nearOnly([
      carve([[-0.28, 0.3], [0.28, 0.3], [0.28, -0.1], [0.16, -0.36], [0, -0.48], [-0.16, -0.36], [-0.28, -0.1]], 0.2), carve([[-0.28, 0.1], [0.28, 0.1], [0.28, 0.2], [-0.28, 0.2]], 0.24, PANEL), carve([[-0.06, -0.4], [0.06, -0.4], [0.06, 0.1], [-0.06, 0.1]], 0.24, PANEL),
      carve([[-0.17, 0.34], [0.17, 0.34], [0.22, 0.55], [0.08, 0.68], [-0.08, 0.68], [-0.22, 0.55]], 0.24), carve([[-0.1, 0.68], [0.1, 0.68], [0.16, 0.85], [0, 0.98], [-0.16, 0.85]], 0.19, PANEL),
      ...[-1, 1].flatMap((k) => [carve([[k * 0.33, -0.42], [k * 0.6, -0.5], [k * 0.52, 0], [k * 0.36, 0.05]], 0.19), carve([[k * 0.35, 0], [k * 0.55, 0.02], [k * 0.6, 0.35], [k * 0.4, 0.42]], 0.22), carve([[k * 0.36, 0.42], [k * 0.52, 0.4], [k * 0.5, 0.62], [k * 0.38, 0.62]], 0.2), carve([[k * 0.24, 0.6], [k * 0.5, 0.7], [k * 0.42, 0.88], [k * 0.22, 0.75]], 0.15, PANEL)]),
      carve([[-0.5, -0.72], [0.5, -0.72], [0.62, -0.56], [0, -0.62], [-0.62, -0.56]], 0.17),
    ]));
  }
  out.push(brick([[G.u0 - 0.14, G.p0 + 0.1], [G.u1 + 0.14, G.p0 + 0.1]], 0, 2.82, 0.22), brick([[G.u1 + 0.14, G.p1 - 0.1], [G.u0 - 0.14, G.p1 - 0.1]], 0, 2.82, 0.22));
  for (const [v0, v1] of [[G.v0, G.p0 + 0.12], [G.p1 - 0.12, G.v1]] as const) out.push(brick([[G.u1 + 0.13, v1], [G.u1 + 0.13, v0]], 0, 2.84, 0.3), brick([[G.u0 - 0.13, v0], [G.u0 - 0.13, v1]], 0, 2.84, 0.3));
  const S = free('n', G.p1 - 0.1, G.u0, G.u1);
  out.push(bar(S.F, S.s(18), S.s(17), 0.04, 2.15, 0.08, DOOR)); for (const u of [19.9, 19.2]) pane(DARK, S.F, S.s(u) - 0.25, S.s(u) + 0.25, 1.1, 2.1, 1, 0.05);
  for (const [v, k] of [[G.p0 + 0.2, 1], [G.p1 - 0.2, -1]] as const) {
    const w = free(k > 0 ? 's' : 'n', v, 15.6, 17.1);
    out.push(slab(15.55, v - 0.05, 15.65, v + 0.05, 0.03, 2.6, IRON), ...[0, 1.46].map((s) => bar(w.F, s, s + 0.05, 0.08, 2.5, 0.05, IRON)), ...nearOnly(range(13).map((i) => bar(w.F, 0, 1.5, 0.1 + i * 0.195, 0.16 + i * 0.195, 0.03, IRON, -0.03))));
  }
  out.push(...nearOnly([18.9, 16.3].map((u) => slab(u - 0.2, 22.65, u + 0.2, 23.05, 2.72, 2.86, IRON))));
  const y = TOP.gate; out.push(pipe(16.2, 22, 0.05, y, 15.4, WHITE, 5), ...nearOnly([-0.03, 0.03].map((d): RoofPart => ({ type: 'crystal', colour: '#b8322b', corners: ([[0.5, 14.36], [0.5, 14.92], [0.4, 14.7], [0.6, 14.66], [0.42, 14.5], [0.58, 14.47]] as const).flatMap(([k, y]) => [0, 0.004].map((e) => at3(16.24 + k * 1.1 - (d + e), 22 + k * 0.6 + (d + e) * 2, y))) }))), ...([[0, 0.3, '#b8322b'], [0.3, 0.7, '#e6e3dc'], [0.7, 1, '#b8322b']] as const).map(([p, q, colour]): RoofPart => ({ type: 'crystal', colour, corners: [p, q].flatMap((k) => [-0.012, 0.012].flatMap((d) => [14.15, 15.2].map((h) => at3(16.24 + k * 1.1 - d, 22 + k * 0.6 + d * 2, h - k * 0.2)))) })));
  return out;
};

const PINNACLES = [-8.1, -4.7, -1.3, 2.1, 5.45] as const;
const hall = (): RoofPart[] => {
  const H = HALL, out: RoofPart[] = [], rows = [[8.62, 9.08], [9.22, 10.18], [10.32, 11.18], [11.36, 11.82], [12, 12.92]] as const;
  for (const [way, line, p, q] of [['n', H.cv0, H.cu0, H.cu1], ['s', H.cv1, H.cu0, H.cu1], ['e', H.cu1, H.cv0, H.cv1], ['w', H.cu0, H.cv0, H.cv1]] as const) {
    const S = on(way, line, p, q), { F, len } = S, n = Math.round(len / 0.565), d = len / n, long = way === 'n' || way === 's', big = long ? PINNACLES.map((u) => S.s(u)) : [];
    for (const [y0, y1] of rows) for (const i of range(Math.ceil(n / 2))) pane(PANES, F, 2 * i * d + 0.05, Math.min(len, (2 * i + 2) * d) - 0.05, y0, y1, Math.min(2, n - 2 * i), 0.05);
    out.push(bar(F, 0, len, 12.95, 13.92, 0.16, CONCRETE, -0.22), ...nearOnly([9.08, 10.18, 11.18, 11.82].map((y, i) => bar(F, 0, len, y, rows[i + 1]![0], 0.13, CONCRETE))), ...nearOnly([bar(F, 0, len, 13.8, 13.95, 0.22, PALE, -0.24)]));
    out.push(...range(n + 1).map((i) => i * d).filter((s) => !big.some((b) => Math.abs(b - s) < 0.3)).map((s) => bar(F, s - 0.085, s + 0.085, 8.52, 14.4, 0.32, PALE, -0.05)));
    for (const s of big) out.push(bar(F, s - 0.24, s + 0.24, 8.52, 14.35, 0.44, PALE, -0.05), F.solid([[s - 0.2, 14.35], [s + 0.2, 14.35], [s + 0.05, 15.25], [s - 0.05, 15.25]], 0.02, 0.4, PALE), ...nearOnly(range(3).map((j) => bar(F, s - 0.25 + j * 0.05, s + 0.25 - j * 0.05, 14.4 + j * 0.27, 14.5 + j * 0.27, 0.45 - j * 0.03, CONCRETE, -0.02))));
  }
  const R = ROOM, Q = free('n', R.glass, R.u0, R.u1 - 0.1);
  out.push(bar(Q.F, 0, Q.len, 0.5, 3.4, 0.04, IRON)); for (const i of range(6)) pane(DARK, Q.F, 0.06 + (i * (Q.len - 0.1)) / 6, ((i + 1) * (Q.len - 0.1)) / 6, 0.6, 3, 3, 0.05);
  out.push(slab(TERRACE.u0 + 0.2, R.glass - 0.35, R.u1 + 0.25, R.glass + 0.1, 3.4, 3.66, COPPER), slab(-3.6, R.trellis, R.u1 - 0.2, R.trellis + 0.14, 3.05, 3.32, CONCRETE), slab(-3.6, R.glass - 0.4, R.u1 - 0.2, R.glass - 0.05, 3.05, 3.32, CONCRETE));
  out.push(...nearOnly(range(20).map((i) => slab(-3.5 + i * 0.65, R.trellis + 0.1, -3.36 + i * 0.65, R.glass - 0.3, 3.08, 3.3, CONCRETE))));
  out.push(...[-2.6, 0.5, 3.6, 6.7].map((u) => slab(u - 0.14, R.columns - 0.14, u + 0.14, R.columns + 0.14, 0.45, 3.06, '#9b8d7a')));
  out.push(slab(-3.9, R.planter - 0.08, R.u1, R.planter + 0.12, 0, 0.56, STONE), slab(-3.9, R.planter + 0.12, R.u1, R.glass - 0.06, 0.4, 0.52, '#4a3f33'));
  out.push(...leaves(150, (f) => [-3.7 + 12.6 * f(1), R.planter + 0.35 + f(2) * 0.8], 0.55, 0.9, 5));
  const at = uv(-6.2, 35.2); out.push(loft(circle(at, 0.62, 8, 0.4), TOP.hall, circle(at, 0.55, 8, 0.4), 15.6, FLAT), loft(circle(at, 0.72, 8, 0.4), 15.6, circle(at, 0.72, 8, 0.4), 15.78, CONCRETE), ...nearOnly(range(4).map((i) => { const [x, z] = circle(at, 0.45, 4)[i]!; return loft(circle([x, z], 0.1, 4), 15.75, circle([x, z], 0.1, 4), 16.05, CONCRETE); })), loft(circle(at, 0.8, 8, 0.4), 16.02, circle(at, 0.6, 8, 0.4), 16.2, CONCRETE));
  for (const u of [-1.7, 4.8]) out.push(slab(u - 0.55, 34.3, u + 0.55, 35.4, TOP.hall, TOP.hall + 0.4, WHITE), slab(u - 0.45, 34.4, u + 0.45, 35.3, TOP.hall + 0.4, TOP.hall + 0.48, '#93a5ab'));
  return out;
};
const rand = (i: number, k: number): number => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
function leaves(n: number, place: (f: (k: number) => number) => UV, y0: number, tall: number, seed: number): RoofPart[] {
  return nearOnly(range(n).map((i): RoofPart => {
    const f = (k: number): number => rand(i + seed * 101, k), [u, v] = place(f), c = uv(u, v), r = 0.07 + 0.08 * f(4), y = y0 + tall * f(5) * f(6);
    return { type: 'crystal', colour: i % 3 ? LEAF : LEAF2, corners: [...circle(c, r, 4, 6 * f(7)).map(([x, z], j): CrystalPoint => [x, y + (j % 2 ? 0.07 : -0.05), z]), [c[0], y + 0.11, c[1]], [c[0], y - 0.09, c[1]]] };
  }));
}

const entrance = (): RoofPart[] => {
  const T = TERRACE, out: RoofPart[] = [], r = T.riser, t = T.tread;
  out.push(prism([[T.u0 + 0.02, T.v0], [T.neck, T.v0], [T.neck, T.mid], [T.u1, T.mid], [T.u1, T.v1], [T.u0 + 0.02, T.v1]], 0, T.top, STONE));
  out.push(...[1, 2].flatMap((i) => [slab(T.u1 - 0.02, T.mid, T.u1 + t * i, T.v1 - 0.8, 0, T.top - r * i, STONE), slab(T.u0 + 0.02, T.v0 - t * i, T.neck, T.v0 + 0.02, 0, T.top - r * i, STONE)]));
  out.push(slab(T.u0 - 0.1, T.mid + 0.2, -6.1, T.v1 + 0.3, 3.02, 3.32, CONCRETE), slab(T.u0 - 0.1, T.v0 - 0.3, T.neck - 0.1, T.mid + 0.2, 3.02, 3.32, CONCRETE), slab(-4.75, T.mid + 0.2, -4.55, T.v1 + 0.3, 3.02, 3.32, CONCRETE), ...range(9).map((i) => slab(-6.15, T.mid + 0.2 + i * 0.655, -4.7, T.mid + 0.36 + i * 0.655, 3.05, 3.3, CONCRETE)));
  out.push(slab(T.u0 - 2.35, T.v0 - 0.08, -6.1, T.v1 + 0.3, 3.32, 3.42, COPPER), brick([[-5.6, T.v1 + 0.1], [-4.75, T.v1 + 0.1], [-4.75, T.v1 - 0.4], [-5.6, T.v1 - 0.4], [-5.6, T.v1 + 0.09]], 0.4, 2.62, 0.2));
  const D = on('e', T.u0, T.v0, 29.4), s = D.s(21.5);
  out.push(bar(D.F, s - 1.5, s + 1.5, T.top, 2.95, 0.05, IRON), ...[-1, 1].map((k) => bar(D.F, s + k * 0.05, s + k * 1.35, T.top + 0.03, 2.75, 0.09, DOOR)), ...nearOnly([-1, 1].flatMap((k) => range(9).map((i) => bar(D.F, s + k * 0.12, s + k * 1.28, 0.62 + i * 0.235, 0.68 + i * 0.235, 0.13, IRON)))));
  const W = on('e', -12, 25.4, 29.4);
  out.push(bar(W.F, 0.1, W.len - 0.1, 4.2, 6.75, 0.05, IRON), bar(W.F, 0, W.len, 6.75, 6.95, 0.35, CONCRETE)); pane(PANES, W.F, 0.15, W.len - 0.15, 5.25, 6.7, 5, 0.06); pane(PANES, W.F, 0.15, W.len - 0.15, 4.25, 5.2, 5, 0.06);
  const L = on('n', 24.3, 9.3, 14), U = on('n', 25.4, 9.3, 14.6), V = on('w', 9.3, 25.4, 39);
  for (const i of range(5)) { const q = L.s(10 + i * 0.52); pane(DARK, L.F, q - 0.13, q + 0.13, 0.75, 2.45, 1, 0.06); }
  out.push(bar(U.F, U.s(13.2), U.len + 0.06, 4.25, 5.95, 0.05, IRON), bar(V.F, -0.06, 2.4, 4.25, 5.95, 0.05, IRON), bar(U.F, U.s(13.6), U.len + 0.35, 5.95, 6.12, 0.35, CONCRETE), bar(V.F, -0.35, 2.7, 5.95, 6.12, 0.35, CONCRETE));
  pane(PANES, U.F, U.s(13.1), U.len, 4.35, 5.88, 6, 0.06); pane(PANES, V.F, 0, 2.3, 4.35, 5.88, 4, 0.06);
  return out;
};

const water = (): RoofPart[] => {
  const out: RoofPart[] = [prism(POOL, 0, 0.11, WATER), prism(STRIP, 0, 0.11, WATER)], edge = (p: UV, q: UV, k = 0.14): RoofPart => slab(Math.min(p[0], q[0]) - k, Math.min(p[1], q[1]) - k, Math.max(p[0], q[0]) + k, Math.max(p[1], q[1]) + k, 0, 0.15, FLAG);
  POOL.forEach((p, i) => { const q = POOL[(i + 1) % POOL.length]!; if (!(p[0] === -1.2 && q[0] === -1.2)) out.push(edge(p, q)); });
  out.push(edge(STRIP[0]!, STRIP[1]!), edge(STRIP[1]!, STRIP[2]!), edge(STRIP[3]!, STRIP[0]!));
  const jet = (u: number, v: number, h: number, r: number): RoofPart[] => { const c = uv(u, v); return [loft(circle(c, r, 6), 0.1, circle(c, r * 0.3, 6), h, '#cfd8da'), ...nearOnly([loft(circle(c, r * 2.6, 8), 0.1, circle(c, r * 1.6, 8), 0.16, '#b9c4c5')])]; };
  out.push(...[-1.6, 2.2, 6].flatMap((u) => jet(u, 24.8, 0.55, 0.05))); { const c = uv(3, 17.4); out.push(loft(circle(c, 0.6, 10), 0.1, circle(c, 0.38, 10), 0.24, '#93a3a5'), loft(circle(c, 0.3, 10), 0.24, circle(c, 0.08, 10), 0.46, '#b4c0c1')); }
  out.push(...leaves(80, (f) => { const k = Math.floor(f(9) * 4), [u, v] = [[0.9, 19.4], [5.4, 16.4], [-0.3, 13.9], [4.6, 19.9]][k]!; return [u! + f(1) * 0.7, v! + f(2) * 0.6]; }, 0.15, 0.9, 8));
  const path = [[-3.5, 21.4, 13.6, 24], [6.9, 15.6, 9.4, 21.4], [10, 8.4, 11, 15.6], [-9.5, 8.5, -5.6, 15.1], [-5.6, 8.5, -0.2, 10.6]] as const;
  for (const [u0, v0, u1, v1] of path) {
    out.push(slab(u0, v0, u1, v1, 0, 0.03, FLAG));
    const n = Math.round((v1 - v0) / 0.9), h = (v1 - v0) / n;
    out.push(...nearOnly(range(n).flatMap((j) => { const v = v0 + j * h; let u = u0 + 0.6 * rand(j, 3); const b: RoofPart[] = [slab(u0, v - 0.012, u1, v + 0.012, 0.02, 0.038, JOINT)]; for (let k = 0; u < u1; k++) { b.push(slab(u - 0.012, v, u + 0.012, v + h, 0.02, 0.038, JOINT)); u += 0.8 + 1.1 * rand(k + j * 31, 4); } return b; })));
  }
  return out;
};

const hoskin = (): RoofPart[] => {
  const out: RoofPart[] = [], G = GARDEN, H = on('s', 43, -7.8, 5.5);
  pane(DARK, H.F, 0.15, H.len - 0.15, 2.7, 4.1, 14, 0.05); out.push(slab(-7.8, 42.9, 5.5, 43.6, 4.2, 4.36, COPING));
  out.push(...stack('e', -7.8, 43.05, 43.85, { y1: 8.3 }));
  const S = on('s', SE.low, 8.8, SE.notch[0]), B = on('s', SE.south, 8.8, SE.notch[0]), K = on('s', 45.2, -21, -11), T = on('s', SE.notch[1], SE.notch[0], SE.front);
  for (const i of range(8)) { const s = S.s(10 + i * 0.95); pane(DARK, S.F, s - 0.16, s + 0.16, 2.5, 4, 1, 0.05); }
  pane(PANES, B.F, 0.8, B.len - 0.6, 4.75, 5.9, 9, 0.05); out.push(bar(B.F, 0.5, B.len - 0.3, 5.95, 6.12, 0.6, CONCRETE)); pane(PANES, T.F, 0.5, T.len - 0.5, 4.75, 5.9, 4, 0.05); out.push(bar(T.F, 0.2, T.len, 5.95, 6.12, 0.5, CONCRETE));
  for (const i of range(6)) { const s = K.s(-19.2 + i * 0.66); pane(DARK, K.F, s - 0.15, s + 0.15, 2.4, 4.65, 1, 0.05); } out.push(bar(K.F, K.s(-19.5), K.s(-15.6), 4.68, 4.85, 0.14, COPPER));
  for (const [u0, u1, v] of [[G.gapA[0], G.gapA[1], G.middle - 0.1], [G.gapB[0], G.gapB[1], G.middle - 0.1]] as const) out.push(...[0.3, 1.5, 2.85].map((y) => slab(u0, v - 0.03, u1, v + 0.03, y, y + 0.06, IRON)), ...range(5).map((i) => { const u = u0 + ((i + 0.5) * (u1 - u0)) / 5; return slab(u - 0.02, v - 0.02, u + 0.02, v + 0.02, 0, 2.95, IRON); }));
  out.push(...[0.3, 1.5, 2.85].map((y) => slab(G.east - 0.2, 47.2, G.east - 0.14, 47.8, y, y + 0.06, IRON)), ...range(5).map((i) => slab(G.east - 0.19, 47.24 + i * 0.12, G.east - 0.15, 47.28 + i * 0.12, 0, 2.95, IRON)));
  const L = on('w', G.west, 45, G.left); out.push(bar(L.F, L.s(45.6), L.s(46.6), 0.05, 2.2, 0.08, IRON));
  out.push(slab(-10.6, G.middle + 0.05, 8, G.middle + 0.6, 0, 0.62, '#45542f')); out.push(...leaves(150, (f) => [-10.6 + 18.6 * f(1), G.middle + 0.05 + 0.6 * f(2)], 0.6, 0.15, 11), ...leaves(330, (f) => [9.5 + 12.2 * f(1), G.right + 0.04 + 0.12 * f(2)], 1.2, 2.2, 12), ...leaves(230, (f) => [-10.8 + 9 * f(1), G.middle + 0.04 + 0.1 * f(2)], 1.4, 1.9, 13));
  return out;
};

const lane = (): RoofPart[] => {
  const A = LANE, out: RoofPart[] = [], W = on('w', A.wall, 17.5, 29.4), [b0, b1, , b3] = A.box;
  out.push(slab(A.u0, A.v0, A.wall + 0.1, A.v1, 2.75, 3.05, COPING), bar(W.F, W.s(19.6), W.s(24.4), 0.02, 2.7, 0.05, IRON), ...range(4).map((i) => bar(W.F, W.s(19.75 + i * 1.14), W.s(20.8 + i * 1.14), 0.05, 2.45, 0.1, TIMBER)), ...nearOnly([lines(W.F, W.s(19.75), W.s(24.2), 0.1, 2.4, 0.1, 'ribs', 0.16, 0.025, DOOR)]));
  [5.5, 6.1, 6.7, 7.35].forEach((top, i) => { const v = 22 + i * 1.15, q = free('w', A.wall - 0.35, v + 0.8, v + 1.2); out.push(brick([[A.wall - 0.9, v], [A.wall - 0.9, v + 0.8]], 3.05, top - 3.05, 0.95), slab(A.wall - 0.92, v - 0.03, A.wall + 0.05, v + 0.83, top, top + 0.09, COPING)); if (i < 3) { pane(DARK, q.F, 0, q.len, 3.2, top - 0.1, 1, 0.04); out.push(slab(A.wall - 0.35, v + 0.78, A.wall + 0.05, v + 1.2, 3.05, top, IRON)); } });
  const X = on('w', b0, b1, b3); pane(PANES, X.F, 0.7, 2.6, 9, 10, 3, 0.06);
  out.push(slab(-24.15, -14.6, -23.95, 3.2, 0, 0.55, CONCRETE), slab(-24.15, -40.5, -23.95, -21.5, 0, 0.7, CONCRETE));
  const R = ROUND, c = uv(R.at[0], R.at[1]), foot = circle(c, R.r, 8, 0.393 - 0.286), kerb = circle(c, R.r + 0.18, 8, 0.393 - 0.286), tip: CrystalPoint = [c[0], 6.05, c[1]];
  out.push(loft(kerb, R.deck, kerb, 5.12, CONCRETE), ...range(8).map((i): RoofPart => { const p = foot[i]!, q = foot[(i + 1) % 8]!; return { type: 'crystal', colour: i % 2 ? '#7d8e94' : '#87989d', corners: [[p[0], 5.1, p[1]], [q[0], 5.1, q[1]], [c[0], 5.1, c[1]], tip] }; }));
  out.push(...nearOnly(foot.map(([x, z]): RoofPart => { const l = Math.hypot(x - c[0], z - c[1]), nx = (-(z - c[1]) / l) * 0.05, nz = ((x - c[0]) / l) * 0.05; return { type: 'crystal', colour: WHITE, corners: [[x + nx, 5.12, z + nz], [x - nx, 5.12, z - nz], [x + nx, 5.2, z + nz], [x - nx, 5.2, z - nz], [c[0] + nx, 6.05, c[1] + nz], [c[0] - nx, 6.05, c[1] - nz], [c[0] + nx, 6.14, c[1] + nz], [c[0] - nx, 6.14, c[1] - nz]] }; })));
  return out;
};

const roofs = (): RoofPart[] => {
  const out: RoofPart[] = [], r = TOP.range, k = TOP.kitchen, e = TOP.east;
  const flues = (u: number, v: number, y: number): RoofPart[] => [slab(u - 0.4, v - 0.55, u + 0.4, v + 0.55, y, y + 1.25, FLAT), slab(u - 0.46, v - 0.61, u + 0.46, v + 0.61, y + 1.25, y + 1.36, CONCRETE), ...nearOnly([-0.25, 0.25].map((d) => pipe(u, v + d, 0.13, y + 1.36, y + 1.6, IRON)))];
  out.push(...flues(16, -22.1, r), ...flues(16.1, -18.2, r), slab(16.1, -22.1, 16.35, -18.2, r, r + 0.8, FLAT), ...flues(17, 4.9, r), ...flues(17.1, 9, r), slab(17.15, 4.9, 17.4, 9, r, r + 0.8, FLAT), ...flues(-17.8, 6.5, r), ...flues(-17.7, 10.8, r), slab(-17.6, 6.5, -17.35, 10.8, r, r + 0.8, FLAT), ...flues(-17.6, 24.6, TOP.box));
  for (const [u0, v0, u1, v1] of [[17.3, 10.4, 17.9, 17.6], [17.9, 10.4, 19.6, 10.9], [13, -16.2, 18.7, -15.6], [-16, 3.6, -15.4, 18.6], [-21, 3.6, -16, 4.1], [-15.2, 18.6, -14.7, 22.2]] as const) out.push(slab(u0, v0, u1, v1, r, r + 0.05, STRIPE));
  out.push(slab(12.9, -35.9, 15.2, -33.4, r - 0.1, 11, WHITE), slab(12.8, -36, 15.3, -33.3, 11, 11.12, CONCRETE));
  const light = (u: number, v: number, a: number, b: number, y: number): RoofPart[] => [slab(u - a, v - b, u + a, v + b, y, y + 0.3, WHITE), slab(u - a + 0.1, v - b + 0.1, u + a - 0.1, v + b - 0.1, y + 0.3, y + 0.36, '#8b9ca2')];
  for (const [u, v, a, b] of [[-1.3, -38.8, 0.45, 1.2], [18.1, -20.2, 0.65, 0.45], [19.1, 6.9, 0.6, 0.45], [-19.6, 8.4, 1.1, 0.4], [-20.8, -23, 0.5, 0.65], [-20.7, -18.6, 1.1, 0.45], [18.2, -16.9, 0.45, 0.55], [19.2, 9.8, 0.45, 0.55]] as const) out.push(...light(u, v, a, b, r));
  for (const u of [-6.2, -2.8, 0.6, 4]) out.push(...light(u, 41.5, 0.42, 0.42, TOP.brick));
  for (const [u, v] of [[-19.4, 33], [-17.3, 33], [-17.3, 35.6], [-19.4, 38], [-16.7, 40.6], [-12.6, 40.6]] as const) out.push(...light(u, v, 0.38, 0.38, k));
  const duct = (u0: number, v0: number, u1: number, v1: number, y: number): RoofPart => slab(u0, v0, u1, v1, y + 0.2, y + 0.85, WHITE);
  out.push(duct(-19, 30.6, -18.4, 37, k), duct(-18.4, 36.3, -15.6, 36.9, k), duct(-15, 31.2, -14.2, 36.4, k), duct(-18.4, 37.4, -14.6, 38.4, k), duct(-18.2, 38.4, -17.6, 41.8, k), duct(-17.6, 41.2, -11.3, 41.8, k), duct(19.4, 28.5, 20, 31.9, e), duct(16.2, 31.4, 19.4, 31.9, e), duct(16.1, 29.4, 16.6, 31.4, e), duct(14.4, 29.3, 16.1, 29.8, e), slab(14.5, 30.4, 16, 31.7, e, e + 1, WHITE), slab(17.3, 28.2, 18.2, 29, e, e + 0.8, STRIPE), slab(12.5, 35.3, 13.9, 36.5, e, 8.6, FLAT), slab(12.4, 35.2, 14, 36.6, 8.6, 8.72, CONCRETE), slab(16.3, 33, 17.5, 33.7, e, e + 0.5, WHITE));
  const vents: readonly (readonly [number, number])[] = [[13.5, -29.8], [15.6, -31.4], [18.1, -33], [18.6, -36.2], [16.3, -28.2], [12.7, -26.6], [15.9, -26.2], [17, -26], [17.3, -14], [14.3, -13.4], [15, -8.8], [18.4, -8.7], [19.7, -5], [15.6, -4.8], [17.6, -1], [14, -0.1], [18.4, 1.2], [13.1, 5.5], [15.7, 4.8], [15.6, 6.5], [14.8, 7.9], [15, 13.5], [18.8, 12.6], [15.9, 17.2], [-7.4, -38.5], [-7.6, -37.6], [-4.4, -37.1], [-3.6, -36.2], [0.2, -38], [2.3, -39], [4.9, -39], [6.6, -38.6], [4.8, -37], [9.4, -39.8], [11.4, -40.4], [12.3, -40], [10.4, -37.3], [-1.6, -35.8], [-19.4, -29.5], [-18.8, -27.4], [-20.5, -24.7], [-15.7, -20.9], [-18, -23.8], [-17.6, -18.3], [-19.2, -16.2], [-15.2, -16.3], [-20.2, -12.8], [-19.4, -12.4], [-17.5, -10], [-21.2, -6.5], [-17.8, -6.5], [-20.3, -3.2], [-17, -2.2], [-20.2, 2.5], [-16.3, 1.6], [-14.3, 6.3], [-14.7, 11.5], [-19, 10.3], [-19, 14.2], [-18.6, 15.8], [-13.8, 17], [-13.4, 20], [-13.4, 22.2]];
  out.push(...nearOnly(vents.map(([u, v], i) => pipe(u, v, 0.09 + 0.05 * (i % 3), r, r + 0.4 + 0.12 * (i % 4), i % 2 ? WHITE : STRIPE, 5))));
  return out;
};

type Hole = readonly [p: number, q: number, y0: number, y1: number];
const TONES = ['#8f654c', '#84604f', '#966b4e', '#b38b69', '#8c6a57'];
const mixed = (rows: readonly (readonly [way: Way, line: number, p: number, q: number, y0: number, y1: number, holes?: readonly Hole[]])[]): RoofPart => ({
  type: 'brickRuns', share: 0.16, colours: TONES, longest: 2, every: 2, out: 0.045, seed: 7,
  faces: rows.map(([way, line, p, q, y0, y1, holes = []]) => { const S = on(way, line, p, q); return { ...two(S.F, 0, S.len), y0, y1, open: holes.map(([a, b, v0, v1]) => ({ u0: Math.min(S.s(a), S.s(b)), u1: Math.max(S.s(a), S.s(b)), y0: v0, y1: v1 })) }; }),
});
const WALLS = mixed([
  ['n', HALL.v0, HALL.u0, HALL.u1, 3.7, 8.4], ['e', 21.6, 20, 15.9, 0.1, 8.7, [[17, 19, 1.5, 2]]], ['e', 21.5, 14.8, 8.385, 0.1, 8.7], ['e', 20.3, 2.85, -1.7, 0.1, 8.7], ['e', 21.9, -2.6, -6.9, 0.1, 8.7], ['e', 20.6, -12, -18.215, 0.1, 8.7],
  ['e', SE.front, GATE.v1 - 0.3, PORT.v0, 0.1, 8], ['e', SE.front, 25.4, SE.notch[1], 3.8, 6.6, [[25.4, 37.1, 4.1, 5.85], [25.4, 28.1, 3, 7]]], ['e', SE.box, 38.24, 41.7, 0.1, 3.6], ['s', GARDEN.middle, GARDEN.gapA[1], GARDEN.gapB[0], 0.6, 2.8], ['s', GARDEN.right, GARDEN.gapB[1], GARDEN.east, 0.1, 2.8],
  ['e', 21.5, 4.865, 2.85, 0.1, 6.6], ['e', 20.9, -6.9, -10.7, 0.1, 8.7], ['e', 20.6, -21.685, -23.7, 0.1, 6.6], ['e', 19, -23.7, -29.1, 0.1, 8.7], ['e', 20.5, -30.6, -36.7, 0.1, 8.7],
  ['w', -23.5, -32.2, -19.535, 0.1, 8.7], ['w', -22.3, -15, -10.4, 0.1, 8.7], ['w', -23.2, -9.1, -5, 0.1, 8.7], ['w', -22.5, -5, -1.4, 0.1, 8.7], ['w', -22, 8.535, 12, 0.1, 8.7], ['w', -23.5, -40.7, -32.2, 0.1, 4.8],
  ['s', 43, -7.8, 5.5, 4.5, 8.3], ['s', 44.5, 5.5, 8.9, 3, 8.3], ['s', 46.2, -11, -7.8, 3, 8.3], ['n', -41.8, 15.4, 8.9, 0.1, 8.7],
  ...EAST.filter((l) => l.kind === 'brick' && Math.abs(l.p - l.q) > 1.5).map(({ p, q, at }) => ['w', at, p, q, 0.1, 8.7] as const), ...WEST.filter((l) => l.kind === 'brick' && !l.low && Math.abs(l.p - l.q) > 1.5).map(({ p, q, at }) => ['e', at, p, q, 0.1, 8.7] as const),
]);

const BUILT: RoofPart[] = [...quad(), ...streets(), ...gate(), ...hall(), ...entrance(), ...water(), ...hoskin(), ...lane(), ...roofs()];
const mids = (keep: (top: number, i: number) => boolean): LocalXZ[] => PIECES.flatMap(({ outline, top }, i) => { if (!keep(top, i) || outline.length !== 4) return []; const [u, v] = [0, 1].map((k) => outline.reduce((s, p) => s + p[k]!, 0) / 4) as [number, number]; return [uv(u, v)]; });
const GATES = [uv(17.6, 20.4), uv(17.6, 22.8), uv(17.6, 25.2)], CROWN = [uv(0, 34)];
const COPED = [uv(18, 0), uv(-18, -5), ...FLIGHTS.flatMap((f) => blades(f).map(({ p, q }) => (f.way === 'n' ? uv((p + q) / 2, (f.front + f.back) / 2) : uv((f.front + f.back) / 2, (p + q) / 2)))), uv(-17.4, 26), uv(20.8, 26.8)];
export default {
  osm: 'r4323',
  name: 'Massey College',
  style: 'blank', wall: BRICK, roof: ROOF, trim: CONCRETE, glass: GLASS, surface: 'brick', mortar: MORTAR,
  wallColours: [{ parts: [...GATES, ...CROWN], colour: CONCRETE, minLength: 0.05 }, { parts: mids((top) => top <= 0.5), colour: STONE, minLength: 0.05 }, { parts: [uv(3, 17)], colour: IRON, minLength: 0.05 }, { parts: [uv(-6, 22)], colour: STONE, minLength: 0.05 }],
  doors: [{ wall: uv(TERRACE.u0, 21.5), width: 2.4, height: 2.2, shape: 'rect' }, { wall: uv(LANE.wall, 21.5), width: 2, height: 2.2, shape: 'rect' }],
  roofParts: [
    ...BUILT, WALLS,
    { type: 'cornice', parts: COPED, height: 0.09, overhang: 0.05, colour: COPING },
    { type: 'cornice', parts: [uv(-0.5, 42), uv(-9.4, 44), uv(7.2, 43)], height: 0.11, overhang: 0.05, colour: COPING },
    { type: 'cornice', parts: [uv(10.4, 34), uv(-16, 43), uv(14, 40), uv(12, 45), uv(20, 43), uv(11.5, 24.8)], height: 0.12, overhang: 0.06, colour: COPPER },
    { type: 'cornice', parts: [...mids((top, i) => top === TOP.garden && i > 0), uv(22, 34), uv(22, 40)], height: 0.12, overhang: 0.05, colour: STONE },
    { type: 'cornice', parts: mids((top) => top === TOP.round), height: 0.14, overhang: 0.05, colour: COPING },
    { type: 'stripWindows', windows: PANES, bar: 0.05, deep: 0.035, out: 0.015, glass: GLASS, colour: IRON },
    { type: 'stripWindows', windows: DARK, bar: 0.05, deep: 0.035, out: 0.015, glass: DARKGLASS, colour: IRON },
  ],
} satisfies BuildingProfile;
