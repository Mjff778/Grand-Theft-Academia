import type { StripWindow } from '../../appearance/parts/strip-windows.ts';
import type { LocalXZ, RoofPart } from '../../appearance/profile.ts';
import type { WallSurface } from '../../wall-surface.ts';
import { nearOnly } from './near-only.ts';
import { bar, disc, forward, piecesOn, range, type Pt } from './newman-centre-pieces.ts';
import { circle, corbels, loft, ringStones, type Face } from './stonework.ts';
import { ab, DEEP, side, type AB, type Side } from './wycliffe-college-plan.ts';

export const { at3, hull, prism, slab, course, block4, slates, fence } = piecesOn({ ab, side });
export { bar, disc, forward, range, nearOnly, type Pt };
export const BRICK = '#98533c', MORTAR = '#7e4735', RUBBED = '#8a4934', STONE = '#6d6058', JOINT = '#554a44', BROWN = '#855a4c', TERRA = '#a0594a', CARVED = '#8c4c3d', PALE = '#a08a70';
export const ROOF = '#4b5653', ROOF_LINE = '#3b4442', SLATE = '#4e545c', SLATE_LINE = '#3d4249', TRIM = '#1f3a33', COPPER = '#7f9f90', FRAME = '#d8d3c5', GLASS = '#39434a', BLIND = '#cfcabd', DOOR = '#38281f', IRON = '#222426', FLAT = '#6d6a66';

export type P3 = readonly [a: number, b: number, y: number];
const FACES: Record<string, (readonly P3[])[]> = { [ROOF_LINE]: [], [SLATE_LINE]: [], [COPPER]: [] };
export function roof(corners: readonly P3[], faces: readonly (readonly P3[])[], o: { colour?: string; line?: string } = {}): RoofPart {
  (FACES[o.line ?? ROOF_LINE] ??= []).push(...faces);
  return hull(o.colour ?? ROOF, ...corners);
}
export const rows = (): RoofPart[] => Object.entries(FACES).filter(([, f]) => f.length).map(([line, f]) => slates(f, line === COPPER ? 0.45 : 0.24, line, line === COPPER ? { dir: 'ribs', width: 0.04, out: 0.03 } : {}));
export function ridged(S: Side, s0: number, s1: number, mid: number, foot: number, ridge: number, t0: number, t1: number, o: { colour?: string; line?: string; hip?: number; near?: number; y0r?: number; thick?: number } = {}): RoofPart {
  const P = (s: number, t: number, y: number): P3 => [...S.p(s, -t), y], { hip = 0, near = 0, y0r = foot, thick = 0.16 } = o, r0 = P(mid, t0 + near, ridge), r1 = P(mid, t1 - hip, ridge);
  const l0 = P(s0, t0, foot), l1 = P(s0, t1, foot), q0 = P(s1, t0, y0r), q1 = P(s1, t1, y0r), low = ([a, b, y]: P3): P3 => [a, b, y - thick];
  return roof([l0, l1, q0, q1, r0, r1, low(l0), low(l1), low(q0), low(q1)], [[l0, l1, r1, r0], [q0, q1, r1, r0], ...(hip ? [[l1, q1, r1]] : []), ...(near ? [[l0, q0, r0]] : [])], o);
}
export function along(S: Side, s0: number, s1: number, t0: number, y0: number, t: number, ridge: number, t1: number, y1: number, o: { colour?: string; line?: string; hip0?: number; hip1?: number } = {}): RoofPart {
  const P = (s: number, d: number, y: number): P3 => [...S.p(s, -d), y], { hip0 = 0, hip1 = 0 } = o, r0 = P(s0 + hip0, t, ridge), r1 = P(s1 - hip1, t, ridge);
  const f0 = P(s0, t0, y0), f1 = P(s1, t0, y0), g0 = P(s0, t1, y1), g1 = P(s1, t1, y1), low = ([a, b, y]: P3): P3 => [a, b, y - 0.16];
  return roof([f0, f1, g0, g1, r0, r1, low(f0), low(f1), low(g0), low(g1)], [[f0, f1, r1, r0], [g0, g1, r1, r0], ...(hip0 ? [[f0, g0, r0]] : []), ...(hip1 ? [[f1, g1, r1]] : [])], o);
}

