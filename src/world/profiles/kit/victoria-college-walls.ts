import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { StripWindow } from '../../appearance/parts/strip-windows.ts';
import type { LocalXZ, RoofPart } from '../../appearance/profile.ts';
import type { WallSurface } from '../../wall-surface.ts';
import { nearOnly } from './near-only.ts';
import { archOutline, face, loft, type Face } from './stonework.ts';
import { at3, exact, EAVE, GUT, H1, H2, H3, LIFT, polar, SKIN, TABLE, type UV } from './victoria-college-plan.ts';

export const RED = '#635249', RED_JOINT = '#837267', PALE = '#9e978c', PALE_JOINT = '#7c7469', SMOOTH = '#6c584f', STRING = '#5d4b42', DARK = '#4b3a32';
export const CREAM = '#c5baa3', FRAME = '#bfaea1', GLASS = '#2f373d', BLIND = '#a7a8a2', BRONZE = '#33463f', BRONZE_LIGHT = '#4d665b', SLATE = '#4e545c', SLATE_LINE = '#3f454c', DECK = '#7d867c', LEAD = '#8b9193', IRON = '#26282a';
export const TILE = '#7f4b3e', TILE_RIB = '#8b5a4d', TILE_ROW = '#603a30', COPPER = '#5f978c', CONE = '#6c4f43', PINK = '#9a6550', OAK = '#6f4428', OAK_DARK = '#583420';
const REDS = ['#5c4b43', '#73625a', '#79685f', '#57463e', '#6e5b51'], PALES = ['#aea69b', '#8c8278', '#9f9380', '#928b83', '#b3ada2', '#958578', '#9d9287'];

export type Pt = readonly [s: number, h: number];
export const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
let grain = 23;
export const chance = (): number => { grain = (grain * 48271) % 2147483647; return grain / 2147483647; };

export interface Hole { s0: number; s1: number; h0: number; h1: number }
export interface Wall { F: Face; L: number; s(at: number): number; holes: Hole[] }
export const plane = (l: UV, r: UV, back = 0): Face => {
  const du = r[0] - l[0], dv = r[1] - l[1], n = Math.hypot(du, dv), nu = -dv / n, nv = du / n;
  const p = (q: UV, t: number): UV => [q[0] + nu * t, q[1] + nv * t], F = face(exact(...p(l, -back)), exact(...p(r, -back)), exact(...p([(l[0] + r[0]) / 2, (l[1] + r[1]) / 2], -back - 1)));
  const lifted = (s: number, t: number, h: number): CrystalPoint => F.at3(s, t, h + LIFT);
  return { ...F, at3: lifted, solid: (pts, t0, t1, colour) => ({ type: 'crystal', colour, corners: [t0, t1].flatMap((t) => pts.map(([s, h]) => lifted(s, t, h))) }) };
};
export const wall = (l: UV, r: UV): Wall => {
  const du = r[0] - l[0], dv = r[1] - l[1], along = Math.abs(du) > Math.abs(dv);
  return { F: plane(l, r, SKIN), L: Math.hypot(du, dv), s: (at) => (along ? (at - l[0]) * Math.sign(du) : (at - l[1]) * Math.sign(dv)), holes: [] };
};
export const bar = (F: Face, s0: number, s1: number, h0: number, h1: number, out: number, colour: string, from = -0.05): RoofPart => F.solid([[s0, h0], [s1, h0], [s1, h1], [s0, h1]], from, out, colour);
export const hull = (colour: string, ...pts: (readonly [u: number, v: number, h: number])[]): RoofPart => ({ type: 'crystal', colour, corners: pts.map((p) => at3(...p)) });
export const box = (u0: number, v0: number, u1: number, v1: number, h0: number, h1: number, colour: string): RoofPart => hull(colour, ...[h0, h1].flatMap((h) => [[u0, v0, h], [u1, v0, h], [u1, v1, h], [u0, v1, h]] as const));
export const drum = (c: UV, r0: number, h0: number, r1: number, h1: number, colour: string, n = 12, turn = 0): RoofPart => {
  const P = (r: number): LocalXZ[] => range(n).map((i) => exact(...polar(c, r, turn + (360 * i) / n)));
  return loft(P(r0), h0 + LIFT, P(r1), h1 + LIFT, colour);
};
export const strap = (p: CrystalPoint, q: CrystalPoint, w: number, t: number, colour: string): RoofPart => {
  const l = Math.hypot(q[0] - p[0], q[2] - p[2]) || 1, nx = (-(q[2] - p[2]) / l) * (w / 2), nz = ((q[0] - p[0]) / l) * (w / 2);
  return { type: 'crystal', colour, corners: [p, q].flatMap(([x, y, z]): CrystalPoint[] => [[x + nx, y - t, z + nz], [x - nx, y - t, z - nz], [x + nx, y, z + nz], [x - nx, y, z - nz]]) };
};
export const rod = (p: CrystalPoint, q: CrystalPoint, r: number, colour: string): RoofPart => {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d), up = Math.abs(d[1]! / l) > 0.9 ? [1, 0, 0] : [0, 1, 0], x = (a: number[], b: number[]): number[] => [a[1]! * b[2]! - a[2]! * b[1]!, a[2]! * b[0]! - a[0]! * b[2]!, a[0]! * b[1]! - a[1]! * b[0]!];
  const a = x(d, up), n = Math.hypot(...a), e = a.map((v) => (v / n) * r), g = x(d, e), m = Math.hypot(...g), f = g.map((v) => (v / m) * r);
  return { type: 'crystal', colour, corners: [p, q].flatMap((c) => [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([i, j]): CrystalPoint => [c[0] + e[0]! * i! + f[0]! * j!, c[1] + e[1]! * i! + f[1]! * j!, c[2] + e[2]! * i! + f[2]! * j!])) };
};
export const railing = (p: CrystalPoint, q: CrystalPoint, o: { h?: number; colour?: string; posts?: number; bars?: boolean; r?: number } = {}): RoofPart[] => {
  const { h = 0.95, colour = IRON, posts = 3, bars = true, r = 0.03 } = o, up = (c: CrystalPoint, d: number): CrystalPoint => [c[0], c[1] + d, c[2]], mid = (f: number): CrystalPoint => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, p[2] + (q[2] - p[2]) * f];
  const f = [up(p, 0.12), up(q, 0.12), up(q, h), up(p, h)];
  return [rod(up(p, h), up(q, h), r, colour), ...nearOnly([...(bars ? [rod(up(p, 0.12), up(q, 0.12), 0.018, colour)] : [rod(up(p, h * 0.5), up(q, h * 0.5), 0.018, colour)]), ...range(posts).map((i) => { const c = mid(posts > 1 ? i / (posts - 1) : 0.5); return rod(up(c, -0.04), up(c, h), r * 0.9, colour); })]),
    ...(bars ? [{ type: 'scoreLines' as const, dir: 'ribs' as const, pitch: 0.14, width: 0.022, out: 0.003, colour, faces: [f, [...f].reverse()] }] : [])];
};

