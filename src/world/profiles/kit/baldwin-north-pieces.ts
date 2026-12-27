import type { StripWindow } from '../../appearance/parts/strip-windows.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import type { WallSurface } from '../../wall-surface.ts';
import { lot, type AB, type House, type Side } from './baldwin-north-plan.ts';
import { GAP, GLYPHS, SPACE, textWidth } from './lettering.ts';
import { nearOnly } from './near-only.ts';
import { bar, disc, forward, outer, piecesOn, range, type P3, type Pt } from './newman-centre-pieces.ts';
import { ringStones, roundWindow, type Face } from './stonework.ts';

export { bar, disc, forward, nearOnly, range, ringStones, roundWindow, type Face, type P3, type Pt, type Side };
export const GLASS = '#2b3138', WHITE = '#d0cfc9', DARK = '#26292c', IRON = '#26282a', CONCRETE = '#a19d93', WORN = '#b3aea3', BOARDS = '#9a8f7e', LEAD = '#6f7473';
export const LINING = '#b1bcd6';

export interface Look { brick: string; mortar: string; frame: string; sill: string | false; surface?: WallSurface; shade?: string }
export interface SashOptions {
  rail?: number; lights?: number; sill?: string | false; lintel?: string | false; frame?: string; tint?: string;
}

export function houseKit(house: House, look: Look) {
  const grid = lot(house), P = piecesOn(grid), { ab, corner, side } = grid, { hull, slab, slates } = P, surface = look.surface ?? 'brick', shade = look.shade ?? DARK;
  const windows = new Map<string, StripWindow[]>(), extra: RoofPart[] = [], span = (S: Side, p: number, q: number): [number, number] => { const s = S.s(p), t = S.s(q); return s < t ? [s, t] : [t, s]; };

  function course(path: readonly AB[], y0: number, y1: number, out: number, colour: string, kind?: WallSurface, mortar?: string, o: { depth?: number; closed?: boolean } = {}): RoofPart {
    const off = outer(path, out), o0 = ab(0, 0);
    return {
      type: 'wallCourse', y: y0, height: y1 - y0, depth: o.depth ?? out + 0.12, colour, ...(kind ? { surface: kind } : {}), ...(mortar ? { mortar } : {}), closed: o.closed ?? true,
      path: path.map((p, i) => { const c = corner(...p), d = ab(off[i]![0] - p[0], off[i]![1] - p[1]); return [c[0] + d[0] - o0[0], c[1] + d[1] - o0[1]]; }),
    };
  }
  const on = (S: Side, p: number, q: number, y0: number, y1: number, out: number, colour: string, from = -0.05): RoofPart => bar(S.F, ...span(S, p, q), y0, y1, out, colour, from);
  function sash(S: Side, p: number, q: number, y0: number, y1: number, o: SashOptions = {}): void {
    const [s0, s1] = span(S, p, q), F = S.F, frame = o.frame ?? look.frame, rail = o.rail ?? 0.5, y = y0 + (y1 - y0) * rail, sill = o.sill ?? look.sill, list = windows.get(frame) ?? [];
    windows.set(frame, list);
    list.push({ left: F.at(s0, 0), right: F.at(s1, 0), y: y0, height: y1 - y0, ...(o.lights ? { lights: range(o.lights).map(() => 1) } : {}), ...(o.tint ? { glass: o.tint } : {}) });
    extra.push(bar(F, s0 - 0.06, s1 + 0.06, y1 - 0.01, y1 + 0.05, 0.02, shade, 0));
    if (rail) extra.push(bar(F, s0 + 0.04, s1 - 0.04, y - 0.03, y + 0.03, 0.095, frame, 0));
    if (sill) extra.push(bar(F, s0 - 0.1, s1 + 0.1, y0 - 0.14, y0, 0.12, sill));
    if (o.lintel) extra.push(bar(F, s0 - 0.12, s1 + 0.12, y1 + 0.02, y1 + 0.26, 0.05, o.lintel));
  }
  function arched(S: Side, c: number, y0: number, w: number, h: number, o: { ring?: string; sill?: string; frame?: string; out?: number } = {}): RoofPart[] {
    const F = S.F, s = S.s(c);
    return [
      ...roundWindow(F, s, y0, w, h, o.frame ?? look.frame, GLASS, { out: o.out ?? 0.05, bar: 0.075, k: 8 }),
      ...nearOnly([...ringStones(F, s, w + 0.02, y0 + h - w / 2, o.ring ?? look.brick, { deep: 0.2, out: 0.045, k: 9, t0: 0 }), ...ringStones(F, s, w + 0.44, y0 + h - w / 2, shade, { deep: 0.035, out: 0.03, k: 9, t0: 0 }), bar(F, s - w / 2 - 0.12, s + w / 2 + 0.12, y0 - 0.15, y0, 0.13, o.sill ?? (look.sill || shade))]),
    ];
  }
  function rows(l: AB, r: AB, y0: number, y1: number, n: number, extent: (y: number) => readonly [number, number], o: { out?: number; depth?: number; colour?: string; kind?: WallSurface; mortar?: string } = {}): RoofPart[] {
    const S = side(l, r), h = (y1 - y0) / n;
    return range(n).flatMap((i): RoofPart[] => {
      const lo = y0 + h * i, [p, q] = extent(lo + h), [s0, s1] = span(S, p, q), t = o.out ?? 0;
      return s1 - s0 < 0.12 ? [] : [{ type: 'wallCourse', path: [S.F.at(s0, t), S.F.at(s1, t)], y: lo, height: h, depth: o.depth ?? 0.25, colour: o.colour ?? look.brick, surface: o.kind ?? surface, ...(o.kind && !o.mortar ? {} : { mortar: o.mortar ?? look.mortar }), closed: false }];
    });
  }
  const slope = (q: readonly P3[], colour: string, line: string, thick = 0.16): RoofPart[] => [hull(colour, ...q, ...q.map(([a, b, y]): P3 => [a, b, y - thick])), slates([q], 0.2, line)];
  const barge = (a0: number, a1: number, y0: number, peak: AB, b: number, colour: string, deep = 0.22, thick = 0.05): RoofPart[] => ([[a0, 1], [a1, -1]] as const).map(([a]) =>
    hull(colour, ...[b, b - thick].flatMap((v): P3[] => [[a, v, y0], [peak[0], v, peak[1]], [a, v, y0 - deep], [peak[0], v, peak[1] - deep * 1.35]])));
  const flight = (a0: number, a1: number, b: number, floor: number, n: number, tread: number, colour: string, worn = WORN): RoofPart[] => {
    const up = floor / n;
    return [
      ...range(n - 1).map((i) => slab(a0, b - 0.15, a1, b + tread * (i + 1), 0, floor - up * (i + 1), colour)),
      ...nearOnly(range(n).map((i) => slab(a0 + 0.02, b + tread * i - 0.05, a1 - 0.02, b + tread * i + 0.012, floor - up * i - 0.05, floor - up * i + 0.004, worn))),
    ];
  };
  function door(S: Side, p: number, q: number, y0: number, y1: number, o: { frame: string; leaf: string; panes?: readonly (readonly [number, number, number, number])[]; light?: number; knob?: 'l' | 'r'; out?: number }): RoofPart[] {
    const [s0, s1] = span(S, p, q), F = S.F, t = o.out ?? 0.05, w = s1 - s0 - 0.16, top = y1 - (o.light ?? 0), h = top - y0 - 0.06;
    return [
      bar(F, s0, s1, y0, y1, t, o.frame), bar(F, s0 + 0.08, s1 - 0.08, y0 + 0.02, top - 0.06, t + 0.03, o.leaf),
      ...nearOnly([
        ...(o.panes ?? []).map(([u0, v0, u1, v1]) => bar(F, s0 + 0.08 + w * u0, s0 + 0.08 + w * u1, y0 + h * v0, y0 + h * v1, t + 0.04, GLASS)),
        ...(o.light ? [bar(F, s0 + 0.08, s1 - 0.08, top + 0.02, y1 - 0.07, t + 0.02, GLASS)] : []),
        F.solid(disc(o.knob === 'l' ? s0 + 0.17 : s1 - 0.17, y0 + 1.0, 0.035, 6), t, t + 0.09, '#a08a52'), bar(F, s0 - 0.02, s1 + 0.02, y0 - 0.03, y0 + 0.02, t + 0.12, LEAD),
      ]),
    ];
  }
  const pipe = (S: Side, at: number, y0: number, y1: number, colour: string, neck = 0): RoofPart[] => { const s = S.s(at), F = S.F; return nearOnly([
    bar(F, s - 0.045, s + 0.045, y0, y1, 0.13, colour, 0.04), ...range(Math.floor((y1 - y0) / 2.2)).map((i) => bar(F, s - 0.07, s + 0.07, y0 + 1 + i * 2.2, y0 + 1.05 + i * 2.2, 0.14, colour)),
    ...(neck ? [F.solid([[s - 0.045, y1 - 0.06], [s + 0.045, y1 - 0.06], [s + 0.045, y1 + 0.22], [s - 0.045, y1 + 0.22]], 0.05, neck, colour)] : []),
  ]); };
  const gutter = (a0: number, a1: number, b: number, y: number, colour: string, k = 1): RoofPart => hull(colour, ...[a0, a1].flatMap((a): P3[] => [[a, b, y - 0.12], [a, b + k * 0.09, y - 0.1], [a, b + k * 0.11, y + 0.01], [a, b, y + 0.01]]));
  const stack = (a: number, b: number, w: number, d: number, y0: number, y1: number, colour: string, mortar: string, cap: string, pots = 2): RoofPart[] => [
    P.block4(a - w / 2, b - d / 2, a + w / 2, b + d / 2, y0, y1 - 0.24, colour, 'brick', mortar), slab(a - w / 2 - 0.05, b - d / 2 - 0.05, a + w / 2 + 0.05, b + d / 2 + 0.05, y1 - 0.24, y1, cap),
    ...nearOnly(range(pots).map((i) => { const c = a + (i - (pots - 1) / 2) * 0.32; return hull('#8c5a42', ...[0, 0.38].flatMap((v) => range(6).map((k): P3 => [c + 0.1 * Math.cos(k * 1.047), b + 0.1 * Math.sin(k * 1.047), y1 + v - 0.02]))); })),
  ];
  const boards = (l: AB, r: AB, h: number, colour: string, line: string, round = 0): RoofPart[] => {
    const S = side(l, r), L = S.F.length, n = Math.max(3, Math.round(L / 0.14)), crown = (s: number): number => h + round * Math.sqrt(Math.max(0, 1 - ((2 * s) / L - 1) ** 2));
    const top: Pt[] = round ? range(9).map((i): Pt => [(i * L) / 8, crown((i * L) / 8)]) : [[0, h], [L, h]];
    return [S.F.solid([[0, 0.05], [L, 0.05], ...top.reverse()], -0.03, 0.03, colour), ...nearOnly([...range(n - 1).map((i) => { const s = ((i + 1) * L) / n; return bar(S.F, s - 0.006, s + 0.006, 0.07, crown(s) - 0.02, 0.034, line, -0.034); }), ...(round ? [] : [bar(S.F, 0, L, h - 0.02, h + 0.03, 0.06, colour, -0.06)]), ...[0, L].map((s) => bar(S.F, s - 0.055, s + 0.055, 0, h + 0.12, 0.055, colour, -0.055))])];
  };
  const paving = (a0: number, b0: number, a1: number, b1: number, colour: string, y = 0.12): RoofPart => slab(a0 - 0.08, b0 - 0.08, a1 + 0.08, b1 + 0.08, 0, y, colour);
  const bed = (a: number, b: number, colour = '#5a5140'): RoofPart => hull(colour, ...([[1, 0], [0.62, 0.13]] as const).flatMap(([k, y]) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]): P3 => [a + u! * k * 0.85, b + v! * k * 0.78, y])));
  const joinery = (): RoofPart[] => [...[...windows].map(([frame, list]): RoofPart => ({ type: 'stripWindows', windows: list, bar: 0.07, deep: 0.07, out: 0.03, glass: GLASS, colour: frame })), ...nearOnly(extra)];
  const front = (a0: number, a1: number, b: number): Side => side([a0, b], [a1, b]), back = (a0: number, a1: number, b: number): Side => side([a1, b], [a0, b]);
  const west = (a: number, b0: number, b1: number): Side => side([a, b0], [a, b1]), east = (a: number, b0: number, b1: number): Side => side([a, b1], [a, b0]);
  const lift = (S: Side, t: number): Side => ({ s: S.s, F: forward(S.F, t) });
  return { ...grid, ...P, brick: look.brick, course, on, sash, arched, rows, slope, barge, flight, door, pipe, gutter, stack, boards, paving, bed, joinery, front, back, west, east, lift };
}
export type Kit = ReturnType<typeof houseKit>;
export function shrub(K: Kit, a: number, b: number, r: number, h: number, seed: number, tints: readonly [string, string, string] = ['#3c4f2c', '#4a5f35', '#31432a']): RoofPart[] {
  let q = 71 + seed * 137; const rnd = (): number => { q = (q * 48271) % 2147483647; return q / 2147483647; };
  const ring = (k: number, y: number, n: number): P3[] => range(n).map((i) => { const t = (i * 2 * Math.PI) / n + y + seed; return [a + k * r * Math.cos(t), b + k * r * Math.sin(t), y]; });
  return [
    K.hull(tints[2], ...ring(0.7, 0, 6), ...ring(0.95, h * 0.45, 7), ...ring(0.7, h * 0.85, 6), [a, b, h]),
    ...nearOnly(range(Math.round(18 + r * 26 + r * h * h * 5)).map((): RoofPart => {
      const t = rnd() * 6.283, v = rnd(), k = r * (v < 0.5 ? 0.88 : 1.32 - v * 0.9), y = h * (0.1 + v * 0.86), l = 0.12 + rnd() * 0.13, c: P3 = [a + k * Math.cos(t), b + k * Math.sin(t), y];
      return K.hull(tints[Math.floor(rnd() * 3)]!, ...range(5).map((i): P3 => { const u = i * 1.257 + v * 9; return [c[0] + l * Math.cos(u) * Math.abs(Math.sin(t)) + 0.05 * Math.cos(t), c[1] + l * Math.cos(u) * Math.abs(Math.cos(t)) + 0.05 * Math.sin(t), y + l * Math.sin(u)]; }), [c[0] + 0.08 * Math.cos(t), c[1] + 0.08 * Math.sin(t), y + 0.05], [c[0] - 0.1 * Math.cos(t), c[1] - 0.1 * Math.sin(t), y]);
    })),
  ];
}