export interface Hole { s0: number; s1: number; y0: number; y1: number }
interface Skin { colour?: string; mortar?: string; surface?: WallSurface; depth?: number; out?: number; cuts?: readonly number[]; lim?: (y: number) => readonly [number, number] }
export function skin(F: Face, s0: number, s1: number, y0: number, y1: number, holes: readonly Hole[], o: Skin = {}): RoofPart[] {
  const ys = [...new Set([y0, y1, ...(o.cuts ?? []), ...holes.flatMap((h) => [h.y0, h.y1])].filter((y) => y >= y0 && y <= y1).map((y) => +y.toFixed(3)))].sort((p, q) => p - q), { out = 0 } = o;
  const open = new Map<string, { a: number; b: number; y: number; top: number }>(), done: { a: number; b: number; y: number; top: number }[] = [];
  ys.slice(1).forEach((top, i) => {
    const y = ys[i]!, m = (y + top) / 2, [l, r] = o.lim ? o.lim(m) : [s0, s1], end = Math.min(s1, r), runs: [number, number][] = [];
    let at = Math.max(s0, l);
    for (const h of holes.filter((q) => q.y0 < m && q.y1 > m).sort((p, q) => p.s0 - q.s0)) { if (h.s0 > at) runs.push([at, Math.min(h.s0, end)]); at = Math.max(at, h.s1); }
    if (end > at) runs.push([at, end]);
    const now = new Set<string>();
    for (const [a, b] of runs) { if (b - a < 0.03) continue; const k = `${a.toFixed(3)} ${b.toFixed(3)}`, was = open.get(k); now.add(k); if (was) was.top = top; else open.set(k, { a, b, y, top }); }
    for (const [k, v] of [...open]) if (!now.has(k)) { done.push(v); open.delete(k); }
  });
  return [...done, ...open.values()].map(({ a, b, y, top }) => ({ type: 'wallCourse', path: [F.at(a, out), F.at(b, out)], y, height: top - y, depth: o.depth ?? DEEP + 0.08 + out, colour: o.colour ?? BRICK, surface: o.surface ?? 'brick', mortar: o.mortar ?? MORTAR }));
}
export const strip = (F: Face, s0: number, s1: number, y0: number, y1: number, out = 0.1, colour = BRICK): RoofPart => ({ type: 'wallCourse', path: [F.at(s0, out), F.at(s1, out)], y: y0, height: y1 - y0, depth: out + 0.05, colour, surface: 'brick', mortar: MORTAR });
export const pier = (S: Side, s0: number, s1: number, y0: number, y1: number, t: number, o: { colour?: string; surface?: WallSurface; mortar?: string; back?: number } = {}): RoofPart => ({ type: 'wallCourse', path: ([[s0, -(o.back ?? 0)], [s0, t], [s1, t], [s1, -(o.back ?? 0)]] as const).map(([s, d]) => S.F.at(s, d)), y: y0, height: y1 - y0, depth: Math.min((s1 - s0) / 2 - 0.02, t + (o.back ?? 0)), colour: o.colour ?? BRICK, surface: o.surface ?? 'brick', mortar: o.mortar ?? (o.surface === 'rough-stone' ? JOINT : MORTAR) });
export function spandrel(F: Face, s: number, w: number, crown: number, rise: number, colour = BRICK, o: { k?: number; back?: number; front?: number } = {}): RoofPart[] {
  const { k = rise > w * 0.3 ? 8 : 4, back = DEEP + 0.06, front = -0.004 } = o, y = crown - rise, p = (j: number): Pt => { const a = (Math.PI * j) / k; return [s - (w / 2) * Math.cos(a), y + rise * Math.sin(a)]; };
  return range(k).map((i) => { const [a, b] = [p(i), p(i + 1)]; return F.solid([a, b, [b[0], crown + 0.02], [a[0], crown + 0.02]], -back, front, colour); });
}

const PANES: Record<string, StripWindow[]> = {};
let seed = 11; export const chance = (): number => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
export const SET = -0.18;
export const pane = (F: Face, s0: number, s1: number, y0: number, y1: number, o: { frame?: string; t?: number; glass?: string; lights?: number } = {}): void => {
  (PANES[o.frame ?? FRAME] ??= []).push({ left: F.at(s0, o.t ?? SET), right: F.at(s1, o.t ?? SET), y: y0, height: y1 - y0, ...(o.glass ? { glass: o.glass } : {}), ...(o.lights ? { lights: range(o.lights).map(() => 1) } : {}) });
};
export const joinery = (): RoofPart[] => Object.entries(PANES).map(([colour, windows]) => ({ type: 'stripWindows', windows, bar: 0.085, deep: 0.07, out: 0.02, glass: GLASS, colour }));