export interface Stone { surface: WallSurface; colour: string; mortar: string; tones: readonly string[]; tall: number }
export const ROCK: Stone = { surface: 'rough-stone', colour: RED, mortar: RED_JOINT, tones: REDS, tall: 0.35 }, LEDGE: Stone = { surface: 'brick', colour: PALE, mortar: PALE_JOINT, tones: PALES, tall: 0.15 };
const strewn = new Map<string, CrystalPoint[][]>();
function strew(F: Face, s0: number, s1: number, h0: number, h1: number, out: number, S: Stone): void {
  if (!S.tones.length) return;
  const rock = S === ROCK, gap = rock ? 1.7 : 1.35, narrow = s1 - s0 < 0.6;
  for (let k = Math.ceil((h0 + LIFT) / S.tall - 0.02); (k + 1) * S.tall <= h1 + LIFT + 0.01; k++) for (let s = narrow ? (chance() < 0.34 ? s0 : s1) : s0 + chance() * gap; s < s1 - (narrow ? 0.1 : 0.2);) {
    const w = narrow ? s1 - s0 : Math.min(rock ? 0.4 + chance() * 0.7 : 0.25 + chance() * 0.5, s1 - s), y = k * S.tall - LIFT, key = `${rock ? 'r' : 'p'}${S.tones[Math.floor(chance() * S.tones.length)]!}`;
    if (w > 0.12) strewn.set(key, [...(strewn.get(key) ?? []), [F.at3(s, out, y), F.at3(s + w - 0.02, out, y), F.at3(s + w - 0.02, out, y + S.tall), F.at3(s, out, y + S.tall)]]);
    s += w + chance() * gap;
  }
}
export const strewnStones = (): RoofPart[] => [...strewn].map(([key, faces]): RoofPart => { const tall = key[0] === 'r' ? 0.35 : 0.15; return { type: 'scoreLines', faces, dir: 'courses', pitch: tall, width: tall - 0.022, start: tall / 2, out: 0.02, colour: key.slice(1) }; });
export const archHoles = (s: number, r: number, sill: number, spring: number, rise = r, k = 5): Hole[] => [
  { s0: s - r, s1: s + r, h0: sill, h1: spring },
  ...range(k).map((i): Hole => { const a = (Math.PI / 2) * (i / k), b = (Math.PI / 2) * ((i + 1) / k), w = r * Math.cos((a + b) / 2); return { s0: s - w, s1: s + w, h0: spring + rise * Math.sin(a), h1: spring + rise * Math.sin(b) }; }),
];
export interface Slope { s: number; half: number; foot: number; apex: number }
export function masonry(W: Wall, s0: number, s1: number, h0: number, h1: number, S: Stone, o: { out?: number; slope?: Slope; depth?: number } = {}): RoofPart[] {
  const { out = SKIN, slope: g } = o, holes = W.holes.filter((q) => q.s1 > s0 && q.s0 < s1 && q.h1 > h0 && q.h0 < h1), ys = [h0, h1];
  for (const q of holes) ys.push(...[q.h0, q.h1].filter((h) => h > h0 && h < h1));
  if (g) for (let h = Math.max(h0, g.foot); h < h1; h += 0.33) ys.push(h);
  const list = [...new Set(ys.map((h) => +h.toFixed(3)))].sort((a, b) => a - b).filter((h, i, all) => i === 0 || i === all.length - 1 || (h - all[i - 1]! > 0.03 && all.at(-1)! - h > 0.03)), parts: RoofPart[] = [];
  interface Run { a: number; b: number; from: number }
  let open: Run[] = [];
  const close = (r: Run, to: number): void => {
    if (r.b - r.a < 0.03 || to - r.from < 0.02) return;
    parts.push({ type: 'wallCourse', path: [W.F.at(r.a, out), W.F.at(r.b, out)], y: r.from + LIFT - 0.002, height: to - r.from + 0.004, depth: o.depth ?? out + 0.12, surface: S.surface, mortar: S.mortar, colour: S.colour, closed: false });
    strew(W.F, r.a, r.b, r.from, to, out, S);
  };
  for (let i = 0; i + 1 < list.length; i++) {
    const y0 = list[i]!, y1 = list[i + 1]!, m = (y0 + y1) / 2;
    let [a, b] = [s0, s1];
    if (g && m > g.foot) { const w = (g.half * (g.apex - m)) / (g.apex - g.foot); a = Math.max(a, g.s - w); b = Math.min(b, g.s + w); }
    let spans: [number, number][] = b > a ? [[a, b]] : [];
    for (const q of holes) if (q.h0 < m && q.h1 > m) spans = spans.flatMap(([p, r]): [number, number][] => (q.s1 <= p || q.s0 >= r ? [[p, r]] : [[p, Math.max(p, q.s0)], [Math.min(r, q.s1), r]])).filter(([p, r]) => r - p > 0.01);
    const next: Run[] = spans.map(([p, r]) => open.find((q) => Math.abs(q.a - p) < 1e-3 && Math.abs(q.b - r) < 1e-3) ?? { a: p, b: r, from: y0 });
    for (const q of open) if (!next.includes(q)) close(q, y0);
    open = next;
  }
  for (const q of open) close(q, h1);
  return parts;
}
const free = (W: Wall, s0: number, s1: number, h: number): [number, number][] => W.holes.filter((q) => q.h0 < h && q.h1 > h).reduce<[number, number][]>((list, q) => list.flatMap(([a, b]): [number, number][] => (q.s1 <= a || q.s0 >= b ? [[a, b]] : [[a, q.s0], [q.s1, b]])).filter(([a, b]) => b - a > 0.05), [[s0, s1]]);
export const string = (F: Face, s0: number, s1: number, h: number, o: { tall?: number; out?: number; colour?: string } = {}): RoofPart => {
  const { tall = 0.2, out = SKIN + 0.13, colour = STRING } = o;
  return { type: 'crystal', colour, corners: [s0, s1].flatMap((s) => [F.at3(s, 0, h - tall / 2), F.at3(s, out - 0.09, h - tall / 2), F.at3(s, out, h - tall * 0.1), F.at3(s, out, h + tall * 0.22), F.at3(s, SKIN, h + tall / 2), F.at3(s, 0, h + tall / 2)]) };
};
export function storeys(W: Wall, s0: number, s1: number, o: { top?: number; base?: boolean; red?: boolean; band?: boolean; first?: boolean; upper?: boolean; ends?: readonly [number, number]; bandStone?: Stone } = {}): RoofPart[] {
  const { top = GUT + 0.3, base = true, red = true, band = true, first = true, upper = true, ends = [0, 0], bandStone = LEDGE } = o, [a, b] = [s0 + 0.012, s1 - 0.012], [p, q] = [s0 - ends[0], s1 + ends[1]], F = W.F;
  return [
    ...(base ? [...masonry(W, a - ends[0] * 0.7, b + ends[1] * 0.7, -LIFT, TABLE - 0.16, ROCK, { out: SKIN + 0.09 }), ...free(W, p - ends[0] * 0.4, q + ends[1] * 0.4, TABLE - 0.1).map(([a, b]) => string(F, a, b, TABLE - 0.1, { tall: 0.3, out: SKIN + 0.18, colour: '#604e45' }))] : []),
    ...(red ? masonry(W, a, b, TABLE - 0.1, H1, ROCK) : []), ...(red || band ? [string(F, p, q, H1)] : []),
    ...(band ? [...masonry(W, a, b, H1, H2, bandStone), string(F, p, q, H2)] : []),
    ...(first ? [...masonry(W, a, b, H2, H3, LEDGE), string(F, p, q, H3)] : []),
    ...(upper ? masonry(W, a, b, H3, top, LEDGE) : []),
  ];
}
export function gutter(F: Face, s0: number, s1: number, ends: readonly [number, number] = [0, 0], lip = 0.62): RoofPart[] {
  const n = Math.max(1, Math.round((s1 - s0) / 0.42)), g = (s1 - s0) / n, prof: readonly Pt[] = [[-0.05, GUT + 0.2], [SKIN + lip - 0.22, GUT + 0.5], [SKIN + lip, GUT + 0.68], [SKIN + lip, EAVE], [-0.05, EAVE]];
  return [
    bar(F, s0, s1, GUT, GUT + 0.5, SKIN + 0.07, BRONZE), { type: 'crystal', colour: SLATE, corners: [s0 - ends[0], s1 + ends[1]].flatMap((s) => [F.at3(s, SKIN + lip - 0.06, EAVE - 0.05), F.at3(s, SKIN + lip - 0.06, EAVE + 0.02), F.at3(s, -0.6, EAVE + lip + SKIN + 0.55), F.at3(s, -0.6, EAVE - 0.05)]) }, { type: 'crystal', colour: BRONZE, corners: [s0 - ends[0], s1 + ends[1]].flatMap((s) => prof.map(([t, h]) => F.at3(s, t, h))) },
    ...nearOnly([bar(F, s0, s1, GUT - 0.02, GUT + 0.1, SKIN + 0.14, BRONZE_LIGHT, 0), ...range(n + 1).map((i) => s0 + i * g).map((s) => F.solid([[s - 0.05, GUT + 0.08], [s + 0.05, GUT + 0.08], [s + 0.13, GUT + 0.42], [s - 0.13, GUT + 0.42]], SKIN, SKIN + 0.15, BRONZE_LIGHT)), bar(F, s0 - ends[0], s1 + ends[1], EAVE - 0.1, EAVE + 0.04, SKIN + lip + 0.05, BRONZE_LIGHT, SKIN + lip - 0.1)]),
  ];
}
export const pipe = (F: Face, s: number, h0: number, h1: number, colour = '#3d3b39'): RoofPart[] => nearOnly([bar(F, s - 0.055, s + 0.055, h0, h1, SKIN + 0.16, colour, SKIN + 0.04), ...[0.25, 0.5, 0.75].map((f) => bar(F, s - 0.09, s + 0.09, h0 + (h1 - h0) * f, h0 + (h1 - h0) * f + 0.06, SKIN + 0.17, colour, SKIN))]);

