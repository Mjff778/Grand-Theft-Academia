import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { StripWindow } from '../../appearance/parts/strip-windows.ts';
import type { LocalXZ, RoofPart } from '../../appearance/profile.ts';
import type { WallSurface } from '../../wall-surface.ts';
import { ab, corner, side, tall, type AB, type Side } from './flavelle-house-plan.ts';
import { nearOnly } from './near-only.ts';
import { bar, box, disc, finely, forward, outer, piecesOn, range, type P3, type Pt } from './newman-centre-pieces.ts';
import { archOutline, ringStones, type Face } from './stonework.ts';

export const { at3, hull, prism, slab, slates, fence } = piecesOn({ ab, side: side as never });
export { bar, box, disc, finely, forward, outer, range, type P3, type Pt };

export const BRICK = '#5f3a33', MORTAR = '#6f5d55', SHADE = '#48302b';
export const STONE = '#aa9b88', WORN = '#82786c', CAPITAL = '#6b675f', BASE = '#6f655a';
export const WHITE = '#e2dbd4', CREAM = '#d0c0d4', SOFFIT = '#dccbdc', SASH = '#e6e3da', BARS = '#dcd9cf', GLASS = '#2a3038';
export const SLATE = '#484c4c', SLATE_LINE = '#393d3d', RIDGE_LINE = '#404444', GRAVEL = '#7b7a72', LEAD = '#767a7a';
export const COPPER = '#86a99b', COPPER_LINE = '#6e9284', DULL = '#66716c', PIPE = '#5b4035', IRON = '#202225', DARK = '#2b2e32', DOOR = '#5a3523', GREEN = '#52665d', CONCRETE = '#b9b3a5';

const T = (16.46 * Math.PI) / 180;
const rot = (p: AB): LocalXZ => [p[0] * Math.cos(T) + p[1] * Math.sin(T), p[1] * Math.cos(T) - p[0] * Math.sin(T)];
export function course(path: readonly AB[], y0: number, y1: number, out: number, colour: string, surface?: WallSurface, o: { depth?: number; closed?: boolean } = {}): RoofPart {
  const off = outer(path, out);
  return { type: 'wallCourse', path: path.map((p, i): LocalXZ => { const c = corner(p), d = rot([off[i]![0] - p[0], off[i]![1] - p[1]]); return [c[0] + d[0], c[1] + d[1]]; }), y: y0, height: y1 - y0, depth: o.depth ?? out + 0.12, colour, ...(surface ? { surface, mortar: MORTAR } : {}), closed: o.closed ?? true };
}
export const brick = (F: Face, path: readonly Pt[], y0: number, y1: number, depth: number, closed = true, colour = BRICK): RoofPart =>
  ({ type: 'wallCourse', path: path.map(([s, t]) => F.at(s, t)), y: y0, height: y1 - y0, depth, surface: 'brick', mortar: MORTAR, colour, closed });
