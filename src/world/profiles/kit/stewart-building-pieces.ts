import type { StripWindow } from '../../appearance/parts/strip-windows.ts';
import type { LocalXZ, RoofPart } from '../../appearance/profile.ts';
import { nearOnly } from './near-only.ts';
import { bar, forward, piecesOn, range, type Pt } from './newman-centre-pieces.ts';
import { ab, DEEP, ring, side, type AB, type Side } from './stewart-building-plan.ts';
import { archOutline, circle, loft, ringStones, type Face } from './stonework.ts';

export const { at3, hull, prism, slab, course, slates, pitched, fence } = piecesOn({ ab, side });
export { bar, forward, range, type Pt };
export const BRICK = '#a08a71', MORTAR = '#8d7b64', YELLOW = '#a3916f', YELLOW_MORTAR = '#908061', DARK = '#8b765c', STONE = '#9c886c', PALE = '#b4ab92', CARVED = '#8f7d62', SHADOW = '#453c31', BLOCKED = '#8c7860';
export const SLATE = '#505152', SLATE_LINE = '#3f4041', CHEEK = '#35373a', COPPER = '#778c74', COPPER_DARK = '#465748', CONE = '#93ab8f', GREEN = '#33453d', TAN = '#a8967a', GLASS = '#3a4246', BLIND = '#b4b1a8', IRON = '#26282a', ESCAPE = '#9e8c70', TILE = '#6a4a50', ROUGH = '#978d7b', CONCRETE = '#a19d94';

export interface Wall { path(s0: number, s1: number): LocalXZ[]; length: number }
export const flat = (S: Side, out = 0): Wall => ({ length: S.F.length, path: (s0, s1) => [S.F.at(s0, out), S.F.at(s1, out)] });
export const bowed = (c: AB, r: number, from: number, to: number, step = 9): Wall & { s(deg: number): number } => {
  const k = (Math.PI * r) / 180;
  return { length: (from - to) * k, s: (deg) => (from - deg) * k, path: (s0, s1) => { const n = Math.max(1, Math.ceil((s1 - s0) / k / step)); return ring(c, r, range(n + 1).map((i) => from - (s0 + ((s1 - s0) * i) / n) / k)).map(([a, b]) => ab(a, b)); } };
};
export interface Hole { s0: number; s1: number; y0: number; y1: number; round?: boolean }
export const hole = (S: Side, p: number, q: number, y0: number, y1: number, round = false): Hole => { const [s0, s1] = [S.s(p), S.s(q)].sort((m, n) => m - n) as [number, number]; return { s0, s1, y0, y1, ...(round ? { round } : {}) }; };
interface Skin { colour?: string; mortar?: string; depth?: number; cuts?: readonly number[]; lim?: (y: number) => readonly [number, number] }
export function skin(W: Wall, s0: number, s1: number, y0: number, y1: number, holes: readonly Hole[], o: Skin = {}): RoofPart[] {
  const ys = [...new Set([y0, y1, ...(o.cuts ?? []), ...holes.flatMap((h) => [h.y0, h.y1])].filter((y) => y >= y0 && y <= y1).map((y) => +y.toFixed(3)))].sort((p, q) => p - q);
  const open = new Map<string, { a: number; b: number; y: number; top: number }>(), done: { a: number; b: number; y: number; top: number }[] = [];
  ys.slice(1).forEach((top, i) => {
    const y = ys[i]!, m = (y + top) / 2, [l, r] = o.lim ? o.lim(m) : [s0, s1];
    let at = Math.max(s0, l); const end = Math.min(s1, r), runs: [number, number][] = [];
    for (const h of holes.filter((q) => q.y0 < m && q.y1 > m).sort((p, q) => p.s0 - q.s0)) { if (h.s0 > at) runs.push([at, Math.min(h.s0, end)]); at = Math.max(at, h.s1); }
    if (end > at) runs.push([at, end]);
    const now = new Set<string>();
    for (const [a, b] of runs) { if (b - a < 0.03) continue; const k = `${a.toFixed(3)} ${b.toFixed(3)}`, was = open.get(k); now.add(k); if (was) was.top = top; else open.set(k, { a, b, y, top }); }
    for (const [k, v] of [...open]) if (!now.has(k)) { done.push(v); open.delete(k); }
  });
  return [...done, ...open.values()].map(({ a, b, y, top }) => ({ type: 'wallCourse', path: W.path(a, b), y, height: top - y, depth: o.depth ?? DEEP + 0.08, colour: o.colour ?? BRICK, surface: 'brick', mortar: o.mortar ?? MORTAR }));
}
export function arch(F: Face, s: number, w: number, crown: number, o: { colour?: string; ring?: number; stone?: string; k?: number; out?: number; hood?: boolean; back?: number } = {}): RoofPart[] {
  const { colour = BRICK, ring: deep = 0.34, stone = DARK, k = 10, out = 0.03, hood = false, back = DEEP + 0.06 } = o, r = w / 2, spring = crown - r;
  const p = (j: number): Pt => { const a = (Math.PI * j) / k; return [s - r * Math.cos(a), spring + r * Math.sin(a)]; };
  return [
    ...range(k).map((i) => { const [a, b] = [p(i), p(i + 1)]; return F.solid([a, b, [b[0], crown + 0.02], [a[0], crown + 0.02]], -back, -0.004, colour); }),
    ...(deep > 0 ? nearOnly(ringStones(F, s, w, spring, stone, { deep, out, k, t0: -0.1 })) : []),
    ...(hood ? nearOnly(ringStones(F, s, w + 2 * deep, spring, CARVED, { deep: 0.09, out: out + 0.05, k: k * 2, t0: -0.1 })) : []),
  ];
}
export const round = (s: number, y: number, r: number, n = 8): Pt[] => range(n).map((i) => [s + r * Math.cos((2 * Math.PI * i) / n), y + r * Math.sin((2 * Math.PI * i) / n)]);