const panes: StripWindow[] = [], grids: CrystalPoint[][] = [];
export const SASH = 0.055;
export const pane = (F: Face, s0: number, s1: number, h0: number, h1: number, o: { glass?: string; lights?: number[]; t?: number } = {}): void => { const t = o.t ?? SASH; panes.push({ left: F.at(s0, t), right: F.at(s1, t), y: h0 + LIFT, height: h1 - h0, ...(o.lights ? { lights: o.lights } : {}), ...(o.glass ? { glass: o.glass } : {}) }); };
export const joinery = (): RoofPart[] => [
  { type: 'stripWindows', windows: panes, bar: 0.085, deep: 0.06, out: 0.025, glass: GLASS, colour: FRAME },
  { type: 'scoreLines', faces: grids, dir: 'ribs', pitch: 0.175, width: 0.026, out: 0.012, colour: FRAME }, { type: 'scoreLines', faces: grids, dir: 'courses', pitch: 0.2, width: 0.026, out: 0.012, colour: FRAME },
];
export const small = (F: Face, s0: number, s1: number, h0: number, h1: number, t = SASH + 0.025): void => { grids.push([F.at3(s0, t, h0), F.at3(s1, t, h0), F.at3(s1, t, h1), F.at3(s0, t, h1)]); };
export function sash(F: Face, s0: number, s1: number, h0: number, h1: number, o: { grid?: boolean; meet?: number | false; t?: number } = {}): RoofPart[] {
  const m = o.meet === undefined ? (h0 + h1) / 2 + 0.05 : o.meet, t = o.t ?? SASH;
  if (m !== false && !o.grid && chance() < 0.22) { pane(F, s0, s1, h0, m + 0.042, { t }); pane(F, s0, s1, m - 0.042, h1, { glass: BLIND, t }); } else pane(F, s0, s1, h0, h1, { t });
  if (o.grid && m !== false) small(F, s0 + 0.08, s1 - 0.08, m + 0.03, h1 - 0.08, t + 0.025);
  return m === false ? [] : nearOnly([bar(F, s0 + 0.05, s1 - 0.05, m - 0.04, m + 0.04, t + 0.085, FRAME, t)]);
}
export function quoins(F: Face, s: number, k: 1 | -1, h0: number, h1: number, o: { short?: number; long?: number; out?: number; colour?: string } = {}): RoofPart[] {
  const { short = 0.24, long = 0.5, out = SKIN + 0.04, colour = SMOOTH } = o, n = Math.max(1, Math.round((h1 - h0) / 0.74)), g = (h1 - h0) / n;
  return [bar(F, Math.min(s, s + k * short), Math.max(s, s + k * short), h0, h1, out, colour), ...nearOnly(range(n).map((i) => bar(F, Math.min(s + k * short, s + k * long), Math.max(s + k * short, s + k * long), h0 + i * g + 0.01, h0 + (i + 0.5) * g, out, REDS[Math.floor(chance() * REDS.length)]!, 0)))];
}
export const post = (F: Face, s0: number, s1: number, h0: number, h1: number, shafts = false): RoofPart[] => {
  const m = (s0 + s1) / 2, w = s1 - s0, r = Math.min(0.09, w * 0.24);
  return shafts ? [bar(F, s0, s1, h0, h1, SKIN - 0.08, SMOOTH), ...nearOnly([...[-1, 1].map((k): RoofPart => F.solid([[m + k * r * 1.15 - r, h0 + 0.2], [m + k * r * 1.15 + r, h0 + 0.2], [m + k * r * 1.15 + r, h1 - 0.35], [m + k * r * 1.15 - r, h1 - 0.35]], 0, SKIN + 0.05, SMOOTH)), bar(F, s0 + 0.01, s1 - 0.01, h0, h0 + 0.2, SKIN + 0.08, STRING), F.solid([[m - r * 2, h1 - 0.38], [m + r * 2, h1 - 0.38], [s1 + 0.02, h1 - 0.06], [s1 + 0.02, h1], [s0 - 0.02, h1], [s0 - 0.02, h1 - 0.06]], 0, SKIN + 0.08, SMOOTH)])]
    : [bar(F, s0, s1, h0, h1, SKIN - 0.02, SMOOTH)];
};
export type Span = readonly [s0: number, s1: number];
const sorted = (list: readonly Span[]): [number, number][] => list.map(([a, b]): [number, number] => [Math.min(a, b), Math.max(a, b)]).sort((a, b) => a[0] - b[0]);
export function ground(W: Wall, spans: readonly Span[], o: { h0?: number; h1?: number; bar?: readonly [number, number] | false } = {}): RoofPart[] {
  const list = sorted(spans), { h0 = 3.08, h1 = 6.35 } = o, b = o.bar ?? [5.28, 5.58], F = W.F, L = list[0]![0], R = list.at(-1)![1], out: RoofPart[] = [], fine: RoofPart[] = [];
  W.holes.push({ s0: L, s1: R, h0, h1 });
  for (const [s0, s1] of list) { if (b) { out.push(...sash(F, s0, s1, h0, b[0], { meet: false })); pane(F, s0, s1, b[1], h1); } else out.push(...sash(F, s0, s1, h0, h1)); }
  if (b) out.push(bar(F, L, R, b[0], b[1], SKIN - 0.03, SMOOTH));
  list.slice(1).forEach(([s], i) => out.push(bar(F, list[i]![1], s, h0, h1, SKIN, RED)));
  out.push(bar(F, L - 0.12, R + 0.12, h0 - 0.2, h0, SKIN + 0.07, STRING));
  const n = list.length; fine.push(...list.map(([a, c], i) => bar(F, i === 0 ? a - 0.35 : (list[i - 1]![1] + a) / 2 + 0.01, i === n - 1 ? c + 0.35 : (c + list[i + 1]![0]) / 2 - 0.01, h1, h1 + 0.5, SKIN + 0.035, REDS[(i * 2 + 1) % REDS.length]!, 0)));
  return [...out, ...nearOnly(fine)];
}
export function first(W: Wall, spans: readonly Span[], o: { h0?: number; h1?: number; shafts?: boolean; quoin?: boolean; lintel?: number; grid?: boolean } = {}): RoofPart[] {
  const list = sorted(spans), { h0 = H2 + 0.14, h1 = 11.5, shafts = false, quoin = true, lintel = H3 - 0.1, grid = true } = o, F = W.F, L = list[0]![0], R = list.at(-1)![1], out: RoofPart[] = [], n = list.length;
  W.holes.push({ s0: L, s1: R, h0, h1 });
  for (const [s0, s1] of list) out.push(...sash(F, s0, s1, h0, h1, { grid, meet: h0 + (h1 - h0) * 0.5 }));
  list.slice(1).forEach(([s], i) => out.push(...post(F, list[i]![1], s, h0, h1, shafts)));
  if (quoin) out.push(...quoins(F, L, -1, h0, h1), ...quoins(F, R, 1, h0, h1));
  out.push(bar(F, L - 0.5, R + 0.5, h1, lintel, SKIN + 0.04, REDS[1]!, 0), ...nearOnly(list.map(([a, c], i) => bar(F, i === 0 ? a - 0.48 : (list[i - 1]![1] + a) / 2 + 0.02, i === n - 1 ? c + 0.48 : (c + list[i + 1]![0]) / 2 - 0.02, h1 + 0.03, lintel - 0.03, SKIN + 0.07, REDS[(i * 3) % REDS.length]!, SKIN))));
  return out;
}
export function cellar(W: Wall, spans: readonly Span[], h0 = 0.1, h1 = 1.35): RoofPart[] {
  const F = W.F, faces: CrystalPoint[][] = [], out: RoofPart[] = [];
  for (const [s0, s1] of sorted(spans)) {
    W.holes.push({ s0, s1, h0, h1 }); pane(F, s0, s1, h0, h1, { lights: [1, 1] }); faces.push([F.at3(s0, 0.2, h0), F.at3(s1, 0.2, h0), F.at3(s1, 0.2, h1), F.at3(s0, 0.2, h1)]);
    out.push(bar(F, s0 - 0.08, s1 + 0.08, h0 - 0.14, h0, SKIN + 0.13, STRING));
  }
  return [...out, { type: 'scoreLines', faces, dir: 'ribs', pitch: 0.12, width: 0.022, out: 0.01, colour: '#8f9290' }];
}
const within = (pts: readonly Pt[], lo: number, hi: number): Pt[] => {
  let ring: Pt[] = [...pts];
  for (const [k, at] of [[1, lo], [-1, -hi]] as const) ring = ring.flatMap((p, i): Pt[] => {
    const q = ring[(i + 1) % ring.length]!, a = p[0] * k - at, b = q[0] * k - at, cut: Pt = [p[0] + ((q[0] - p[0]) * a) / (a - b || 1), p[1] + ((q[1] - p[1]) * a) / (a - b || 1)];
    return [...(a >= 0 ? [p] : []), ...((a >= 0) !== (b >= 0) ? [cut] : [])];
  });
  return ring;
};
export const voussoirs = (F: Face, s: number, r: number, spring: number, deep: number, k: number, o: { out?: number; t0?: number; rise?: number; tones?: readonly string[]; gap?: number; clip?: readonly [number, number] } = {}): RoofPart[] => {
  const { out = SKIN + 0.04, t0 = -0.05, rise = r, tones = REDS, gap = 0.012, clip } = o, p = (g: number, q: number): Pt => [s - (r + g) * Math.cos(q), spring + (rise + g) * Math.sin(q)];
  return range(k).flatMap((i) => { const a = (Math.PI * i) / k + gap / r, b = (Math.PI * (i + 1)) / k - gap / r; const q = clip ? within([p(0, a), p(0, b), p(deep, b), p(deep, a)], ...clip) : [p(0, a), p(0, b), p(deep, b), p(deep, a)]; return q.length > 2 ? [F.solid(q, t0, out, tones[(i * 2 + (i % 3)) % tones.length]!)] : []; });
};
export const roll = (F: Face, s: number, r: number, spring: number, deep: number, out: number, colour: string, k = 10, t0 = 0): RoofPart[] => voussoirs(F, s, r, spring, deep, k, { out, t0, tones: [colour], gap: 0 });
export function slits(W: Wall, at: readonly number[], w: number, h0: number, h1: number): RoofPart[] {
  const F = W.F, L = Math.min(...at) - w / 2, R = Math.max(...at) + w / 2, list = [...at].sort((a, b) => a - b);
  W.holes.push({ s0: L, s1: R, h0, h1 });
  for (const s of list) pane(F, s - w / 2, s + w / 2, h0, h1);
  return [...list.slice(1).map((s, i) => bar(F, list[i]! + w / 2, s - w / 2, h0, h1, SKIN, SMOOTH)), ...nearOnly([...quoins(F, L, -1, h0, h1, { short: 0.16, long: 0.34 }), ...quoins(F, R, 1, h0, h1, { short: 0.16, long: 0.34 })]), bar(F, L - 0.25, R + 0.25, h1, h1 + 0.28, SKIN + 0.03, REDS[0]!, 0), string(F, L - 0.3, R + 0.3, h0 - 0.06, { tall: 0.14, out: SKIN + 0.08 })];
}
export function arched(F: Face, s: number, w: number, sill: number, spring: number, o: { cuts?: readonly number[]; k?: number; rise?: number; glass?: string } = {}): RoofPart[] {
  const { cuts = [], k = 10, rise = w / 2, glass = GLASS } = o, xs = [-w / 2, ...cuts, w / 2], t = SASH;
  return [{ ...F.solid(archOutline(s, sill, w, spring, rise, k), -0.05, t, FRAME), glass, bands: xs.slice(1).map((x, i) => { const a = xs[i]! + 0.07, b = x - 0.07, m = s + (a + b) / 2; return { from: F.at3(m, t, sill + 0.08), to: F.at3(m, t, spring + rise), width: b - a }; }) } as RoofPart, ...nearOnly(roll(F, s, w / 2 - 0.08, spring, 0.09, t + 0.09, FRAME, k, t))];
}
export function carved(F: Face, s0: number, s1: number, h0: number, h1: number, out = SKIN - 0.02, colour = CREAM): RoofPart[] {
  const w = s1 - s0, h = h1 - h0, n = Math.max(1, Math.round(w / (h * 0.95))), g = (w - 0.16) / n, r = Math.min(g, h - 0.16) * 0.42, fine: RoofPart[] = [], leaf = '#b3a892', deep = '#978c7b';
  fine.push(bar(F, s0 + 0.07, s1 - 0.07, h0 + 0.07, h1 - 0.07, out + 0.008, deep, out - 0.02));
  for (const i of range(n)) {
    const cx = s0 + 0.08 + (i + 0.5) * g, cy = (h0 + h1) / 2, P = (q: number, a: number): Pt => [cx + q * Math.cos(a) * (g / 2 / Math.max(r, 0.01) > 1.4 ? 1.2 : 1), cy + q * Math.sin(a)];
    fine.push(F.solid(range(6).map((j) => P(r * 0.26, (j * Math.PI) / 3)), out, out + 0.06, colour), ...range(6).map((j) => { const a = (j * Math.PI) / 3 + (i % 2) * 0.5; return F.solid([P(r * 0.36, a), P(r * 0.8, a + 0.38), P(r * 1.12, a + 0.1), P(r * 0.85, a - 0.3)], out, out + 0.05, j % 2 ? leaf : colour); }));
  }
  return [bar(F, s0, s1, h0, h1, out, colour), ...nearOnly(fine)];
}
export function ledge(F: Face, s0: number, s1: number, h: number, o: { gap?: number; deep?: number; tall?: number } = {}): RoofPart[] {
  const { gap = 0.27, deep = 0.32, tall = 0.3 } = o, n = Math.round((s1 - s0) / gap);
  return [string(F, s0 - 0.08, s1 + 0.08, h, { tall: 0.24, out: SKIN + deep }), bar(F, s0, s1, h - 0.12 - tall, h - 0.12, SKIN + 0.05, SMOOTH), ...nearOnly(range(n + 1).map((i) => s0 + (i * (s1 - s0)) / n).map((s) => F.solid([[s - 0.07, h - 0.1 - tall], [s + 0.07, h - 0.1 - tall], [s + 0.075, h - 0.1], [s - 0.075, h - 0.1]], SKIN, SKIN + deep - 0.08, REDS[Math.floor(chance() * REDS.length)]!)))];
}