export const gableBrick = (F: Face, c: number, half: number, y0: number, y1: number, depth = 0.35, step = 0.22): RoofPart[] => {
  const n = Math.ceil((y1 - y0) / step), h = (y1 - y0) / n;
  return range(n).flatMap((i) => { const d = half * (1 - (i + 0.5) / n); return d < 0.05 ? [] : [brick(F, [[c - d, 0], [c + d, 0]], y0 + i * h, y0 + (i + 1) * h + 0.003, depth, false)]; });
};
export const nearHull = (colour: string, p: P3, q: P3): RoofPart => nearOnly([hull(colour, ...[p, q].flatMap(([a, b, y]) => [[a - 0.09, b - 0.09, y - 0.03], [a + 0.09, b + 0.09, y - 0.03], [a - 0.09, b + 0.09, y - 0.03], [a + 0.09, b - 0.09, y - 0.03], [a, b, y + 0.07]] as const))])[0]!;
const stack = (o: readonly AB[], g: number, y0: number, y1: number, colour = BRICK, surface: WallSurface | undefined = 'brick'): RoofPart => {
  const p = outer([...o, o[0]!, o[1]!], g).slice(1, 5), ring = [...p, p[0]!];
  const w = Math.min(Math.hypot(p[1]![0] - p[0]![0], p[1]![1] - p[0]![1]), Math.hypot(p[2]![0] - p[1]![0], p[2]![1] - p[1]![1]));
  return { type: 'wallCourse', path: ring.map(([a, b]) => ab(a, b)), y: y0, height: y1 - y0, depth: w / 2 - 0.02, colour, ...(surface ? { surface, mortar: MORTAR } : {}) };
};
export function chimney(c: AB, dir: AB, l: number, w: number, y0: number, y1: number): RoofPart[] {
  const k = Math.hypot(...dir), u: AB = [dir[0] / k, dir[1] / k], v: AB = [-u[1], u[0]];
  const ring = (g: number): AB[] => ([[-1, -1], [-1, 1], [1, 1], [1, -1]] as const).map(([i, j]): AB => [c[0] + i * (l / 2 + g) * u[0] + j * (w / 2 + g) * v[0], c[1] + i * (l / 2 + g) * u[1] + j * (w / 2 + g) * v[1]]);
  const flat = (g: number, lo: number, hi: number, colour: string): RoofPart => prism(ring(g), lo, hi, colour);
  const at = (i: number, j: number, p: number, q: number): AB => [c[0] + i * p * u[0] + j * q * v[0], c[1] + i * p * u[1] + j * q * v[1]];
  const quoins = [-1, 1].flatMap((i) => [-1, 1].flatMap((j) => range(Math.floor((y1 - 1 - y0 - 1.2) / 0.62)).map((n) => {
    const y = y1 - 1.35 - n * 0.62, [p, q] = n % 2 ? [0.46, 0.3] : [0.3, 0.46], L = l / 2 + 0.035, W = w / 2 + 0.035;
    return prism([at(i, j, L - p, W - q), at(i, j, L, W - q), at(i, j, L, W), at(i, j, L - p, W)], y, y + 0.36, '#583730');
  })));
  return [stack(ring(0), 0, y0, y1 - 0.72), ...nearOnly(quoins), flat(0.06, y1 - 0.86, y1 - 0.7, WORN), stack(ring(0.02), 0, y1 - 0.7, y1 - 0.42), flat(0.12, y1 - 0.42, y1 - 0.3, WORN), flat(0.24, y1 - 0.3, y1 - 0.14, WORN), flat(0.19, y1 - 0.14, y1, '#4d413a')];
}