const PANES: Record<string, StripWindow[]> = {};
let seed = 7; export const chance = (): number => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
export const SET = -0.19;
export const pane = (F: Face, s0: number, s1: number, y0: number, y1: number, o: { frame?: string; t?: number; glass?: string; lights?: number } = {}): void => {
  (PANES[o.frame ?? GREEN] ??= []).push({ left: F.at(s0, o.t ?? SET), right: F.at(s1, o.t ?? SET), y: y0, height: y1 - y0, ...(o.glass ? { glass: o.glass } : {}), ...(o.lights ? { lights: range(o.lights).map(() => 1) } : {}) });
};
export const joinery = (): RoofPart[] => Object.entries(PANES).map(([colour, windows]) => ({ type: 'stripWindows', windows, bar: 0.075, deep: 0.07, out: 0.02, glass: GLASS, colour }));
interface Sash { frame?: string; rail?: number; sill?: boolean; blind?: number; head?: boolean; colour?: string; lights?: number }
export function sash(F: Face, { s0, s1, y0, y1 }: Hole, o: Sash = {}): RoofPart[] {
  const { frame = GREEN, rail = 0.5, sill = true, head = true } = o, w = s1 - s0, blind = o.blind ?? (chance() < 0.55 ? 0.25 + 0.4 * chance() : 0), G = forward(F, SET), out: RoofPart[] = [];
  pane(F, s0, s1, y0, y1, { frame, ...(o.lights ? { lights: o.lights } : {}) });
  if (blind) out.push(bar(G, s0 + 0.05, s1 - 0.05, y1 - (y1 - y0) * blind, y1 - 0.05, 0.035, BLIND, 0));
  if (rail) { const y = y0 + (y1 - y0) * rail; out.push(bar(G, s0 + 0.04, s1 - 0.04, y - 0.035, y + 0.035, 0.085, frame, 0)); }
  if (sill) out.push(bar(F, s0 - 0.1, s1 + 0.1, y0 - 0.15, y0 + 0.01, 0.07, STONE, -DEEP));
  if (head) out.push(F.solid([[s0, y1], [s1, y1], [s1 + 0.14, y1 + 0.36], [s0 - 0.14, y1 + 0.36]], -0.05, 0.012, o.colour ?? DARK), ...range(Math.max(3, Math.round(w / 0.16)) - 1).map((i, _, all) => { const q = (i + 1) / (all.length + 1), l = s0 + w * q, m = s0 - 0.14 + (w + 0.28) * q; return F.solid([[l - 0.008, y1 + 0.01], [l + 0.008, y1 + 0.01], [m + 0.008, y1 + 0.35], [m - 0.008, y1 + 0.35]], 0, 0.02, MORTAR); }));
  return nearOnly(out);
}
export function transomed(F: Face, h: Hole, t0: number, t1: number, o: Sash = {}): RoofPart[] {
  return [...sash(F, { ...h, y1: t0 }, { ...o, head: false }), ...sash(F, { ...h, y0: t1 }, { ...o, rail: 0, sill: false, blind: 0 }), bar(F, h.s0 - 0.02, h.s1 + 0.02, t0, t1, -0.02, STONE, -DEEP - 0.02)];
}
export function archSash(F: Face, { s0, s1, y0, y1 }: Hole, o: { frame?: string; rail?: number; sill?: boolean; t?: number; blind?: number } = {}): RoofPart[] {
  const { frame = GREEN, rail = 0.5, sill = true } = o, w = s1 - s0, s = (s0 + s1) / 2, spring = y1 - w / 2, t = o.t ?? SET, G = forward(F, t);
  return [
    { ...G.solid(archOutline(s, y0, w, spring, w / 2, 8), -0.1, 0.01, frame), glass: GLASS, bands: [{ from: G.at3(s, 0.01, y0 + 0.08), to: G.at3(s, 0.01, y1), width: w - 0.15 }] },
    ...nearOnly([
      ...ringStones(G, s, w - 0.15, spring, frame, { deep: 0.075, out: 0.09, k: 8, t0: 0 }), ...(rail ? [bar(G, s0, s1, y0 + (y1 - y0) * rail - 0.035, y0 + (y1 - y0) * rail + 0.035, 0.1, frame, 0)] : []), bar(G, s0, s1, y0, y0 + 0.08, 0.09, frame, 0),
      ...(o.blind ? [bar(G, s0 + 0.08, s1 - 0.08, spring - o.blind, spring, 0.07, BLIND, 0)] : []), ...(sill ? [bar(F, s0 - 0.08, s1 + 0.08, y0 - 0.13, y0 + 0.01, 0.07, STONE, -DEEP)] : []),
    ]),
  ];
}
export const between = (first: Hole, last: Hole, spring: number): Hole => ({ s0: first.s0, s1: last.s1, y0: first.y0, y1: spring });
export const PLAIN = '#938261';
export const closed = (F: Face, h: Hole, colour = BLOCKED): RoofPart => bar(F, h.s0 - 0.02, h.s1 + 0.02, h.y0 - 0.02, h.y1 + 0.02, -0.1, colour, -DEEP - 0.04);
export const louvres = (F: Face, { s0, s1, y0, y1 }: Hole, colour = TAN, gap = 0.14): RoofPart[] => {
  const n = Math.round((y1 - y0) / gap), h = (y1 - y0) / n, G = forward(F, SET);
  return [bar(F, s0 - 0.02, s1 + 0.02, y0 - 0.02, y1 + 0.02, SET - 0.03, SHADOW, -DEEP - 0.04), ...nearOnly(range(n).map((i) => F.solid([[s0, y0 + i * h], [s1, y0 + i * h], [s1, y0 + (i + 0.62) * h], [s0, y0 + (i + 0.62) * h]], SET - 0.05, SET + 0.03, colour))), ...nearOnly([bar(G, s0, s0 + 0.06, y0, y1, 0.06, colour, -0.05), bar(G, s1 - 0.06, s1, y0, y1, 0.06, colour, -0.05)])];
};