export const painted = (F: Face, shapes: readonly (readonly Pt[])[], colour: string, out: number): RoofPart[] => shapes.map((p) => {
  const area = p.reduce((n, [s, y], i) => { const q = p[(i + 1) % p.length]!; return n + s * q[1] - q[0] * y; }, 0), along = p.map(([s]) => s), width = (Math.max(...along) - Math.min(...along)) * 0.9999;
  return { type: 'scoreLines', dir: 'ribs', pitch: width * 2, width, out, colour, faces: [(area < 0 ? [...p].reverse() : p).map(([s, y]) => F.at3(s, 0, y))] };
});
export const stroke = ([x0, y0, x1, y1, w0, w1]: readonly [number, number, number, number, number, number, ...number[]], grow = 0): Pt[] => {
  const l = Math.hypot(x1 - x0, y1 - y0), u = (x1 - x0) / l, v = (y1 - y0) / l, a = w0 / 2 + grow, b = w1 / 2 + grow, p = x0 - u * grow, q = y0 - v * grow, m = x1 + u * grow, n = y1 + v * grow;
  return [[p - v * a, q + u * a], [p + v * a, q - u * a], [m + v * b, n - u * b], [m - v * b, n + u * b]];
};
export function letters(F: Face, c: number, y: number, size: number, text: string, colour: string, out: number, room: number, bold = 0.17): RoofPart[] {
  const k = Math.min(1, room / textWidth(text, size)), h = (bold * size) / 2, shapes: Pt[][] = [];
  let u = c - (textWidth(text, size) * k) / 2;
  for (const ch of text) {
    const g = GLYPHS[ch];
    if (!g) { u += SPACE * size * k; continue; }
    for (const [u0, v0, u1, v1] of g.strokes) { const w = h * 2; shapes.push(stroke([u + u0 * size * k, y + v0 * size, u + u1 * size * k, y + v1 * size, w, w], 0)); }
    u += (g.w + GAP) * size * k;
  }
  return painted(F, shapes, colour, out);
}