export const round = (c: UV, r: number, h0: number, h1: number, S: Stone, n: number, o: { from?: number; to?: number; depth?: number } = {}): RoofPart => {
  const { from = 0, to = 360, depth = 0.3 } = o, step = (to - from) / n, P = range(n + 1).map((i) => polar(c, r, to - i * step));
  if ((2 * Math.PI * r * (to - from)) / 360 / n > 0.18) for (const i of range(n)) strew(plane(P[i]!, P[i + 1]!), 0.02, Math.hypot(P[i + 1]![0] - P[i]![0], P[i + 1]![1] - P[i]![1]) - 0.02, h0, h1, 0, S);
  return { type: 'wallCourse', path: P.map((p) => exact(...p)), y: h0 + LIFT, height: h1 - h0, depth: Math.min(depth, r * 0.6), surface: S.surface, mortar: S.mortar, colour: S.colour, closed: false };
};
export const collar = (c: UV, r: number, h: number, tall = 0.18, colour = STRING, n = 14): RoofPart[] => nearOnly([drum(c, r, h - tall / 2, r + 0.1, h - tall * 0.05, colour, n), drum(c, r + 0.1, h - tall * 0.05, r + 0.02, h + tall / 2, colour, n)]);
export const cap = (c: UV, r: number, h0: number, h1: number, n = 12): RoofPart[] => {
  const k = r / 0.95, neck = h1 - 0.62 * Math.max(k, 0.7);
  return [drum(c, r * 1.02, h0 - 0.14, r * 1.17, h0, STRING, n), drum(c, r * 1.17, h0, r * 0.2, neck, CONE, n), drum(c, r * 0.2, neck, r * 0.13, h1 - 0.1, CONE, 6),
    ...nearOnly([drum(c, r * 0.3, neck - 0.04, r * 0.3, neck + 0.06, CONE, 8), drum(c, r * 0.17, h1 - 0.3 * k, r * 0.27, h1 - 0.17 * k, CONE, 8), drum(c, r * 0.27, h1 - 0.17 * k, r * 0.17, h1, CONE, 8)])];
};
export function shaftOn(c: UV, r: number, o: { foot: number; cone: number; tip: number; rings: readonly number[]; red?: readonly (readonly [number, number])[] }): RoofPart[] {
  const { foot, cone, tip, rings, red = [] } = o, hung = 0.95, base = foot + hung, cuts = [base, ...red.flat(), cone], out: RoofPart[] = [];
  out.push(drum(c, r * 0.3, foot + 0.12, r * 0.72, foot + 0.55, SMOOTH, 10), drum(c, r * 0.72, foot + 0.55, r * 1.18, base - 0.05, SMOOTH, 12), ...collar(c, r * 1.12, base, 0.16));
  for (const i of range(cuts.length - 1)) if (cuts[i + 1]! - cuts[i]! > 0.02) out.push(round(c, r, cuts[i]!, cuts[i + 1]!, i % 2 ? ROCK : LEDGE, 12));
  for (const h of rings) out.push(...collar(c, r, h, 0.16, STRING, 12));
  out.push(...cap(c, r, cone, tip), ...nearOnly([drum(c, r * 0.2, foot, r * 0.34, foot + 0.12, STRING, 6), drum(c, r * 0.12, foot - 0.12, r * 0.22, foot, STRING, 6), ...range(8).map((i) => { const q = polar(c, r * 0.8, i * 45 + 20); return drum(q, r * 0.12, foot + 0.48, r * 0.24, foot + 0.78, REDS[i % 5]!, 5, i * 45); })]));
  return out;
}