export interface Win {
  at: number; w: number; y0: number; y1: number;
  head?: 'round' | 'seg';
  ring?: number; hood?: boolean; lintel?: number;
  rail?: number; lights?: number; sill?: boolean; frame?: string; glass?: string; blind?: number;
}
export const win = (at: number, w: number, y0: number, y1: number, o: Omit<Win, 'at' | 'w' | 'y0' | 'y1'> = {}): Win => ({ at, w, y0, y1, ...o });
const riseOf = (q: Win): number => (q.head === 'round' ? q.w / 2 : q.head === 'seg' ? q.w * 0.16 : 0);
export const holeOf = (S: Side, q: Win): Hole => ({ s0: S.s(q.at) - q.w / 2, s1: S.s(q.at) + q.w / 2, y0: q.y0, y1: q.y1 + (q.head ? 0.02 : 0) });
export function sash(S: Side, q: Win, colour = BRICK): RoofPart[] {
  const F = S.F, s = S.s(q.at), { s0, s1 } = holeOf(S, q), { y0, y1, w, frame = FRAME, rail = 0.5, ring = 0.3 } = q, rise = riseOf(q), spring = y1 - rise, G = forward(F, SET), out: RoofPart[] = [], fine: RoofPart[] = [];
  pane(F, s0, s1, y0, y1, { frame, ...(q.lights ? { lights: q.lights } : {}), ...(q.glass ? { glass: q.glass } : {}) });
  if (rise) {
    out.push(...spandrel(F, s, w, y1, rise, colour));
    fine.push(...ringStones(G, s, w - 0.17, spring, frame, { deep: 0.085, out: 0.075, k: rise > w * 0.3 ? 8 : 4, rise: Math.max(0.02, rise - 0.085), t0: 0 }));
    if (ring) fine.push(...ringStones(F, s, w, spring, RUBBED, { deep: ring, out: 0.025, k: rise > w * 0.3 ? 11 : 5, rise, t0: -0.08 }));
    if (q.hood) fine.push(...ringStones(F, s, w + 2 * ring, spring, BROWN, { deep: 0.1, out: 0.075, k: 14, rise: rise + ring, t0: -0.05 }));
  } else if (q.lintel) fine.push(bar(F, s0 - 0.14, s1 + 0.14, y1, y1 + q.lintel, 0.03, BROWN, -0.2));
  else fine.push(bar(F, s0 - 0.06, s1 + 0.06, y1, y1 + 0.24, 0.008, RUBBED, -0.2));
  const blind = q.blind ?? (chance() < 0.45 ? 0.2 + 0.45 * chance() : 0);
  if (blind) fine.push(bar(G, s0 + 0.07, s1 - 0.07, y0 + (y1 - y0) * (1 - blind), spring - 0.04, 0.03, BLIND, 0));
  if (rail) { const y = y0 + (y1 - y0) * rail; fine.push(bar(G, s0 + 0.04, s1 - 0.04, y - 0.04, y + 0.04, 0.085, frame, 0)); }
  if (q.sill !== false) fine.push(bar(F, s0 - 0.1, s1 + 0.1, y0 - 0.15, y0 + 0.01, 0.075, BROWN, -DEEP));
  return [...out, ...nearOnly(fine)];
}