export function column(F: Face, s: number, t: number, r: number, y0: number, y1: number, o: { cap?: number; colour?: string; far?: boolean; wide?: number } = {}): RoofPart[] {
  const { cap = r * 2.6, colour = STONE, far = false, wide = 1.75 } = o, c = F.at3(s, t, 0), at = (q: number, n = 8): LocalXZ[] => circle([c[0], c[2]], q, n, 0.39), body = loft(at(r), y0 + r * 0.8, at(r * 0.93), y1 - cap, colour);
  const fine = [
    loft(at(r * 1.45), y0, at(r * 1.45), y0 + r * 0.4, colour), loft(at(r * 1.35), y0 + r * 0.4, at(r * 1.05), y0 + r * 0.85, colour), loft(at(r * 1.1), y1 - cap - 0.03, at(r * 1.1), y1 - cap + 0.03, CARVED),
    loft(at(r), y1 - cap, at(r * wide * 0.92), y1 - cap * 0.22, '#7a6950'), loft(at(r * wide * 1.02), y1 - cap * 0.22, at(r * wide * 1.05), y1, colour),
    ...range(8).map((i) => { const a = 0.39 + (i * Math.PI) / 4, p = (q: number, y: number, d: number): [number, number, number] => [c[0] + q * Math.cos(a + d), y, c[2] + q * Math.sin(a + d)], u = i % 2 ? 0.52 : 0.24; return { type: 'crystal' as const, colour: i % 2 ? STONE : '#ab9778', corners: [p(r * 1.05, y1 - cap * 0.95, -0.24), p(r * 1.05, y1 - cap * 0.95, 0.24), p(r * wide * 1.2, y1 - cap * u, -0.12), p(r * wide * 1.2, y1 - cap * u, 0.12), p(r * 1.1, y1 - cap * u, 0)] }; }),
  ];
  return far ? [body, ...nearOnly(fine)] : nearOnly([body, ...fine]);
}
export function chequers(W: Wall, s0: number, s1: number, y0: number, y1: number, colour: string, o: { pitch?: number; out?: number; rows?: number } = {}): RoofPart[] {
  const { pitch = 0.2, out = 0.05, rows = 2 } = o, n = Math.max(2, Math.round((s1 - s0) / pitch)), d = (s1 - s0) / n, h = (y1 - y0) / rows, parts: RoofPart[] = [];
  for (const i of range(n)) for (const row of range(rows)) {
    if ((i + row) % 2) continue;
    const p = W.path(s0 + i * d, s0 + (i + 1) * d), l = p[0]!, r = p.at(-1)!, k = Math.hypot(r[0] - l[0], r[1] - l[1]), nx = -(r[1] - l[1]) / k, nz = (r[0] - l[0]) / k, y = y0 + row * h;
    parts.push({ type: 'crystal', colour, corners: [y + h * 0.06, y + h * 0.94].flatMap((v) => [l, r].flatMap((q): [number, number, number][] => [[q[0] - nx * 0.04, v, q[1] - nz * 0.04], [q[0] + nx * out, v, q[1] + nz * out]])) });
  }
  return nearOnly(parts);
}
export function gutter(path: readonly AB[], y0: number, y1: number, o: { out?: number; closed?: boolean } = {}): RoofPart[] {
  const h = y1 - y0, { out = 0.42 } = o, parts: RoofPart[] = [course(path, y0 + h * 0.45, y1, out, COPPER, undefined, undefined, { depth: out + 0.1 }), course(path, y0, y0 + h * 0.45, 0.14, COPPER_DARK, undefined, undefined, { depth: 0.24 })], fine: RoofPart[] = [course(path, y0 + h * 0.74, y1 - 0.02, out + 0.05, COPPER)];
  path.slice(1).forEach((q, i) => { const S = side(path[i]!, q), n = Math.max(1, Math.round(S.F.length / 0.23)); for (const j of range(n)) { const s = ((j + 0.5) * S.F.length) / n; fine.push(bar(S.F, s - 0.05, s + 0.05, y0 + h * 0.12, y0 + h * 0.46, out - 0.1, COPPER, 0.1)); } });
  return [...parts, ...nearOnly(fine)];
}
export function carving(F: Face, s0: number, s1: number, y0: number, y1: number, t: number, pitch = 0.3): RoofPart[] {
  const parts: RoofPart[] = [bar(F, s0, s1, y0, y1, t, CARVED)], fine: RoofPart[] = [], nx = Math.max(1, Math.round((s1 - s0) / pitch)), ny = Math.max(1, Math.round((y1 - y0) / pitch)), w = (s1 - s0) / nx, h = (y1 - y0) / ny;
  for (const i of range(nx)) for (const j of range(ny)) {
    const s = s0 + (i + 0.5) * w, y = y0 + (j + 0.5) * h, r = Math.min(w, h) * 0.42, a = (i + j) % 2 ? 0.6 : 2.5, lean = chance() * 0.8;
    for (const q of range(5)) { const b = a + lean + q * 0.95, c = b + 1, p = (g: number, e: number): Pt => [s + g * Math.cos(e), y + g * Math.sin(e)]; fine.push(F.solid([p(r, b), p(r, c), p(r * 0.68, c), p(r * 0.68, b)], t - 0.02, t + 0.04, q % 2 ? STONE : '#a89272')); }
    fine.push(F.solid(round(s, y, r * 0.3, 5), t - 0.02, t + 0.05, STONE), F.solid([[s + w * 0.5, y + h * 0.5], [s + w * 0.24, y + h * 0.42], [s + w * 0.42, y + h * 0.2]], t - 0.02, t + 0.035, '#a89272'));
  }
  return [...parts, ...nearOnly(fine)];
}
export const coping = (F: Face, p: Pt, q: Pt, colour: string, o: { w?: number; out?: number; back?: number } = {}): RoofPart => { const { w = 0.24, out = 0.09, back = 0.5 } = o, d = 0.1; return F.solid([[p[0], p[1] - d], [q[0], q[1] - d], [q[0], q[1] + w], [p[0], p[1] + w]], -back, out, colour); };
export const steps = (y0: number, y1: number, h = 0.24): number[] => range(Math.ceil((y1 - y0) / h) + 1).map((i) => Math.min(y1, y0 + i * h));