type Quad = CrystalPoint[];
const FRAME = 0.085;
export const flat = (F: Face, pts: readonly Pt[]): Quad => pts.map(([s, y]) => F.at3(s, 0, y));
export interface Look {
  cols?: number; rows?: number;
  rail?: number;
  transom?: number;
  mid?: boolean;
  kick?: number;
  head?: 'fan' | 'flat' | 'none'; sill?: 'lugs' | 'plain' | 'none'; tint?: string; cap?: number;
}
function joinery() {
  const windows: StripWindow[] = [], stones: RoofPart[] = [], posts: Quad[] = [], muntins: Quad[] = [], levels = new Map<string, Quad[]>(), kicks: RoofPart[] = [];
  const level = (kind: 'rail' | 'muntin' | 'transom', y: number, q: Quad): void => { const k = `${kind} ${y.toFixed(2)}`; levels.set(k, [...(levels.get(k) ?? []), q]); };
  return {
    add(F: Face, s: number, y0: number, y1: number, w: number, o: Look = {}): void {
      const l = s - w / 2, r = s + w / 2, whole = flat(F, box(l + 0.03, r - 0.03, y0, y1)), head = o.transom ? y1 - o.transom : y1 - FRAME, foot = y0 + (o.kick ?? 0) + (o.kick ? 0 : FRAME);
      windows.push({ left: F.at(l, 0), right: F.at(r, 0), y: y0, height: y1 - y0, ...(o.tint ? { glass: o.tint } : {}) });
      const cols = o.cols ?? 3, rows = o.rows ?? 2, g = 0.02;
      for (const k of range(cols - 1)) { const m = l + FRAME + ((k + 1) * (w - 2 * FRAME)) / cols; if (!(o.mid && Math.abs(m - s) < 0.02)) muntins.push(flat(F, box(m - g, m + g, foot, y1 - FRAME + 0.02))); }
      if (o.mid) posts.push(flat(F, box(s - 0.06, s + 0.06, y0, y1)));
      if (o.transom) { level('transom', head, whole); if (o.transom > 0.7) level('muntin', (head + y1) / 2, whole); }
      const spans: [number, number][] = o.rail ? [[foot, y0 + (y1 - y0) * o.rail], [y0 + (y1 - y0) * o.rail, head]] : [[foot, head]];
      for (const [p, q] of spans) for (const k of range(rows - 1)) level('muntin', p + ((k + 1) * (q - p)) / rows, whole);
      if (o.rail) level('rail', y0 + (y1 - y0) * o.rail, whole);
      if (o.kick) kicks.push(bar(F, l + 0.03, r - 0.03, y0 + 0.02, y0 + o.kick, 0.09, SASH));
      if ((o.head ?? 'fan') === 'fan') { const h = o.cap ?? 0.42, e = Math.min(0.32, w * 0.24), n = 0.12 + w * 0.03; stones.push(F.solid([[l - 0.04, y1], [r + 0.04, y1], [r + e, y1 + h], [l - e, y1 + h]], -0.05, 0.035, STONE), F.solid([[s - n, y1 - 0.02], [s + n, y1 - 0.02], [s + n * 1.5, y1 + h + 0.07], [s - n * 1.5, y1 + h + 0.07]], -0.05, 0.075, STONE), ...[-1, 1].map((k) => { const p = s + k * (w * 0.27 + n * 0.6), q = p + k * h * 0.28; return F.solid([[Math.min(p, p + 0.025), y1], [Math.max(p, p + 0.025), y1], [Math.max(q, q + 0.025), y1 + h], [Math.min(q, q + 0.025), y1 + h]], 0, 0.04, WORN); })); }
      if (o.head === 'flat') stones.push(bar(F, l - 0.12, r + 0.12, y1, y1 + 0.24, 0.05, STONE));
      if ((o.sill ?? 'lugs') !== 'none') stones.push(bar(F, l - 0.1, r + 0.1, y0 - 0.13, y0, 0.15, WORN));
      if ((o.sill ?? 'lugs') === 'lugs') stones.push(...[l + 0.02, r - 0.16].map((q) => bar(F, q, q + 0.14, y0 - 0.27, y0 - 0.13, 0.09, STONE)));
    },
    stone: (...p: RoofPart[]): void => { stones.push(...p); },
    parts(): RoofPart[] {
      const one = 60, line = (faces: Quad[], dir: 'ribs' | 'courses', width: number, out: number, colour: string, start = 0): RoofPart => ({ type: 'scoreLines', faces, dir, pitch: one, width, out, colour, ...(dir === 'courses' ? { start } : {}) });
      const look = { transom: [0.13, 0.106, SASH], rail: [0.075, 0.104, SASH], muntin: [0.035, 0.074, BARS] } as const;
      return [
        { type: 'stripWindows', windows, bar: FRAME, deep: 0.1, out: 0.055, glass: GLASS, colour: SASH },
        ...(posts.length ? [line(posts, 'ribs', 0.119, 0.106, SASH)] : []), line(muntins, 'ribs', 0.035, 0.074, BARS),
        ...[...levels].map(([k, faces]) => { const [kind, y] = k.split(' ') as [keyof typeof look, string], [w, out, colour] = look[kind]; return line(faces, 'courses', w, out, colour, +y); }),
        ...nearOnly([...stones, ...kicks]),
      ];
    },
  };
}
export const SASHES = joinery();
export function halfRound(F: Face, s: number, y: number, r: number, rise: number, o: { ring?: string; deep?: number; key?: boolean; bars?: 'grid' | 'fan'; out?: number; tall?: number; t?: number } = {}): RoofPart[] {
  const out = o.out ?? 0.08, foot = y - (o.tall ?? 0), k = 10, ext = archOutline(s, foot, 2 * r, y, rise, k), deep = o.deep ?? 0.24, t = o.t ?? 0;
  const arc = (q: number, f: number): Pt => [s - r * f * Math.cos(q), y + rise * f * Math.sin(q)];
  const spoke = (q: number, f0: number, f1: number): RoofPart => { const [a, b] = [arc(q, f0), arc(q, f1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n: Pt = [(-(b[1] - a[1]) / l) * 0.018, ((b[0] - a[0]) / l) * 0.018]; return F.solid([[a[0] - n[0], a[1] - n[1]], [b[0] - n[0], b[1] - n[1]], [b[0] + n[0], b[1] + n[1]], [a[0] + n[0], a[1] + n[1]]], out, out + 0.08, BARS); };
  return [
    { ...F.solid(ext, -0.05, out, SASH), glass: GLASS, bands: [{ from: F.at3(s, out, foot + 0.07), to: F.at3(s, out, y + rise), width: 2 * r - 0.15 }] },
    ...nearOnly([
      ...ringStones(F, s, 2 * r - 0.16, y, SASH, { deep: 0.1, rise: rise - 0.08, k, out: out + 0.1, t0: out - 0.03 }), bar(F, s - r, s + r, y - 0.05, y + 0.05, out + 0.1, SASH, out - 0.03),
      ...(o.bars === 'fan' ? [...range(5).map((i) => spoke(((i + 1) * Math.PI) / 6, 0.34, 0.95)), ...range(6).map((i) => { const [p, q] = [arc((i * Math.PI) / 6, 0.34), arc(((i + 1) * Math.PI) / 6, 0.34)]; const [a, b] = [arc((i * Math.PI) / 6, 0.4), arc(((i + 1) * Math.PI) / 6, 0.4)]; return F.solid([p, q, b, a], out, out + 0.08, BARS); })]
        : o.bars === 'grid' ? [...range(6).map((i) => { const x = s + ((i - 2.5) * 2 * r) / 6; return bar(F, x - 0.014, x + 0.014, y, y + rise * Math.sqrt(Math.max(0, 1 - ((x - s) / r) ** 2)) - 0.03, out + 0.08, BARS, out); }), bar(F, s - r * 0.86, s + r * 0.86, y + rise * 0.46, y + rise * 0.46 + 0.028, out + 0.08, BARS, out)] : []),
      ...ringStones(F, s, 2 * r, y, o.ring ?? STONE, { deep, rise, k, out: 0.035 + t }),
      ...(o.key === false ? [] : [F.solid([[s - 0.1, y + rise - 0.02], [s + 0.1, y + rise - 0.02], [s + 0.17, y + rise + deep + 0.12], [s - 0.17, y + rise + deep + 0.12]], -0.05, 0.12 + t, STONE)]),
    ]),
  ];
}

export const ORDER = { cap: 1.04, under: 7.46, cornice: 9.15, apex: 13.06, over: 0.5 } as const;
type Place = (d: number, e: number, y: number) => P3;
const ringAt = (P: Place, r: number, y: number, n: number, turn = 0): P3[] => range(n).map((i) => { const q = turn + (2 * Math.PI * i) / n; return P(r * Math.cos(q), r * Math.sin(q), y); });
function capital(P: Place, r: number, y0: number, y1: number, half = false): RoofPart[] {
  const h = y1 - y0, keep = (q: number): boolean => !half || Math.sin(q) > -0.2, out: RoofPart[] = [];
  const leaf = (q: number, w: number, foot: number, top: number, r0: number, r1: number, colour: string): RoofPart[] => {
    const p = (d: number, e: number, y: number): P3 => P(e * Math.cos(q) - d * Math.sin(q), e * Math.sin(q) + d * Math.cos(q), y0 + h * y);
    return [hull(colour, p(-w, r0 - 0.05, foot), p(w, r0 - 0.05, foot), p(-w * 0.95, r0 + 0.05, foot + (top - foot) * 0.6), p(w * 0.95, r0 + 0.05, foot + (top - foot) * 0.6), p(-w * 0.6, r1 - 0.05, top), p(w * 0.6, r1 - 0.05, top), p(0, r0 + 0.045, foot)),
      hull(colour, p(-w * 0.6, r1 - 0.07, top - 0.02), p(w * 0.6, r1 - 0.07, top - 0.02), p(-w * 0.42, r1 + 0.045, top - 0.045), p(w * 0.42, r1 + 0.045, top - 0.045), p(-w * 0.35, r1 + 0.02, top - 0.12), p(w * 0.35, r1 + 0.02, top - 0.12))];
  };
  const LIGHT = '#837d73', DEEP = '#59544c';
  for (const i of range(8)) { const q = ((i + 0.5) * Math.PI) / 4; if (keep(q)) out.push(...leaf(q, r * 0.36, 0, 0.36, r, r * 1.2, LIGHT)); }
  for (const i of range(8)) { const q = (i * Math.PI) / 4; if (keep(q)) out.push(...leaf(q, r * 0.34, 0.1, 0.62, r, r * 1.3, CAPITAL)); }
  for (const i of range(4)) {
    const q = ((i + 0.5) * Math.PI) / 2; if (!keep(q)) continue;
    const p = (d: number, e: number, y: number): P3 => P(e * Math.cos(q) - d * Math.sin(q), e * Math.sin(q) + d * Math.cos(q), y0 + h * y);
    out.push(hull(CAPITAL, p(-0.05, r * 1.02, 0.52), p(0.05, r * 1.02, 0.52), p(-0.06, r * 1.36, 0.8), p(0.06, r * 1.36, 0.8), p(-0.06, r * 1.52, 0.86), p(0.06, r * 1.52, 0.86), p(-0.05, r * 1.2, 0.86), p(0.05, r * 1.2, 0.86)));
    out.push(hull(LIGHT, ...[-0.075, 0.075].flatMap((d) => range(6).map((k) => p(d, r * 1.52 + 0.1 * Math.cos((k * Math.PI) / 3), 0.76 + 0.095 * Math.sin((k * Math.PI) / 3))))));
  }
  for (const i of range(4)) {
    const q = (i * Math.PI) / 2; if (!keep(q)) continue;
    const p = (d: number, e: number, y: number): P3 => P(e * Math.cos(q) - d * Math.sin(q), e * Math.sin(q) + d * Math.cos(q), y0 + h * y);
    for (const k of [-1, 1]) out.push(hull(LIGHT, ...[r * 1.0, r * 1.17].flatMap((e) => range(6).map((n) => p(k * r * 0.24 + 0.085 * Math.cos((n * Math.PI) / 3), e, 0.77 + 0.08 * Math.sin((n * Math.PI) / 3))))));
    out.push(hull(LIGHT, ...[r * 1.05, r * 1.33].flatMap((e) => [[-0.09, 0.88], [0.09, 0.88], [0.06, 1.01], [-0.06, 1.01]].map(([d, y]) => p(d!, e, y!)))));
  }
  const a = r * 1.62, w = 0.09;
  const abacus = [0, 1, 2, 3].flatMap((i): RoofPart[] => { const q = (i * Math.PI) / 2, p = (d: number, e: number, y: number): P3 => P(d * Math.cos(q) - e * Math.sin(q), d * Math.sin(q) + e * Math.cos(q), y0 + h * y); return half && i === 2 ? [] : [hull(CAPITAL, ...[0.88, 1].flatMap((y) => [p(0, 0, y), p(-a * 0.78 - w, a * 0.78, y), p(a * 0.78 + w, a * 0.78, y), p(0.18, a * 0.7, y), p(-0.18, a * 0.7, y)]))]; });
  return [hull(DEEP, ...ringAt(P, r * 0.96, y0, 12), ...ringAt(P, r * 1.0, y0 + h * 0.55, 12), ...ringAt(P, r * 1.22, y0 + h * 0.9, 12)), ...abacus, ...nearOnly([...out, hull(LIGHT, ...ringAt(P, r * 1.08, y0 - 0.06, 12), ...ringAt(P, r * 1.08, y0 + 0.005, 12))])];
}
export function column(P: Place, foot: number, top: number = ORDER.under): RoofPart[] {
  const r = 0.44, r1 = 0.375, cap = top - ORDER.cap, h = cap - foot;
  return [
    prism0(P, 0.6, foot - 0.02, foot + 0.15, BASE), hull(BASE, ...ringAt(P, 0.55, foot + 0.15, 16), ...ringAt(P, 0.585, foot + 0.21, 16), ...ringAt(P, 0.55, foot + 0.28, 16)), hull(BASE, ...ringAt(P, 0.48, foot + 0.28, 16), ...ringAt(P, 0.5, foot + 0.37, 16), ...ringAt(P, 0.455, foot + 0.44, 16)),
    ...([[foot + 0.42, r, foot + h * 0.36, r * 0.99], [foot + h * 0.36, r * 0.99, foot + h * 0.72, (r + r1) / 2 + 0.014], [foot + h * 0.72, (r + r1) / 2 + 0.014, cap, r1]] as const).map(([y0, q0, y1, q1]) => hull(WHITE, ...ringAt(P, q0, y0, 32), ...ringAt(P, q1, y1, 32))),
    ...capital(P, r1, cap, top),
  ];
}
const prism0 = (P: Place, a: number, y0: number, y1: number, colour: string): RoofPart => hull(colour, ...[y0, y1].flatMap((y) => [P(-a, -a, y), P(a, -a, y), P(a, a, y), P(-a, a, y)]));
export function pilaster(F: Face, s: number, foot: number, deep = 0.55, top: number = ORDER.under): RoofPart[] {
  const cap = top - ORDER.cap, w = 0.42, P: Place = (d, e, y) => { const p = F.at3(s + d, deep - w + e, y), q = ab4(p); return q; };
  return [
    bar(F, s - w - 0.14, s + w + 0.14, foot, foot + 0.17, deep + 0.14, BASE), bar(F, s - w - 0.07, s + w + 0.07, foot + 0.17, foot + 0.42, deep + 0.07, BASE),
    hull(WHITE, ...([[foot + 0.42, w, 0], [cap, w - 0.05, -0.04]] as const).flatMap(([y, d, e]) => [P(-d, -deep, y), P(d, -deep, y), P(d, w + e, y), P(-d, w + e, y)])),
    ...capital(P, 0.375, cap, top, true),
  ];
}
const ab4 = ([x, y, z]: CrystalPoint): P3 => [x * Math.cos(T) - z * Math.sin(T), x * Math.sin(T) + z * Math.cos(T), y];

const teeth = (path: readonly AB[], out: number, y: number, gap: number, w: number, h: number, deep: number, colour: string): RoofPart[] => {
  const p = outer(path, out);
  return p.slice(1).flatMap((q, i): RoofPart[] => { const o = p[i]!, l = Math.hypot(q[0] - o[0], q[1] - o[1]); return l < gap ? [] : [{ type: 'reliefPanels', from: ab(...o), to: ab(...q), y, width: gap, panels: [[[(gap - w) / 2, 0, w, h, deep]]], colour }]; });
};
export function entablature(path: readonly AB[], y0: number = ORDER.under, y1: number = ORDER.cornice, over: number = ORDER.over, closed?: { low: boolean }): RoofPart[] {
  const c = (lo: number, hi: number, out: number, colour = WHITE, deep = 0.3): RoofPart => ({ type: 'wallCourse', path: outer(path, out).map(([a, b]) => ab(a, b)), y: lo, height: hi - lo, depth: out + deep, colour, closed: true });
  const low = closed?.low ?? true, d = y1 - 0.78;
  return [
    ...(low ? [c(y0, y0 + 0.24, 0, WHITE, 0.8), c(y0 + 0.24, y0 + 0.5, 0.035, WHITE, 0.8), c(y0 + 0.5, y0 + 0.58, 0.09), c(y0 + 0.58, d, 0.01)] : [c(y0, d, 0.02)]),
    c(d, d + 0.06, 0.08), c(d + 0.06, d + 0.24, 0.07), ...teeth(path, 0.07, d + 0.075, 0.155, 0.09, 0.15, 0.09, WHITE), c(d + 0.24, d + 0.31, 0.19),
    c(d + 0.47, d + 0.505, over - 0.09, SOFFIT), ...(low ? [c(y0 - 0.02, y0 + 0.01, -0.02, SOFFIT, 0.78)] : []),
    ...(low ? [{ type: 'wallCourse', path: [...outer(path, -0.79)].reverse().map(([a, b]) => ab(a, b)), y: y0 + 0.02, height: 0.92, depth: 0.2, colour: WHITE, closed: true } as RoofPart] : []),
    c(d + 0.31, d + 0.5, 0.17), ...teeth(path, 0.17, d + 0.33, 0.56, 0.17, 0.16, over - 0.28, WHITE), c(d + 0.5, d + 0.63, over - 0.06), c(d + 0.63, y1, over),
  ];
}
export function raking(F: Face, c: number, half: number, y0: number, apex: number, o: { over?: number; big?: boolean; back?: number; dark?: string } = {}): RoofPart[] {
  const over = o.over ?? ORDER.over, big = o.big ?? true, back = o.back ?? 0.3, m = (apex - y0) / half, k0 = Math.hypot(1, m);
  const band = (k: number, u0: number, u1: number, out: number, colour: string, d0 = half, d1 = 0, from = -back): RoofPart => F.solid([[c + k * d0, y0 + m * (half - d0) - u0 * k0], [c + k * d1, y0 + m * (half - d1) - u0 * k0], [c + k * d1, y0 + m * (half - d1) - u1 * k0], [c + k * d0, y0 + m * (half - d0) - u1 * k0]], from, out, colour);
  const small: RoofPart[] = [], n = Math.floor((half - 0.75) / 0.155), q = Math.floor((half - 0.7) / 0.56);
  if (big) for (const k of [-1, 1]) {
    for (const i of range(n)) { const d = 0.1 + i * 0.155; small.push(band(k, 0.58, 0.72, 0.16, WHITE, d + 0.09, d, 0.05)); }
    for (const i of range(q)) { const d = 0.2 + i * 0.56; small.push(band(k, 0.3, 0.45, over - 0.13, WHITE, d + 0.17, d, 0.1)); }
  }
  return [
    ...[-1, 1].flatMap((k) => [
      band(k, -0.06, 0.0, over + 0.03, o.dark ?? SLATE, half + 0.05), band(k, 0, 0.16, over, WHITE), band(k, 0.16, 0.3, over - 0.07, WHITE, half - 0.05),
      ...(big ? [band(k, 0.3, 0.5, 0.17, WHITE, half - 0.4), band(k, 0.5, 0.58, 0.19, WHITE, half - 0.4), band(k, 0.58, 0.8, 0.07, WHITE, half - 0.4)] : [band(k, 0.3, 0.52, 0.1, WHITE, half - 0.35)]),
    ]),
    ...nearOnly(small),
  ];
}
export const quoins = (F: Face, s: number, k: 1 | -1, y0: number, y1: number, o: { long?: number; short?: number; pitch?: number; colour?: string } = {}): RoofPart[] => {
  const p = o.pitch ?? 0.62;
  return nearOnly(range(Math.floor((y1 - y0) / p)).map((i) => { const w = i % 2 ? (o.short ?? 0.42) : (o.long ?? 0.72), y = y0 + i * p; return bar(F, Math.min(s, s + k * w), Math.max(s, s + k * w), y, y + 0.33, 0.03, o.colour ?? '#94897a'); }));
};
export const pipe = (F: Face, s: number, y0: number, y1: number): RoofPart[] => [bar(F, s - 0.055, s + 0.055, y0, y1, 0.13, PIPE, 0.02), ...nearOnly([F.solid([[s - 0.09, y1 - 0.3], [s + 0.09, y1 - 0.3], [s + 0.16, y1], [s - 0.16, y1]], 0, 0.2, PIPE), ...range(Math.floor((y1 - y0) / 1.8)).map((i) => bar(F, s - 0.085, s + 0.085, y0 + 0.5 + i * 1.8, y0 + 0.58 + i * 1.8, 0.145, PIPE))])];
export const raise = (parts: readonly RoofPart[]): RoofPart[] => {
  const up = ([x, y, z]: CrystalPoint): CrystalPoint => [x, tall(y), z], span = (y: number, h: number): { y: number; height: number } => ({ y: tall(y), height: tall(y + h) - tall(y) });
  return parts.map((p): RoofPart => {
    switch (p.type) {
      case 'wallCourse': case 'block': return { ...p, ...span(p.y ?? 0, p.height) };
      case 'crystal': return { ...p, corners: p.corners.map(up), ...(p.bands ? { bands: p.bands.map((b) => ({ ...b, from: up(b.from), to: up(b.to) })) } : {}) };
      case 'fineRelief': return { ...p, solids: p.solids.map((s) => ({ ...s, corners: s.corners.map(up) })) };
      case 'stripWindows': return { ...p, windows: p.windows.map((w) => ({ ...w, ...span(w.y, w.height) })) };
      case 'scoreLines': return { ...p, faces: p.faces.map((f) => f.map(up)), ...(p.start === undefined ? {} : { start: tall(p.start) }) };
      case 'reliefPanels': return { ...p, y: tall(p.y) };
      default: throw new Error(`Flavelle House: no way to raise a ${p.type}`);
    }
  });
};
export type { AB, Side };