export interface Gable { mid: number; shoulder: number; apex: number; coping?: string; ball?: boolean }
interface Wall {
  base?: number; bands?: readonly (readonly [number, number])[]; strings?: readonly number[]; holes?: readonly Hole[]; gable?: Gable;
  colour?: string; depth?: number; out?: number; from?: number; to?: number;
}
export const gableAt = (S: Side, g: Gable) => (y: number): [number, number] => { const m = S.s(g.mid), u = Math.max(0, (y - g.shoulder) / (g.apex - g.shoulder)); return [m * u, S.F.length - (S.F.length - m) * u]; };
export function wall(l: AB, r: AB, top: number, wins: readonly Win[], o: Wall = {}): RoofPart[] {
  const S = side(l, r), F = S.F, L = F.length, from = o.from ?? 0, holes = [...wins.map((q) => holeOf(S, q)), ...(o.holes ?? [])], out: RoofPart[] = [], fine: RoofPart[] = [], g = o.gable, colour = o.colour ?? BRICK;
  const lim = g ? (y: number): [number, number] => { const [p, q] = gableAt(S, g)(y); return [Math.max(0.004, p), Math.min(L - 0.004, q)]; } : undefined;
  const cuts = g ? range(Math.ceil((g.apex - g.shoulder) / 0.26)).map((i) => g.shoulder + i * 0.26) : [];
  const marks = [...(o.base ? [[from, o.base, STONE] as const] : []), ...(o.bands ?? []).map(([p, q]) => [p, q, BROWN] as const)].sort((p, q) => p[0] - q[0]), end = g ? g.apex - 0.1 : top;
  let at = from;
  const add = (y0: number, y1: number, c?: string): void => { if (y1 > y0 + 0.01) out.push(...skin(F, 0.004, L - 0.004, y0, y1, holes, { ...(c ? { colour: c, surface: 'rough-stone', mortar: c === STONE ? JOINT : '#6d483d' } : { colour }), cuts, ...(lim ? { lim } : {}), ...(o.depth ? { depth: o.depth } : {}), ...(o.out ? { out: o.out } : {}) })); };
  for (const [y0, y1, c] of marks) { add(at, y0); add(y0, y1, c); at = y1; }
  add(at, end);
  if (o.base) for (const [p, q] of clear(holes, o.base + 0.05, 0, L)) out.push(bar(F, p, q, o.base - 0.02, o.base + 0.13, 0.06, BROWN, -0.1));
  for (const y of o.strings ?? []) for (const [p, q] of clear(holes.map((h, i) => { const w = wins[i], d = w?.head && y > h.y0 + 0.3 ? (w.ring ?? 0.3) + (w.hood ? 0.1 : 0) : 0; return { ...h, s0: h.s0 - d, s1: h.s1 + d }; }), y + 0.06, lim ? lim(y)[0] : 0, lim ? lim(y)[1] : L)) fine.push(bar(F, p, q, y, y + 0.13, 0.07, BROWN, -0.1));
  for (const q of wins) out.push(...sash(S, q, colour));
  if (g) out.push(...verge(S, g));
  return [...out, ...nearOnly(fine)];
}
export function clear(holes: readonly Hole[], y: number, s0: number, s1: number): [number, number][] {
  const runs: [number, number][] = []; let at = s0;
  for (const h of holes.filter((q) => q.y0 < y && q.y1 > y).sort((p, q) => p.s0 - q.s0)) { if (h.s0 > at + 0.03) runs.push([at, h.s0]); at = Math.max(at, h.s1); }
  if (s1 > at + 0.03) runs.push([at, s1]);
  return runs;
}
export function verge(S: Side, g: Gable, o: { w?: number; out?: number; back?: number } = {}): RoofPart[] {
  const { F } = S, m = S.s(g.mid), L = F.length, c = g.coping ?? BROWN, { w = 0.2, out = 0.1, back = 0.42 } = o, out2: RoofPart[] = [];
  for (const [foot, k] of [[0, -1], [L, 1]] as const) out2.push(F.solid([[foot, g.shoulder - 0.16], [m, g.apex - 0.16], [m, g.apex + w], [foot + k * 0.06, g.shoulder + w]], -back, out, c), F.solid([[foot + k * 0.09, g.shoulder - 0.32], [foot - k * 0.5, g.shoulder - 0.32], [foot - k * 0.42, g.shoulder + w + 0.12], [foot + k * 0.09, g.shoulder + w - 0.02]], -back, out + 0.03, c));
  if (g.ball) { const p = F.at3(m, -0.15, 0), at = (q: number): LocalXZ[] => circle([p[0], p[2]], q, 7); out2.push(loft(at(0.17), g.apex + 0.1, at(0.13), g.apex + 0.42, c), loft(at(0.14), g.apex + 0.42, at(0.26), g.apex + 0.62, c), loft(at(0.26), g.apex + 0.62, at(0.1), g.apex + 0.86, c)); }
  return out2;
}
export function gutter(path: readonly AB[], y: number, o: { out?: number; colour?: string; dentils?: boolean } = {}): RoofPart[] {
  const { out = 0.34, colour = TRIM } = o, parts: RoofPart[] = [course(path, y - 0.2, y + 0.04, out, colour, undefined, undefined, { depth: out + 0.3 })], fine: RoofPart[] = [course(path, y - 0.32, y - 0.2, out * 0.62, colour, undefined, undefined, { depth: out * 0.62 + 0.1 })];
  if (o.dentils !== false) path.slice(1).forEach((q, i) => { const { F } = side(path[i]!, q), n = Math.max(1, Math.round(F.length / 0.3)); for (const j of range(n)) { const s = ((j + 0.5) * F.length) / n; fine.push(bar(F, s - 0.075, s + 0.075, y - 0.55, y - 0.32, 0.1, RUBBED)); } });
  return [...parts, ...nearOnly(fine)];
}
export const pipe = (F: Face, s: number, y1: number, colour = '#4a2f29'): RoofPart[] => nearOnly([bar(F, s - 0.055, s + 0.055, 0.1, y1, 0.13, colour, 0.02), bar(F, s - 0.13, s + 0.13, y1 - 0.05, y1 + 0.25, 0.22, colour, 0), ...range(4).map((i) => bar(F, s - 0.09, s + 0.09, 1.6 + (i * (y1 - 2.4)) / 3.2, 1.68 + (i * (y1 - 2.4)) / 3.2, 0.145, colour, 0))]);
export const flutes = (F: Face, s: number, y0: number, y1: number, n = 3, pitch = 0.16): RoofPart[] => nearOnly(range(n).map((i) => bar(F, s + (i - (n - 1) / 2) * pitch - 0.045, s + (i - (n - 1) / 2) * pitch + 0.045, y0, y1, 0.035, '#74392c', -0.02)));
export function column(F: Face, s: number, t: number, r: number, y0: number, y1: number, o: { cap?: number; colour?: string; far?: boolean; wide?: number } = {}): RoofPart[] {
  const { cap = r * 2.4, colour = TERRA, far = false, wide = 1.7 } = o, c = F.at3(s, t, 0), at = (q: number): LocalXZ[] => circle([c[0], c[2]], q, 8, 0.39), body = loft(at(r), y0 + r * 0.8, at(r * 0.94), y1 - cap, colour);
  const fine = [loft(at(r * 1.45), y0, at(r * 1.1), y0 + r * 0.85, colour), loft(at(r * 1.12), y1 - cap - 0.05, at(r * 1.12), y1 - cap + 0.02, CARVED), loft(at(r), y1 - cap, at(r * wide), y1 - cap * 0.24, CARVED), loft(at(r * wide * 1.06), y1 - cap * 0.24, at(r * wide * 1.06), y1, colour)];
  return far ? [body, ...nearOnly(fine)] : nearOnly([body, ...fine]);
}
export function carving(F: Face, s0: number, s1: number, y0: number, y1: number, t = 0.02, pitch = 0.32): RoofPart[] {
  const fine: RoofPart[] = [], nx = Math.max(1, Math.round((s1 - s0) / pitch)), ny = Math.max(1, Math.round((y1 - y0) / pitch)), w = (s1 - s0) / nx, h = (y1 - y0) / ny;
  for (const i of range(nx)) for (const j of range(ny)) {
    const s = s0 + (i + 0.5) * w, y = y0 + (j + 0.5) * h, r = Math.min(w, h) * 0.42, a = ((i + j) % 2 ? 0.6 : 2.5) + chance() * 0.8, p = (g: number, e: number): Pt => [s + g * Math.cos(e), y + g * Math.sin(e)];
    for (const q of range(4)) { const b = a + q * 1.15, c = b + 1.2; fine.push(F.solid([p(r, b), p(r, c), p(r * 0.62, c), p(r * 0.62, b)], t - 0.02, t + 0.04, TERRA)); }
    fine.push(F.solid(disc(s, y, r * 0.3, 5), t - 0.02, t + 0.05, TERRA));
  }
  return [bar(F, s0, s1, y0, y1, t, CARVED), ...nearOnly(fine)];
}
export function wallDormer(S: Side, q: Win, eave: number, o: { half?: number; head: number; apex: number; rise: number; brick?: string }): RoofPart[] {
  const F = S.F, s = S.s(q.at), { half = q.w / 2 + 0.28, head, apex, rise } = o, w = half + 0.22, back = (y: number): number => (y - eave) / rise + 0.35, P = (u: number, t: number, y: number): P3 => [...S.p(s + u, -t), y];
  const c = o.brick ?? BRICK, out: RoofPart[] = skin(F, s - half, s + half, eave, head, [holeOf(S, q)], { colour: c });
  for (const k of [-1, 1]) out.push(hull(c, P(k * half, 0.3, eave - 0.1), P(k * (half - 0.2), 0.3, eave - 0.1), P(k * half, back(head), head), P(k * (half - 0.2), back(head), head), P(k * half, 0.3, head), P(k * (half - 0.2), 0.3, head)));
  out.push(bar(F, s - w, s + w, head, head + 0.2, 0.24, TRIM, -0.4), F.solid([[s - w + 0.2, head + 0.18], [s + w - 0.2, head + 0.18], [s, apex - 0.2]], -0.4, 0.06, RUBBED));
  for (const k of [-1, 1]) out.push(F.solid([[s + k * w, head + 0.18], [s + k * (w - 0.34), head + 0.18], [s, apex - 0.24], [s, apex + 0.06]], -0.4, 0.26, TRIM));
  const l = P(-w, 0.2, head + 0.12), r = P(w, 0.2, head + 0.12), t = P(0, 0.2, apex), lb = P(-w, back(head + 0.12), head + 0.12), rb = P(w, back(head + 0.12), head + 0.12), tb = P(0, back(apex), apex);
  out.push(roof([l, r, t, lb, rb, tb], [[l, t, tb, lb], [r, t, tb, rb]]));
  return out;
}
export function stack(a0: number, b0: number, a1: number, b1: number, y0: number, y1: number): RoofPart[] {
  const fine: RoofPart[] = [], out: RoofPart[] = [block4(a0, b0, a1, b1, y0, y1 - 0.55, BRICK, 'brick', MORTAR), slab(a0 - 0.07, b0 - 0.07, a1 + 0.07, b1 + 0.07, y1 - 0.56, y1 - 0.4, RUBBED), slab(a0 - 0.13, b0 - 0.13, a1 + 0.13, b1 + 0.13, y1 - 0.4, y1 - 0.12, BRICK), slab(a0 - 0.06, b0 - 0.06, a1 + 0.06, b1 + 0.06, y1 - 0.12, y1, BROWN)];
  const long = a1 - a0 > b1 - b0, n = Math.max(1, Math.round(Math.max(a1 - a0, b1 - b0) / 0.5));
  for (const i of range(n)) { const f = (i + 0.5) / n, p: AB = long ? [a0 + f * (a1 - a0), (b0 + b1) / 2] : [(a0 + a1) / 2, b0 + f * (b1 - b0)]; fine.push(slab(p[0] - 0.14, p[1] - 0.14, p[0] + 0.14, p[1] + 0.14, y1 - 0.02, y1 + 0.03, '#241f1d')); }
  return [...out, ...nearOnly(fine)];
}
export function buttress(S: Side, s0: number, s1: number, t: number, base: number, set: number, top: number, o: { cap?: string; gable?: boolean } = {}): RoofPart[] {
  const F = S.F, c = o.cap ?? BROWN, m = (s0 + s1) / 2, u = t * 0.6, P = F.at3, h = (s1 - s0) * 0.62;
  const out: RoofPart[] = [pier(S, s0, s1, 0, base, t + 0.06, { colour: STONE, surface: 'rough-stone' }), pier(S, s0 + 0.03, s1 - 0.03, base, set, t), pier(S, s0 + 0.03, s1 - 0.03, set, top, u)];
  out.push({ type: 'crystal', colour: BROWN, corners: [s0, s1].flatMap((s) => [P(s, u - 0.02, set - 0.04), P(s, t + 0.05, set - 0.04), P(s, t + 0.05, set + 0.06), P(s, u - 0.02, set + 0.42)]) }, bar(F, s0 - 0.02, s1 + 0.02, base - 0.03, base + 0.12, t + 0.1, BROWN));
  out.push(o.gable === false
    ? { type: 'crystal', colour: c, corners: [s0 - 0.03, s1 + 0.03].flatMap((s) => [P(s, -0.02, top - 0.02), P(s, u + 0.08, top - 0.02), P(s, u + 0.08, top + 0.08), P(s, -0.02, top + 0.75)]) }
    : F.solid([[s0 - 0.09, top - 0.05], [s1 + 0.09, top - 0.05], [s1 + 0.09, top + 0.1], [m, top + 0.1 + h], [s0 - 0.09, top + 0.1]], -0.1, u + 0.12, c));
  return out;
}
export const table = (F: Face, s0: number, s1: number, y: number): RoofPart[] => [...corbels(F, s0 + 0.12, s1 - 0.12, y, 0.32, 0.16, 0.16, 0.42, RUBBED), ...nearOnly([bar(F, s0, s1, y + 0.32, y + 0.5, 0.17, BRICK)])];