const slates: CrystalPoint[][] = [];
const upward = (f: CrystalPoint[]): CrystalPoint[] => { const [o, u, v] = f as [CrystalPoint, CrystalPoint, CrystalPoint]; return (u[2] - o[2]) * (v[0] - o[0]) - (u[0] - o[0]) * (v[2] - o[2]) > 0 ? f : [...f].reverse(); };
export const slateLines = (): RoofPart[] => [{ type: 'scoreLines', faces: slates, dir: 'courses', pitch: 0.24, width: 0.03, out: 0.012, colour: SLATE_LINE }];
export const slated = (...f: CrystalPoint[]): void => { slates.push(upward(f)); };
export function wheel(F: Face, s: number, h: number, r = 0.42): RoofPart[] {
  const disc = (q: number, t0: number, t1: number, c: string): RoofPart => F.solid(range(12).map((i): Pt => [s + q * Math.cos((i * Math.PI) / 6), h + 0.5 + r + q * Math.sin((i * Math.PI) / 6)]), t0, t1, c);
  return [F.solid([[s - 0.4, h - 0.2], [s + 0.4, h - 0.2], [s + 0.16, h + 0.5], [s - 0.16, h + 0.5]], -0.3, SKIN + 0.08, SMOOTH), disc(r, -0.32, SKIN + 0.1, SMOOTH), ...nearOnly([...range(12).map((i) => { const P = (q: number, j: number): Pt => [s + q * Math.cos((j * Math.PI) / 6), h + 0.5 + r + q * Math.sin((j * Math.PI) / 6)]; return F.solid([P(r * 0.72, i), P(r * 0.72, i + 1), P(r, i + 1), P(r, i)], SKIN + 0.08, SKIN + 0.17, STRING); }), disc(r * 0.72, SKIN + 0.05, SKIN + 0.105, DARK), disc(r * 0.3, SKIN + 0.05, SKIN + 0.17, SMOOTH)])];
}
export interface GableSpec extends Slope { from: number; back?: number; finial?: 'wheel' | 'block' | 'none'; coping?: string; teeth?: boolean; kneel?: boolean; stone?: Stone }
export function gableFront(W: Wall, g: GableSpec): RoofPart[] {
  const { s, half, foot, apex, from, back = 0.4, finial = 'wheel', coping = STRING, teeth = true, kneel = true } = g, F = W.F, out: RoofPart[] = [], fine: RoofPart[] = [], k0 = half / (apex - foot);
  if (foot > from) out.push(...masonry(W, s - half + 0.012, s + half - 0.012, from, foot, LEDGE));
  out.push(...masonry(W, s - half, s + half, foot, apex - 0.12, LEDGE, { slope: { s, half: half + 0.03, foot, apex: apex + 0.03 } }));
  out.push(F.solid([[s - half + 0.03, foot], [s + half - 0.03, foot], [s, apex - 0.05]], -back, 0, PALE));
  for (const k of [-1, 1] as const) {
    out.push(F.solid([[s + k * (half + 0.2), foot - 0.1], [s + k * (half + 0.2), foot + 0.1], [s, apex + 0.3], [s, apex - 0.06]], -back - 0.05, SKIN + 0.14, coping));
    if (teeth) { const n = Math.floor((apex - foot - 0.9) / 0.42); fine.push(...range(n).map((i) => { const h = foot + 0.05 + i * 0.42, e = half - (h - foot) * k0, w = i % 2 ? 0.42 : 0.85, f = half - (h + 0.4 - foot) * k0; return F.solid([[s + k * e, h], [s + k * f, h + 0.4], [s + k * Math.max(0, e - w - 0.2), h + 0.4], [s + k * Math.max(0, e - w - 0.2), h]], 0, SKIN + 0.045, REDS[(i * 3) % 5]!); })); }
    if (kneel) fine.push(...range(3).map((i) => bar(F, Math.min(s + k * (half - 0.3), s + k * (half + 0.24 - i * 0.11)), Math.max(s + k * (half - 0.3), s + k * (half + 0.24 - i * 0.11)), foot - 0.34 - i * 0.24, foot - 0.1 - i * 0.24, SKIN + 0.12 - i * 0.03, i % 2 ? STRING : SMOOTH, -0.2)));
  }
  if (finial === 'wheel') out.push(...wheel(F, s, apex + 0.12));
  if (finial === 'block') out.push(bar(F, s - 0.3, s + 0.3, apex - 0.1, apex + 0.42, SKIN + 0.18, STRING, -back - 0.05));
  return [...out, ...nearOnly(fine)];
}
export function gableRoof(F: Face, { s, half, foot, apex }: Slope, o: { reach?: number; from?: number; cheek?: string } = {}): RoofPart[] {
  const { reach = 9, from = 0.05, cheek = '#684c3f' } = o, into = (h: number): number => -Math.min(Math.max(h - EAVE, 0) + 0.12, reach), P = (d: number, t: number, h: number): CrystalPoint => F.at3(s + d, t, h), out: RoofPart[] = [];
  const A = apex - 0.06, tf = into(foot), ta = into(A), front = -from;
  out.push({ type: 'crystal', colour: SLATE, corners: [P(-half, front, foot), P(half, front, foot), P(0, front, A), P(0, ta, A), P(-half, Math.min(tf, front - 0.05), foot), P(half, Math.min(tf, front - 0.05), foot)] });
  for (const k of [-1, 1]) slated(P(k * half, front, foot), P(0, front, A), P(0, ta, A), P(k * half, Math.min(tf, front - 0.05), foot));
  if (foot > EAVE + 0.3) out.push({ type: 'crystal', colour: cheek, corners: [-1, 1].flatMap((k) => [P(k * (half - 0.06), 0, foot + 0.02), P(k * (half - 0.06), 0, GUT), P(k * (half - 0.06), tf, foot + 0.02), P(k * (half - 0.06), front - 0.1, GUT)]) });
  out.push(...nearOnly([strap(P(0, front, A + 0.07), P(0, ta, A + 0.07), 0.3, 0.12, LEAD)]));
  return out;
}
