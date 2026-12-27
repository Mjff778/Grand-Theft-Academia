import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { StripWindow } from '../appearance/parts/strip-windows.ts';
import type { BuildingProfile, FacadeRule, RoofPart } from '../appearance/profile.ts';
import type { WallSurface } from '../wall-surface.ts';
import { lettering, textWidth } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import { circle, loft, type Face } from './kit/stonework.ts';
import {
  ab, ARCADE, ARM, ARM0, ARM_BAY, ARM_BAYS, ARM_GLASS, BACK, BAY, COURT_E, COURT_S, COURT_W, CURTAIN, DECK, DRUM, drum, DRUM_BAY, DRUM_FIRST, DRUM_WALL, DRUM_WINDOW, drumAt, E, ENTRY, FIRST, GLASS_BAY, hn, hs, HURON_N, HURON_S, INNER_N,
  INNER_S, LANE, LIB_E, LIB_W, line, LINK, NARROW, NARROW_E, NARROW_W, NICHE, N_END, N_FOOT, NOTCH, PALE, PARK, PARKING, PASS, PORCH, RED_START, RED_W, RED_WEST, rect, S_END, S_TOP, SHARED, SLANT, STAIRS, STEPS, TOWER, uf, URSULA, wall, WAY, we, WEST,
  WILL, WILLCOCKS, wn, type AB, type Line,
} from './kit/earth-sciences-centre-plan.ts';


const YELLOW = '#baa988', BUFF = '#b3a892', STUCCO = '#b1a283', BRICK = '#8a5544', PINK = '#8f7a76', CONCRETE = '#aaa69b', LINTEL = '#b9b3a4', GREY = '#77766f';
const WHITE = '#d8d9d3', SEAM = '#cfd3cf', BLUE = '#93a5b3', STEEL = '#a9adac', FRAME = '#c3cac4', TEAL = '#4c7f7b', SPANDREL = '#8fa889', ROOF = '#6f695f', SOFFIT = '#c4beaf', DARK = '#262a2b', SHUTTER = '#868d92', IRON = '#5c6266';
const GLASS = '#3b5355', SHADE = '#2a3437', BLIND = '#7d958f', HOUSE = '#a9bdba', POLE = '#c9a53a';
const PANES = [GLASS, SHADE, BLIND, GLASS, GLASS, BLIND, SHADE] as const;

type Range = readonly [number, number];
const range = (k: number): number[] => Array.from({ length: k }, (_, i) => i);
const on3 = ([a, b]: AB, y: number): CrystalPoint => { const [x, z] = ab(a, b); return [x, y, z]; };
const prism = (at: readonly AB[], y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: at.map(([a, b]) => ab(a, b)), y: y0, height: y1 - y0, colour });
const slab = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart => prism(rect(Math.min(a0, a1), Math.min(b0, b1), Math.max(a0, a1), Math.max(b0, b1)), y0, y1, colour);
const course = (path: readonly AB[], y0: number, y1: number, depth: number, colour: string, o: { surface?: WallSurface; closed?: boolean } = {}): RoofPart =>
  ({ type: 'wallCourse', path: path.map(([a, b]) => ab(a, b)), y: y0, height: y1 - y0, depth: Math.max(0.08, depth), colour, ...(o.surface ? { surface: o.surface } : {}), ...(o.closed === false ? { closed: false } : {}) });
const on = (L: Line, u0: number, u1: number, y0: number, y1: number, colour: string, out = 0, depth = 0.1, o: { surface?: WallSurface; closed?: boolean } = {}): RoofPart => course(L.cut(u0, u1, out), y0, y1, depth, colour, o);
const strip = (windows: StripWindow[], o: { bar?: number; deep?: number; colour?: string } = {}): RoofPart => ({ type: 'stripWindows', windows, colour: o.colour ?? FRAME, glass: GLASS, bar: o.bar ?? 0.07, deep: o.deep ?? 0.09 });
function panes(L: Line, u0: number, u1: number, y0: number, y1: number, lights: readonly number[], glass?: string, out = 0.02): StripWindow[] {
  const pts = L.cut(u0, Math.min(u1, L.length), out), k = pts.length - 1, per = Math.max(1, Math.round(lights.length / k));
  return range(k).map((i) => ({ left: ab(...pts[i]!), right: ab(...pts[i + 1]!), y: y0, height: y1 - y0, lights: k > 1 ? lights.slice(i * per, (i + 1) * per) : [...lights], ...(glass ? { glass } : {}) })).map((w) => (w.lights.length ? w : { ...w, lights: [1] }));
}
const frame = (L: Line, u0: number, u1: number, out = 0): Face => { const p = L.at(u0, out), q = L.at(u1, out); return wall(p, q, L.at((u0 + u1) / 2, out - 5)); };
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, from = -0.03): RoofPart & { type: 'crystal' } => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], from, out, colour);
const pipe = (p: CrystalPoint, q: CrystalPoint, r: number, colour: string, k = 4): RoofPart => {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]] as const, l = Math.hypot(...d), [x, y, z] = [d[0] / l, d[1] / l, d[2] / l], h = Math.hypot(x, z);
  const u = h > 0.01 ? [z / h, 0, -x / h] as const : [1, 0, 0] as const, v = [y * u[2] - z * u[1], z * u[0] - x * u[2], x * u[1] - y * u[0]] as const;
  return { type: 'crystal', colour, corners: [p, q].flatMap((m) => range(k).map((i): CrystalPoint => { const t = (2 * Math.PI * (i + 0.5)) / k, g = r * Math.cos(t), f = r * Math.sin(t); return [m[0] + g * u[0] + f * v[0], m[1] + g * u[1] + f * v[1], m[2] + g * u[2] + f * v[2]]; })) };
};
const rail = (points: readonly AB[], y: number, colour = DARK, gap = 1.6): RoofPart[] => nearOnly(points.slice(1).flatMap((q, i) => {
  const p = points[i]!, n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / gap)), at = (t: number): AB => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  return [...[1, 0.68, 0.36].map((h) => pipe(on3(p, y + h), on3(q, y + h), h === 1 ? 0.03 : 0.018, colour)), ...range(n + 1).map((k) => pipe(on3(at(k / n), y), on3(at(k / n), y + 1), 0.022, colour))];
}));

interface Zone { to: number; colour: string; surface?: WallSurface; out?: number }
interface Hole { u0: number; u1: number; y0: number; y1: number }
function skin(L: Line, u0: number, u1: number, y0: number, zones: readonly Zone[], holes: readonly Hole[], depth = BACK + 0.05): RoofPart[] {
  const levels = [...new Set([y0, ...zones.map((z) => z.to), ...holes.flatMap((h) => [h.y0, h.y1])])].filter((y) => y >= y0 - 1e-6 && y <= zones[zones.length - 1]!.to + 1e-6).sort((p, q) => p - q).filter((y, i, all) => i === 0 || y - all[i - 1]! > 0.01);
  const rows = levels.slice(1).map((top, i) => {
    const low = levels[i]!, mid = (low + top) / 2, solid: Range[] = []; let at = u0;
    for (const h of holes.filter((g) => g.y0 < mid && g.y1 > mid && g.u1 > u0 && g.u0 < u1).sort((p, q) => p.u0 - q.u0)) { if (h.u0 - at > 0.02) solid.push([at, h.u0]); at = Math.max(at, h.u1); }
    if (u1 - at > 0.02) solid.push([at, u1]);
    return { low, top, zone: zones.find((z) => z.to > mid)!, solid };
  });
  const joined = rows.reduce<typeof rows>((all, r) => { const p = all[all.length - 1]; if (p && p.zone === r.zone && JSON.stringify(p.solid) === JSON.stringify(r.solid)) p.top = r.top; else all.push({ ...r }); return all; }, []);
  const covers = (s: readonly Range[] | undefined, [p, q]: Range): boolean => !s || s.some(([a, b]) => a <= p + 0.01 && b >= q - 0.01);
  return joined.flatMap((r, i) => r.solid.map((s) => {
    const shut = covers(joined[i - 1]?.solid, s) && covers(joined[i + 1]?.solid, s), out = r.zone.out ?? 0;
    return on(L, s[0], s[1], r.low, r.top, r.zone.colour, out, depth + out, { ...(r.zone.surface ? { surface: r.zone.surface } : {}), closed: !shut });
  }));
}
interface Light {  flat?: boolean; at: number; w: number; y0: number; y1: number; top?: number; foot?: number; lights?: readonly number[]; glass?: string }
const hole = (w: Light): Hole => ({ u0: w.at - w.w / 2, u1: w.at + w.w / 2, y0: w.y0, y1: w.y1 });
function fill(L: Line, ws: readonly Light[], set = -0.2): RoofPart[] {
  const glass: StripWindow[] = [], panels: RoofPart[] = [];
  ws.forEach((w, i) => {
    const h = hole(w), foot = w.foot ?? 0, top = w.top ?? 0;
    glass.push(...panes(w.flat ? line([L.at(h.u0), L.at(h.u1)]) : L, w.flat ? 0 : h.u0, w.flat ? Infinity : h.u1, h.y0 + foot, h.y1 - top, w.lights ?? [1, 1], w.glass ?? PANES[(i * 5 + Math.round(w.y0)) % PANES.length], set));
    for (const [p, q, colour] of [[h.y0, h.y0 + foot, SPANDREL], [h.y1 - top, h.y1, SPANDREL]] as const) if (q - p > 0.02) panels.push(...ledge(L, h.u0, h.u1, p, q, colour, set + 0.06));
  });
  return [strip(glass), ...panels];
}
const ledge = (L: Line, u0: number, u1: number, y0: number, y1: number, colour: string, out = 0.06): RoofPart[] => {
  const p = L.cut(u0, u1, out), q = L.cut(u0, u1, Math.min(-0.05, out - 0.05));
  return nearOnly(p.slice(1).map((_, i) => prism([p[i]!, p[i + 1]!, q[i + 1]!, q[i]!], y0, y1, colour)));
};
const sills = (L: Line, ws: readonly Light[], head = true): RoofPart[] => ws.flatMap((w) => [...ledge(L, w.at - w.w / 2 - 0.06, w.at + w.w / 2 + 0.06, w.y0 - 0.12, w.y0, LINTEL), ...(head ? ledge(L, w.at - w.w / 2 - 0.15, w.at + w.w / 2 + 0.15, w.y1, w.y1 + 0.2, LINTEL, 0.04) : [])]);
const coping = (L: Line, u0: number, u1: number, y: number, h = 0.35, depth = 0.6): RoofPart => on(L, u0, u1, y, y + h, WHITE, 0.06, depth);
const post = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string, surface: WallSurface = 'stone'): RoofPart => {
  const d = Math.min(a1 - a0, b1 - b0) / 2 - 0.02;
  return course([[a0, b1], [a1, b1], [a1, b0], [a0, b0], [a0, b1]], y0, y1, d, colour, { surface, closed: false });
};
const stone = (to: number, colour = PINK, out = 0.02): Zone => ({ to, colour, surface: 'stone', out }), brick = (to: number, colour = BRICK): Zone => ({ to, colour, surface: 'brick' });
const lines = (faces: CrystalPoint[][], dir: 'courses' | 'ribs', pitch: number, width: number, colour: string, out = 0.07): RoofPart => ({ type: 'scoreLines', faces, dir, pitch, width, colour, out });
const outward = (face: CrystalPoint[], from: CrystalPoint): CrystalPoint[] => {
  const [p, q, r] = [face[0]!, face[1]!, face[2]!], u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]] as const, v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]] as const;
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]] as const;
  return n[0] * (p[0] - from[0]) + n[1] * (p[1] - from[1]) + n[2] * (p[2] - from[2]) >= 0 ? face : [...face].reverse();
};
function glasshouse(p: readonly CrystalPoint[], q: readonly CrystalPoint[], glazed: readonly { face: number; up?: number }[], cells: number, o: { bar?: number; pitch?: number; ends?: readonly (0 | 1)[] } = {}): RoofPart[] {
  const g = o.bar ?? 0.16, mix = (m: CrystalPoint, n: CrystalPoint, t: number): CrystalPoint => [m[0] + (n[0] - m[0]) * t, m[1] + (n[1] - m[1]) * t, m[2] + (n[2] - m[2]) * t], dist = (m: CrystalPoint, n: CrystalPoint): number => Math.hypot(m[0] - n[0], m[1] - n[1], m[2] - n[2]);
  const all = [...p, ...q], mid: CrystalPoint = [0, 1, 2].map((k) => all.reduce((s, v) => s + v[k]!, 0) / all.length) as unknown as CrystalPoint, n = p.length;
  const bands: { from: CrystalPoint; to: CrystalPoint; width: number }[] = [], faces: CrystalPoint[][] = [];
  for (const { face, up = 1 } of glazed) {
    const [p0, p1, q0, q1] = [p[face]!, p[(face + 1) % n]!, q[face]!, q[(face + 1) % n]!], low = p0[1] <= p1[1] ? [p0, p1, q0, q1] as const : [p1, p0, q1, q0] as const;
    faces.push(outward([low[0], low[2], low[3], low[1]], mid));
    for (const c of range(cells)) for (const r of range(up)) {
      const t = (c + 0.5) / cells, foot = mix(low[0], low[2], t), head = mix(low[1], low[3], t), m = g / 2 / (dist(foot, head) / up);
      bands.push({ from: mix(foot, head, (r + m) / up), to: mix(foot, head, (r + 1 - m) / up), width: Math.min(dist(low[0], low[2]), dist(low[1], low[3])) / cells - g });
    }
  }
  for (const e of o.ends ?? []) { const s = e ? q : p, y0 = Math.min(...s.map((v) => v[1])), y1 = Math.max(...s.map((v) => v[1])), at = s.filter((v) => v[1] < y0 + 0.5), l = at[0]!, r = at[at.length - 1]!; for (const k of range(4)) { const c = mix(l, r, (k + 0.5) / 4); bands.push({ from: [c[0], y0 + g, c[2]], to: [c[0], y1 - g, c[2]], width: dist(l, r) / 4 - g }); } }
  return [{ type: 'crystal', colour: WHITE, glass: HOUSE, corners: [...p, ...q], bands }, lines(faces, 'ribs', o.pitch ?? 1, 0.05, WHITE), lines(faces, 'courses', 0.62, 0.04, WHITE)];
}
function stacks(p: AB, q: AB, y0: number, h: number, count: number, r = 0.2): RoofPart[] {
  const at = (t: number): AB => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n: AB = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l], side = (t: number, k: number): AB => { const c = at(t); return [c[0] + n[0] * k, c[1] + n[1] * k]; };
  const e = 0.55 / l;
  return [
    ...range(count).map((i) => pipe(on3(at((i + 0.5) / count), y0), on3(at((i + 0.5) / count), y0 + h - (i % 3) * 0.25), r, STEEL, 3)),
    ...nearOnly([
      ...[-e, 1 + e].flatMap((t) => [-0.4, 0.4].map((k) => pipe(on3(side(t, k), y0), on3(side(t, k), y0 + h * 0.82), 0.05, STEEL))),
      ...[0.38, 0.6, 0.82].flatMap((v) => [-0.4, 0.4].map((k) => pipe(on3(side(-e, k), y0 + h * v), on3(side(1 + e, k), y0 + h * v), 0.045, STEEL))),
      ...[-e, 1 + e].flatMap((t) => [0.38, 0.6, 0.82].map((v) => pipe(on3(side(t, -0.4), y0 + h * v), on3(side(t, 0.4), y0 + h * v), 0.04, STEEL))),
      ...[-0.4, 0.4].map((k) => pipe(on3(side(-e, k), y0 + h * 0.38), on3(side(1 + e, k), y0 + h * 0.6), 0.035, STEEL)),
    ]),
  ];
}
const unit = (a: number, b: number, w: number, d: number, y: number, h: number, colour = STEEL): RoofPart[] => nearOnly([slab(a - w / 2, b - d / 2, a + w / 2, b + d / 2, y, y + h, colour), slab(a - w / 2 - 0.02, b - d / 2 + 0.15, a + w / 2 + 0.02, b + d / 2 - 0.15, y + h * 0.35, y + h * 0.8, IRON)]);
const boulder = (a: number, b: number, w: number, d: number, h: number, colour: string): RoofPart => ({ type: 'crystal', colour, corners: [
  [-0.46, -0.3, 0], [0.4, -0.44, 0], [0.5, 0.3, 0], [-0.26, 0.48, 0], [-0.5, 0.02, 0.45], [-0.3, -0.36, 0.72], [0.2, -0.45, 0.6], [0.48, -0.08, 0.5], [0.3, 0.36, 0.66], [-0.22, 0.4, 0.55], [-0.18, -0.12, 1], [0.2, -0.06, 0.94], [0.08, 0.2, 0.9]].map(([x, z, y]) => on3([a + x! * w, b + z! * d], y! * h)) });
const bollard = (a: number, b: number, h = 1.1): RoofPart => pipe(on3([a, b], 0), on3([a, b], h), 0.08, POLE, 6);
const lamp = (F: Face, s: number, y: number): RoofPart[] => nearOnly([bar(F, s - 0.12, s + 0.12, y - 0.1, y + 0.1, 0.3, IRON)]);

const row = (n: number, mid: number, pitch: number): number[] => range(n).map((i) => mid + (i - (n - 1) / 2) * pitch);
const SMALL = { w: 1.19, h: 2, rise: 3.65, round: 1.42, eye: 14.25 } as const;
const front = (at: AB, base: number, sill: number, pitch: number): FacadeRule[] => [
  { walls: [ab(...at)], window: { shape: 'rect', width: SMALL.w, height: SMALL.h, spacing: pitch, margin: 0.15 }, firstSill: sill - base, floorHeight: SMALL.rise, rows: 2, datum: 'base' },
  { walls: [ab(...at)], window: { shape: 'round', width: SMALL.round, height: SMALL.round, spacing: pitch, margin: 0.15 }, firstSill: SMALL.eye - SMALL.round / 2 - base, floorHeight: 6, rows: 1, datum: 'base', add: true },
];
function dressed(L: Line, u0: number, u1: number, y0: number, sill: number, top: number, at: readonly number[]): RoofPart[] {
  const us = [...at].sort((p, q) => p - q), field = SMALL.eye - 1, brickOn = (p: number, q: number, y: number, z: number): RoofPart => on(L, p, q, y, z, BUFF, 0.02, 0.05, { surface: 'brick', closed: false });
  const out: RoofPart[] = us.flatMap((u, i) => (i % 2 === 1 && i + 1 < us.length ? [brickOn((u + us[i + 1]!) / 2 - 0.45, (u + us[i + 1]!) / 2 + 0.45, y0 + 0.4, field)] : []));
  out.push(...skin(L, u0, u1, field, [{ to: top, colour: BUFF, surface: 'brick', out: 0.02 }], us.map((u) => ({ u0: u - 0.98, u1: u + 0.98, y0: field, y1: field + 2 })), 0.03));
  for (const u of us) {
    const F = frame(L, u - 1, u + 1), r = SMALL.round / 2 + 0.02, h = 1.0, oct = (k: number): readonly [number, number] => { const t = (k * Math.PI) / 4; return [1 + r * Math.cos(t), SMALL.eye + r * Math.sin(t)]; }, box = (k: number): readonly [number, number] => { const t = (k * Math.PI) / 4, m = Math.max(Math.abs(Math.cos(t)), Math.abs(Math.sin(t))); return [1 + (h * Math.cos(t)) / m, SMALL.eye + (h * Math.sin(t)) / m]; };
    out.push(...nearOnly([...range(8).map((k) => F.solid([oct(k), box(k), box(k + 1), oct(k + 1)], -0.02, 0.04, CONCRETE)), bar(F, 0.9, 1.1, field - 0.22, field, 0.24, CONCRETE)]));
    for (const k of [0, 1]) out.push(...ledge(L, u - SMALL.w / 2 - 0.06, u + SMALL.w / 2 + 0.06, sill + k * SMALL.rise - 0.1, sill + k * SMALL.rise, CONCRETE, 0.1));
  }
  for (const y of [y0 + 0.05, sill + SMALL.rise - 0.75, 15.9]) out.push(...ledge(L, u0, u1, y, y + 0.06, YELLOW, 0.05));
  return out;
}

function niches(L: Line, u0: number, u1: number, at: readonly number[], blank: (i: number) => boolean, arches: boolean): RoofPart[] {
  const sill = arches ? 1.8 : 1.4, head = arches ? 4.6 : 4.3, set = 0.06 - NICHE, holes: Hole[] = [], glass: StripWindow[] = [], fine: RoofPart[] = [];
  at.forEach((u, i) => {
    if (!blank(i)) {
      const w = 2.36, g = 1.5, c = u - 0.22, F = frame(L, u - w / 2, u + w / 2);
      holes.push({ u0: u - w / 2, u1: u + w / 2, y0: sill, y1: head });
      glass.push(...panes(L, c - g / 2, c + g / 2, sill, head, [1], PANES[(i * 3 + 1) % 7], set));
      const p = (s: number, t: number): AB => { const q = L.at(u - w / 2 + s, t); return q; }, l = c - g / 2 - (u - w / 2), r = l + g;
      fine.push(prism([p(0, 0), p(l, set), p(0, set)], sill, head, BUFF), prism([p(w, 0), p(w, set), p(r, set)], sill, head, BUFF), bar(F, -0.06, w + 0.06, sill - 0.14, sill, 0.12, CONCRETE), slab(0, 0, 0.001, 0.001, 0, 0.001, BUFF));
      fine.pop();
    }
    if (arches) {
      const r = 0.62, F = frame(L, u - 1, u + 1), arc = (k: number): readonly [number, number] => { const t = (k * Math.PI) / 4; return [1 + r * Math.cos(t), 0.04 + r * Math.sin(t)]; }, box = ([[1.95, 0.04], [1.95, 1.2], [1, 1.2], [0.05, 1.2], [0.05, 0.04]] as const);
      holes.push({ u0: u - r, u1: u + r, y0: 0.04, y1: 0.04 + r });
      glass.push(...panes(L, u - r, u + r, 0.04, 0.04 + r, [1], SHADE, -0.12));
      fine.push(...range(4).map((k) => F.solid([arc(k), box[k]!, box[k + 1]!, arc(k + 1)], -0.05, 0.06, CONCRETE)), bar(F, 0.94, 1.06, 1.0, 1.2, 0.16, CONCRETE));
    } else fine.push(bar(frame(L, u - 1, u + 1), 0.1, 1.9, 0, 0.35, 0.1, CONCRETE));
  });
  return [...skin(L, u0, u1, 0, [{ to: 4.6, colour: YELLOW, surface: 'stone', out: 0.03 }, { to: FIRST + 0.05, colour: CONCRETE, out: 0.05 }], holes, NICHE + 0.05), strip(glass, { deep: 0.08 }), ...nearOnly(fine)];
}

const HURON = { s: row(22, 42.47, 2.95).map(hs), n: row(21, -38.61, 3).map(hn) } as const;
function gable(L: Line, u0: number, u1: number, y: number, top: number, left: number, right: number, colour: string, deep = 0.9): RoofPart[] {
  const F = frame(L, u0, u1), w = F.length;
  return [F.solid([[0, y], [w, y], [w - right, top], [left, top]], -deep, 0, colour), ...([[[0, y], [left, top]], [[left, top], [w - right, top]], [[w - right, top], [w, y]]] as const).map(([p, q]) => F.solid([p, q, [q[0], q[1] + 0.16], [p[0], p[1] + 0.16]], -deep - 0.05, 0.07, WHITE))];
}
const small = (L: Line, places: readonly (readonly [u: number, y: number])[], w: number, h: number): RoofPart[] => [strip(places.map(([u, y], i) => panes(L, u - w / 2, u + w / 2, y, y + h, [1], PANES[i % 7], 0.03)[0]!), { deep: 0.06, colour: IRON }), ...places.flatMap(([u, y]) => ledge(L, u - w / 2 - 0.05, u + w / 2 + 0.05, y - 0.1, y, LINTEL, 0.1))];

function huron(): RoofPart[] {
  const G = HURON_S.bends[0]!, gn = HURON_N.bends[1]!, nl = HURON_N.length, deck = DECK.huronS;
  const stair = line([[29.4, S_TOP], [29.4, BAY.s]]), sl = stair.length;
  return [
    ...dressed(HURON_S, G, HURON_S.length, FIRST + 0.05, 6.4, DECK.huronS, HURON.s), ...niches(HURON_S, 0.001, HURON_S.length, HURON.s, (i) => [4, 9, 15].includes(i), true),
    ...dressed(HURON_N, 0, gn, FIRST + 0.05, 6.4, DECK.huronN, HURON.n), ...niches(HURON_N, 0, nl, HURON.n, (i) => i === 12, false),
    coping(HURON_S, G - 0.4, HURON_S.length, deck, 0.4, 0.45), coping(HURON_N, 0, gn + 0.4, DECK.huronN, 0.4, 0.45),
    ...gable(HURON_S, 0, G, deck, 20.6, 2.6, 3.3, BUFF), ...gable(HURON_N, gn, nl, DECK.huronN, 20.7, 3.3, 2.7, BUFF),
    on(HURON_S, 0, G, 5.6, deck, BUFF, 0.02, 0.05, { surface: 'brick' }), on(HURON_N, gn, nl, 5.6, DECK.huronN, BUFF, 0.02, 0.05, { surface: 'brick' }),
    ...[8.4, 12, 15.6].flatMap((y) => [...ledge(HURON_S, 0, G, y, y + 0.07, YELLOW, 0.04), ...ledge(HURON_N, gn, nl, y, y + 0.07, YELLOW, 0.04)]),
    ...small(HURON_S, [5.6, 8.8, 12.3, 15.4].map((y) => [0.95, y] as const), 0.7, 0.7), ...small(HURON_N, [2.6, 5.9, 9.2, 12.5, 15.7].map((y) => [nl - 0.95, y] as const), 0.8, 0.8),
    post(17.6, 77.3, 30.4, 77.65, 0, 1.85, YELLOW), slab(17.55, 77.25, 30.45, 77.7, 1.85, 1.97, CONCRETE),
    strip([...panes(stair, 0.25, sl - 0.1, 3.75, 9.2, [1, 1, 1, 1], GLASS), ...panes(stair, 0.25, sl - 0.1, 9.55, 16.6, [1, 1, 1, 1], GLASS), ...panes(stair, 0.25, sl - 0.1, 0.1, 3.05, [1, 0.8, 1.1, 1.1, 0.8, 1], SHADE)], { bar: 0.12, deep: 0.14 }),
    ...nearOnly([5.6, 7.4, 11.3, 13.1, 14.9].map((y) => bar(frame(stair, 0.25, sl - 0.1), 0, sl - 0.35, y, y + 0.08, 0.13, FRAME))),
    on(stair, 0, sl + 0.02, 3.05, 3.75, WHITE, 0.5, 0.6), on(stair, 0, sl + 0.02, 9.2, 9.55, TEAL, 0.08, 0.15), coping(stair, 0, sl, 16.6, 1.3, 0.5),
    ...([[14.6, 1.5, 2.2, 1.1, 1.0, '#8f8b84'], [19.4, 1.7, 1.5, 1.2, 0.8, '#a49c90'], [24.8, 1.4, 1.2, 1.0, 0.7, '#6f6c69'], [29.3, 1.8, 2.7, 1.4, 1.15, '#a89f93'], [36.2, 1.5, 1.3, 1.1, 0.75, '#5f5b5a'], [41.1, 1.8, 1.9, 1.2, 0.95, '#8d8378'], [47.5, 1.6, 1.7, 1.3, 0.9, '#9c978f'], [52.0, 1.7, 1.4, 1.0, 0.7, '#77706a'],
      [56.8, 1.6, 2.4, 1.3, 1.0, '#a19587'], [63.2, 1.5, 1.6, 1.2, 0.8, '#84807b'], [68.7, 1.8, 2.0, 1.3, 1.05, '#968c80'], [-13, 1.6, 1.5, 1.1, 0.8, '#8a857d'], [-22.5, 1.5, 1.3, 1.0, 0.65, '#a09a90'], [-41, 1.6, 1.6, 1.1, 0.8, '#7d7873']] as const).map(([b, out, w, d, h, colour]) => boulder(E + out, b, d, w, h, colour)),
  ];
}

function passage(): RoofPart[] {
  const B = line([[29.4, BAY.s], [BAY.e, BAY.s], [BAY.e, BAY.n], [E - 0.1, BAY.n]]), r = BAY.e - 29.4, at = (b: number): number => r + BAY.s - b;
  const rows = [[5.65, 8.7], [9.5, 12.7], [13.3, 16.2]] as const, ws = rows.flatMap(([y0, y1], k) => [{ p: at(2), q: at(-3.8), lights: [1, 1, 1, 1] }, { p: at(-4.5), q: at(BAY.n) + 1.05, lights: [1, 1] }].map((w) => ({ ...w, y0, y1, k })));
  const glass = ws.flatMap((w) => [...panes(B, w.p, w.q, w.y0 + 0.75, w.y1 - 0.62, w.lights, PANES[(w.k * 2 + 3) % 7], -0.2), ...panes(B, w.p, w.q, w.y1 - 0.58, w.y1, w.lights, PANES[(w.k * 2 + 3) % 7], -0.2)]), [n0, n1] = PASS.piersN, [s0, s1] = PASS.piersS;
  const ends = [[PASS.w - 0.03, 16.4], [21.4, 22.9], [30.55, PASS.e]] as const;
  return [
    ...skin(B, 0, B.length, WAY, [{ to: 5.1, colour: CONCRETE, out: 0.03 }, { to: 16.9, colour: YELLOW, surface: 'stone' }], ws.map((w) => ({ u0: w.p, u1: w.q, y0: w.y0, y1: w.y1 }))),
    ...ws.map((w) => on(B, w.p, w.q, w.y0, w.y0 + 0.75, TEAL, -0.13, 0.1, { closed: false })), strip(glass, { bar: 0.09 }), ...ws.flatMap((w) => ledge(B, w.p - 0.05, w.q + 0.05, w.y0 - 0.12, w.y0, CONCRETE, 0.08)), coping(B, 0, B.length, 16.9, 0.35, 0.5),
    ...skin(B, 0, at(PASS.s), 0, [{ to: 1, colour: CONCRETE, out: 0.03 }, { to: WAY, colour: YELLOW, surface: 'stone' }], []), ...skin(B, at(PASS.n), B.length, 0, [{ to: 1, colour: CONCRETE, out: 0.03 }, { to: WAY, colour: YELLOW, surface: 'stone' }], []),
    
    ...([[n0, n1], [s0, s1]] as const).flatMap(([b0, b1]) => [...ends.flatMap(([a0, a1]) => [post(a0, b0, a1, b1, 0.95, WAY, YELLOW), post(a0 - 0.04, b0 - 0.04, a1 + 0.04, b1 + 0.04, 0, 0.98, CONCRETE, 'none')]), ...[[ends[0][1], ends[1][0]], [ends[1][1], ends[2][0]]].map(([a0, a1]) => slab(a0! - 0.02, b0 + 0.06, a1! + 0.02, b1 - 0.06, 3.5, WAY, YELLOW))]),
    ...[17.4, 25.8].flatMap((a) => [bollard(a, n1 + 0.35), bollard(a, s0 - 0.35)]),
    ...nearOnly([24, 28, 19].map((a) => slab(a - 0.3, -1.4, a + 0.3, -1.0, WAY - 0.06, WAY, '#e8e2cf'))),
  ];
}

const RED_ROWS = [[6.2, 8.6], [10.0, 12.5], [13.9, 16.3]] as const;
const redWindows = (at: readonly number[], rows: readonly Range[], w = 2.25): Light[] => rows.flatMap(([y0, y1], k) => at.map((u): Light => ({ at: u, w, y0, y1, top: 0.45, foot: k > 0 ? 0.35 : 0 })));
const redZones = (foot: number, top: number): Zone[] => [stone(foot), brick(top)];
const pinkBands = (L: Line, u0: number, u1: number, rows: readonly Range[], foot: number): RoofPart[] => rows.flatMap(([y0]) => (y0 - 0.5 > foot ? ledge(L, u0, u1, y0 - 0.5, y0 - 0.12, PINK, 0.015) : []));
const redWall = (L: Line, u0: number, u1: number, y0: number, at: readonly number[], rows: readonly Range[], foot: number, top: number, holes: readonly Hole[] = [], w = 2.25): RoofPart[] => {
  const ws = redWindows(at, rows, w);
  return [...skin(L, u0, u1, y0, redZones(foot, top), [...ws.map(hole), ...holes]), ...fill(L, ws), ...sills(L, ws), ...pinkBands(L, u0, u1, rows, foot)];
};
function arcadeGlass(p: AB, q: AB, y0: number, top: number, bay: number): RoofPart[] {
  const L = line([p, q]), n = Math.max(1, Math.round(L.length / bay)), step = L.length / n, holes = range(n).map((i): Hole => ({ u0: i * step + 0.45, u1: (i + 1) * step - 0.45, y0: y0 + 0.45, y1: top - 0.45 }));
  return [...skin(L, 0, L.length, y0, [{ to: top, colour: PINK, surface: 'stone', out: 0.18 }], holes, 0.02), strip(holes.flatMap((h, i) => panes(L, h.u0, h.u1, h.y0, h.y1, [1, 1, 1, 1], i % 3 ? SHADE : GLASS, 0.06)), { deep: 0.08 }), ...nearOnly(holes.map((h) => bar(frame(L, h.u0, h.u1), 0, h.u1 - h.u0, 2.9 + y0 * 0.5, 2.96 + y0 * 0.5, 0.14, FRAME)))];
}

function northCourt(): RoofPart[] {
  const end = RED_W.bends[0]!, len = RED_W.length, at = range(12).map((i) => end - 1.75 - 3.1 * i), far = [end - 50 + 2.6];
  const ws = redWindows([...at, far[0]!].filter((u) => u > RED_START + 1.3), RED_ROWS), eyes = RED_ROWS.slice(0, 3).flatMap(([y]) => [end - 40.4].map((u): Light => ({ at: u, w: 0.9, y0: y + 0.6, y1: y + 1.6, lights: [1] })));
  const nEnd = line([[16, NOTCH], RED_W.at(RED_START)]), low = line([RED_W.at(RED_START - 4), RED_W.at(RED_START)]), curtain = line([[9.95, CURTAIN.b - BACK], [16, CURTAIN.b - BACK]]), cl = curtain.length;
  const piers = range(9).map((k) => -10.6 - 0.55 - 6 * k);
  const pale: (readonly [number, number])[] = [6.05, 9.75, 13.6].flatMap((y) => [-8.1, -5.85, -2.47, -0.18].map((b) => [b + 10.61, y] as const));
  const inner = PORCH.e, door = line([[inner, PORCH.n + 0.06], [inner, PORCH.n + 1.65]]);
  return [
    ...skin(RED_W, RED_START, len, ARCADE, redZones(5.3, 17.5), [...ws, ...eyes].map(hole)), ...pinkBands(RED_W, RED_START, len, RED_ROWS, 5.3), ...fill(RED_W, ws), ...fill(RED_W, eyes, -0.12), ...sills(RED_W, [...ws, ...eyes]), coping(RED_W, RED_START - 0.05, len, 17.5, 0.45), ...ledge(RED_W, end + 0.3, len - 0.2, ARCADE, 4.6, LINTEL, 0.06),
    ...skin(nEnd, 0, nEnd.length, 5, [brick(17.5)], []), on(low, 0, low.length, ARCADE, 5.3, PINK, 0, 0.4, { surface: 'stone' }),
    ...piers.map((b) => { const a = RED_W.at(53.27 + 10.6 + b)[0]; return post(a - 0.02, b - 0.5, a + 1.0, b + 0.5, 0, ARCADE + 0.02, PINK); }), post(13.75, -11.5, 14.89, -10.59, 0, ARCADE + 0.02, PINK),
    ...arcadeGlass([INNER_N, -57.8], [INNER_N, -11.5], 0, ARCADE, 5.8),
    strip(range(5).flatMap((k) => panes(curtain, 0.1, cl - 0.05, 5.3 + k * 3.05, 7.2 + k * 3.05, [1, 1, 1, 1], PANES[(k * 2) % 7])), { deep: 0.12 }), ...range(5).map((k) => on(curtain, 0, cl, 7.2 + k * 3.05, 8.35 + k * 3.05, k % 2 ? '#a9c2b0' : SPANDREL, 0.06, 0.08)), coping(curtain, -0.1, cl + 0.2, 20.35, 0.5),
    on(PALE, 0, PALE.length, ARCADE, 4.45, CONCRETE, 0.05, 0.1), on(PALE, 0, PALE.length, 5.7, 17.5, '#c0b59c', 0.02, 0.05, { surface: 'brick', closed: false }), ...small(PALE, pale, 1.3, 1.25), ...ledge(PALE, 0, PALE.length, 9.0, 9.07, YELLOW, 0.05), ...ledge(PALE, 0, PALE.length, 12.9, 12.97, YELLOW, 0.05), coping(PALE, 0, PALE.length, 17.5, 0.4),
    ...small(PALE, [[15.65, 1.5]], 1.1, 1),
    ...(() => { const y = PORCH.landing, foot = PORCH.n + 1.7; return [
      slab(15.7, PORCH.n + 0.02, inner - 0.02, foot, 0, y, CONCRETE), ...range(5).map((i) => slab(15.7, foot + i * 0.3, inner - 0.02, foot + (i + 1) * 0.3, 0, (y * (5 - i)) / 6, i % 2 ? CONCRETE : '#a29e94')),
      strip(panes(door, 0, 1.5, y, ARCADE - 0.05, [1, 1], SHADE)), ...rail([[15.75, PORCH.n + 0.1], [15.75, foot]], y), ...nearOnly([pipe(on3([15.75, foot], y + 1), on3([15.75, foot + 1.6], 1), 0.03, DARK), pipe(on3([15.75, foot + 1.6], 0), on3([15.75, foot + 1.6], 1), 0.025, DARK), pipe(on3([inner - 0.12, foot], y + 1), on3([inner - 0.12, foot + 1.6], 1), 0.03, DARK)]),
    ]; })(),
    ...(() => { const n = SLANT.length, g: Hole = { u0: 4.4, u1: n - 0.25, y0: ARCADE + 0.4, y1: 16.9 }; return [
      ...skin(SLANT, 0, n, ARCADE, [stone(5.3), brick(17.6)], [g], 0.4), prism([SLANT.at(0, -0.3), SLANT.at(n, -0.3), [10.2, 13.6], [14.9, 12.2]], ARCADE, 17.6, SOFFIT),
      strip(range(4).flatMap((k) => panes(SLANT, g.u0, g.u1, g.y0 + k * 3.1, g.y0 + k * 3.1 + 2.95, [1, 1, 1], PANES[(k * 3) % 7], -0.24)), { deep: 0.12 }), coping(SLANT, -0.1, n + 0.1, 17.6, 0.7, 0.5),
      post(10.35, 9.3, 11.45, 10.4, 0, ARCADE + 0.02, PINK), post(13.7, 8.35, 14.75, 9.4, 0, ARCADE + 0.02, PINK),
    ]; })(),
  ];
}

function library(): RoofPart[] {
  const L = DRUM_WALL, u = drumAt, half = DRUM_WINDOW, at = (deg: number): Light => ({ at: (u(deg + half) + u(deg - half)) / 2, w: u(deg - half) - u(deg + half), y0: 0, y1: 0, lights: [1, 1, 1], flat: true });
  const mids = range(16).map((i) => DRUM_FIRST - i * DRUM_BAY), north = mids.filter((d) => d > -142 && d < -52), south = mids.filter((d) => d > 40 && d < 140), louvred = [-63.9, -86.4, -108.9, -131.4];
  const N: Range = [u(-46), u(-150)].sort((p, q) => p - q) as unknown as Range, S: Range = [u(157), u(27)], W: Range = [u(-150), L.length], W2: Range = [0, u(157)], E2: Range = [u(27), u(-46)];
  const rows: Range[] = [[6.4, 8.5], [10.3, 12.4]], ws = (ds: readonly number[]): Light[] => rows.flatMap(([y0, y1]) => ds.map((d) => ({ ...at(d), y0, y1 }))), vents = louvred.map((d) => ({ ...at(d), y0: 14.3, y1: 16.9 }));
  const zones: Zone[] = [stone(5.2), brick(20.3)], inner = line(range(25).map((i) => drum(24 + (i * 132) / 24, -0.75)));
  const arches: Hole[] = [-131, -108.9, -86.4, -64].map((d) => ({ u0: u(d + 8.3), u1: u(d - 8.3), y0: 0, y1: ARCADE - 0.2 }));
  return [
    ...skin(L, N[0], N[1], 0, zones, [...ws(north).map(hole), ...vents.map(hole), ...arches]), ...skin(L, S[0], S[1], 0, zones, ws(south).map(hole)), ...skin(L, W[0], W[1], 9.2, [brick(20.3)], []), ...skin(L, W2[0], W2[1], 9.2, [brick(20.3)], []), ...skin(L, E2[0], E2[1], 17, [brick(20.3)], []),
    ...fill(L, [...ws(north), ...ws(south)]), ...ledge(L, N[0], N[1], ARCADE - 0.2, ARCADE + 0.12, LINTEL, 0.06), ...[8.7, 9.3, 12.6, 13.4, 18.4].flatMap((y) => [N, S].flatMap(([p, q]) => ledge(L, p, q, y, y + 0.09, LINTEL, 0.02))), ...sills(L, [...ws(north), ...ws(south), ...vents], false),
    ...vents.map((v) => on(L, v.at - v.w / 2, v.at + v.w / 2, v.y0, v.y1, IRON, -0.24, 0.1)), ...vents.flatMap((v) => range(9).flatMap((k) => ledge(L, v.at - v.w / 2, v.at + v.w / 2, v.y0 + 0.1 + k * 0.29, v.y0 + 0.2 + k * 0.29, STEEL, -0.14))), ...vents.flatMap((v) => [-0.5, -1 / 6, 1 / 6, 0.5].flatMap((k) => ledge(L, v.at + k * v.w - 0.04, v.at + k * v.w + 0.04, v.y0, v.y1, WHITE, -0.1))),
    coping(L, 0, L.length, 20.3, 0.35, 0.7), course(inner.cut(0, inner.length), 12.5, 20.35, 0.2, BRICK, { surface: 'brick', closed: false }),
    course([[8.9, DRUM.cut + 0.02], [-10.9, DRUM.cut + 0.02]].map((p) => p as unknown as AB).reverse(), 12.5, 20.35, 0.3, BRICK, { surface: 'brick' }), slab(-10.6, DRUM.cut - 0.55, 8.6, DRUM.cut + 0.08, 20.3, 20.65, WHITE),
    ...glasshouse([on3([-4.6, DRUM.cut + 0.3], 12.5), on3([-4.6, DRUM.cut + 0.3], 17.4), on3([2.6, DRUM.cut + 0.3], 17.4), on3([2.6, DRUM.cut + 0.3], 12.5)], [on3([-4.6, 31.6], 12.5), on3([-4.6, 31.6], 16.2), on3([2.6, 31.6], 16.2), on3([2.6, 31.6], 12.5)], [{ face: 1, up: 4 }], 4),
    ...unit(-2.4, 11.5, 1, 1, DECK.drum, 0.9), ...unit(-10, 21, 0.9, 1.2, DECK.drum, 1),
    ...arches.flatMap((h) => rail([L.at(h.u0, -0.2), L.at((h.u0 + h.u1) / 2, -0.2), L.at(h.u1, -0.2)], 0, DARK)),
  ];
}

function reading(): RoofPart[] {
  const top = 9.8, big: Light = { at: 7.0, w: 3.05, y0: 1.5, y1: 4.5, lights: [1, 1], glass: SHADE }, eye: Light = { at: 2.75, w: 1.7, y0: 6.2, y1: 8.1, lights: [1] }, door: Light = { at: 0.95, w: 1.5, y0: 0.05, y1: 3.2, lights: [1, 1], glass: SHADE };
  const west: Light[] = [2, 5.4].map((u) => ({ at: u, w: 1.5, y0: 5.6, y1: 7.6, lights: [1] })), west0: Light = { at: 3.8, w: 3.4, y0: 1.5, y1: 4.2, lights: [1, 1, 1], glass: SHADE };
  const zones = [stone(1.1), brick(top)], G = GLASS_BAY, b1 = G.bends[0]!, b2 = G.bends[1]!, F = frame(G, b1, b2), wall0 = line([[-20.34, 10.48], [-9.9, 10.42]]);
  const linkN = line([LINK[1]!, LINK[0]!]), linkS = line([LINK[3]!, LINK[2]!]), linkW = line([LINK[0]!, LINK[3]!]);
  const court = range(8).map((i) => 2.9 + i * 4.85), foot: AB[] = [[-29.3, 22.5], [-21.9, 22.5]], along = (p: AB, t: number): AB => [p[0] + 8.7 * t, p[1] + 42 * t], tail = [along(foot[0]!, 0.995), along(foot[1]!, 0.95)], ridge = [[-26.1, 22.5] as AB, along([-26.1, 22.5], 1)];
  const slope = (p: AB, q: AB, r: AB, s: AB): CrystalPoint[] => outward([on3(p, top - 0.2), on3(q, top - 0.2), on3(s, 14.3), on3(r, 14.3)], on3([-22, 43], 10));
  const text = 'EARTH SCIENCES CENTRE', size = 0.22;
  return [
    ...skin(LIB_W, 0, LIB_W.length, 0, zones, [...west, west0].map(hole)), ...fill(LIB_W, [...west, west0]), ...sills(LIB_W, [...west, west0]), ...skin(LIB_E, 0, LIB_E.length, 0, zones, [big, eye, door].map(hole)), ...fill(LIB_E, [big, eye, door]), ...sills(LIB_E, [big, eye]),
    ...[LIB_W, LIB_E].flatMap((L) => [...[4.9, 5.4, 8.6].flatMap((y) => ledge(L, 0, L.length, y, y + 0.09, LINTEL, 0.02)), coping(L, 0, L.length, top, 0.3, 0.5)]), course(wall0.cut(0, wall0.length), 4.6, top, 0.05, BRICK, { surface: 'brick', closed: false }),
    strip([...panes(G, 0.05, b1, 0.6, 9.4, [1], GLASS), ...panes(G, b2, G.length - 0.05, 0.6, 9.4, [1], GLASS), ...range(4).flatMap((k) => panes(G, b1 + 2.75, b2 - 0.1, 0.6 + k * 2.2, 2.7 + k * 2.2, [1, 1], PANES[(k * 3 + 1) % 7])), ...range(3).flatMap((k) => panes(G, b1 + 0.1, b1 + 2.65, 2.8 + k * 2.2, 4.9 + k * 2.2, [1, 1], PANES[(k * 2 + 3) % 7])), ...panes(G, b1 + 0.3, b1 + 2.35, 0.04, 2.35, [1, 1], SHADE)], { bar: 0.12, deep: 0.13, colour: WHITE }),
    on(G, 0, G.length, 0, 0.6, CONCRETE, 0.04, 0.2, { closed: false }), on(G, 0, G.length, 9.4, 10.1, WHITE, 0.1, 0.5),
    bar(F, 0.02, 0.3, 0, 3.0, 0.75, WHITE), bar(F, 2.36, 2.65, 0, 3.0, 0.75, WHITE), bar(F, 0.02, 2.65, 2.6, 3.05, 0.75, WHITE),
    ...nearOnly(lettering(frame(LIB_E, 0, LIB_E.length), 7.0 - textWidth(text, size) / 2, 5.02, size, text, '#e3dfd4', { bold: 0.22, deep: 0.05 })),
    post(-19.6, 7.5, -11.2, 8.0, 0, 0.6, BRICK, 'brick'), slab(-19.65, 7.45, -11.15, 8.05, 0.6, 0.68, CONCRETE), ...rail([[-19.4, 7.75], [-11.4, 7.75]], 0.68),
    ...([linkN, linkS] as const).map((L) => on(L, 0, L.length, top - 0.5, 13.2, BRICK, 0.02, 0.06, { surface: 'brick' })), strip([linkN, linkS].flatMap((L) => panes(L, 2.5, L.length - 2.8, 10.9, 12.3, [1, 1, 1, 1, 1, 1], SHADE, 0.05))), ...[linkN, linkS, linkW].map((L) => coping(L, -0.05, L.length + 0.05, 13.2, 0.35, 0.45)),
    { type: 'crystal', colour: SEAM, corners: [...[...foot, ...tail].map((p) => on3(p, top - 0.45)), ...ridge.map((p) => on3(p, 14.3))] }, lines([slope(foot[0]!, tail[0]!, ridge[0]!, ridge[1]!)], 'ribs', 0.42, 0.05, '#b4bab8', 0.03), lines([slope(foot[1]!, tail[1]!, ridge[0]!, ridge[1]!)], 'ribs', 0.42, 0.05, '#7f8d97', 0.03),
    ...(() => { const s = slope(foot[1]!, tail[1]!, ridge[0]!, ridge[1]!), q = on3([-10, 45], 18), away = (p: CrystalPoint): CrystalPoint => [p[0] + (q[0] - p[0]) * 0.002, p[1] + 0.02, p[2] + (q[2] - p[2]) * 0.002]; return [{ type: 'crystal' as const, colour: BLUE, corners: [...s.map(away), ...s] }]; })(),
    ...skin(LANE, 0, LANE.length, 0.9, [{ to: DECK.library, colour: BRICK, surface: 'brick', out: 0.02 }], range(15).map((i): Hole => { const u = 9.0 + 0.1 + 17.77 + (i - 7) * 2.05; return { u0: u - 0.36, u1: u + 0.36, y0: 7.1, y1: 8.1 }; }), 0.04), coping(LANE, 0, LANE.length, DECK.library, 0.4, 0.5), ...skin(LANE, 0, LANE.length, 0, [{ to: 0.9, colour: CONCRETE, out: 0.04 }], [{ u0: 13.2, u1: 16.4, y0: 0, y1: 0.9 }, { u0: 32, u1: 33.3, y0: 0, y1: 0.9 }], 0.05),
    ...(() => { const D = frame(LANE, 13.2, 16.4), g = frame(LANE, 32, 33.3); return [bar(D, 0, 3.2, 0, 3.2, 0.05, SHUTTER), bar(g, 0, 1.3, 0, 2.3, 0.06, IRON)]; })(), prism([LANE.at(27, 0.02), LANE.at(29.6, 0.02), LANE.at(29.6, -1.8), LANE.at(27, -1.8)], 9.2, 12.4, LINTEL), prism([LANE.at(27, 0.5), LANE.at(29.6, 0.5), LANE.at(29.6, -0.1), LANE.at(27, -0.1)], 5, 12.4, LINTEL),
    on(line(SHARED), 0, 22.6, DECK.library - 0.05, DECK.library + 0.35, WHITE, -0.04, 0.35),
    ...(() => { const ws = court.flatMap((c): Light[] => [{ at: c, w: 3.4, y0: 1.1, y1: 3.9, lights: [1, 1, 1] }, { at: c, w: 3.4, y0: 5.4, y1: 8.1, lights: [1, 1, 1], top: 0.45 }]); return [...skin(COURT_W, 0, COURT_W.length, 0, redZones(4.6, 9.6), ws.map(hole), 0.4), ...fill(COURT_W, ws), ...sills(COURT_W, ws), coping(COURT_W, 0, COURT_W.length, 9.6, 0.3)]; })(),
    ...unit(-31.5, 28.5, 1.6, 0.9, DECK.library, 0.9), ...unit(-32.9, 30, 1.2, 1.2, DECK.library, 1),
  ];
}

function innerCourt(): RoofPart[] {
  const len = COURT_E.length, y = ENTRY.floor, piers = range(7).map((k) => 26.9 + k * 6.05), cs = COURT_S, deck = DECK.huronS, w = cs.bends[0]!;
  return [
    prism([[10.05 + 0.1, 26.25], [INNER_S + 0.1, 26.25], [INNER_S + 0.1, 63.85], [9.95, 63.7]], ARCADE + y * 0.3, deck, SOFFIT), prism([[10.1, 26.25], [INNER_S + 0.1, 26.25], [INNER_S + 0.1, 63.8], [9.9, 63.8]], deck, deck + 0.03, ROOF),
    ...redWall(COURT_E, 0, len, ARCADE + 0.1, range(12).map((i) => 1.75 + 3.1 * i), RED_ROWS, 5.3, deck), coping(COURT_E, 0, len, deck, 0.4),
    ...piers.map((b) => post(9.8, b - 0.5, 10.75, b + 0.5, y, ARCADE + 0.25, PINK)), on(COURT_E, 0, len, 0, y + 0.02, PINK, 0.04, 0.5, { surface: 'stone' }), ...piers.slice(1).flatMap((b, i) => rail([[9.98, piers[i]! + 0.55], [9.98, b - 0.55]], y)),
    ...arcadeGlass([INNER_S, 26.6], [INNER_S, 63.4], y, ARCADE + 0.2, 6), on(line([[INNER_S, 14.2], [INNER_S, 26.6]]), 0, 12.4, 0, ARCADE, PINK, 0.03, 0.08, { surface: 'stone' }), prism([[9.4, 13.5], [INNER_S + 0.1, 12.6], [INNER_S + 0.1, 26.3], [10.0, 26.3]], ARCADE + 0.3, 5, SOFFIT),
    ...redWall(cs, 0, w, 0, [2, 5.15, 8.3, 11.45], [[1.2, 3.6], ...RED_ROWS.map(([p, q]) => [p, q] as const)], 4.6, 16.9), ...redWall(cs, w + 0.68, cs.length, 0, [w + 3.5, w + 6.6], RED_ROWS, 4.6, 16.4), coping(cs, 0, w, 16.9, 0.35), coping(cs, w, cs.length, 16.4, 0.35),
    prism([[ENTRY.w - 0.12, 63.7], [ENTRY.e + 0.2, 63.7], [ENTRY.e + 0.2, 79.7], [ENTRY.w - 0.12, 79.7]], ENTRY.top, DECK.red, SOFFIT), prism([[ENTRY.w - 0.12, 63.7], [ENTRY.e + 0.2, 63.7], [ENTRY.e + 0.2, 79.7], [ENTRY.w - 0.12, 79.7]], DECK.red, DECK.red + 0.03, ROOF),
    ...([[[ENTRY.w - 0.1, 64.2], [ENTRY.w - 0.1, 79.7]].reverse(), [[ENTRY.e + 0.1, 64.2], [ENTRY.e + 0.1, 79.7]]] as unknown as AB[][]).map((p) => on(line([...p].reverse() as AB[]), 0, 15.5, 0, ENTRY.top, PINK, 0.08, 0.1, { surface: 'stone' })),
    ...range(STEPS.count).flatMap((i) => { const h = y - 0.15 * (i + 1); return [slab(ENTRY.w - 0.02, STEPS.s - 0.02, ENTRY.e + 0.02, STEPS.s + (i + 1) * STEPS.tread, 0, h, i % 2 ? CONCRETE : '#a09c92'), slab(10.05, STEPS.n - (i + 1) * STEPS.tread, INNER_S, STEPS.n + 0.02, 0, h, i % 2 ? CONCRETE : '#a09c92')]; }),
    slab(9.9, STEPS.n, INNER_S, 63.8, y - 0.02, y + 0.01, '#8d7f78'), slab(ENTRY.w, 63.8, ENTRY.e, STEPS.s, y - 0.02, y + 0.01, '#8d7f78'), ...nearOnly([ENTRY.w + 0.1, ENTRY.e - 0.1].flatMap((a) => [pipe(on3([a, STEPS.s - 0.3], y + 0.95), on3([a, STEPS.s + 1.4], 0.95), 0.03, DARK), pipe(on3([a, STEPS.s + 1.4], 0), on3([a, STEPS.s + 1.4], 0.95), 0.025, DARK)])),
  ];
}

function ursula(): RoofPart[] {
  const L = URSULA, west = L.bends[0]!, mid = uf(RED_WEST), east = L.bends[1]!, u = uf, G = frame(L, west, east), s = (a: number): number => u(a) - west;
  const cols = [1.55, 4.4, 7.25, 10.1, 13.0], rows = [[6.45, 8.5], [9.45, 12.05], [13.1, 15.7]] as const, red: Light[] = rows.flatMap(([y0, y1], k) => cols.map((a): Light => ({ at: u(a), w: 1.95, y0, y1, top: 0.5, foot: k > 0 ? 0.42 : 0, lights: [1], glass: k === 1 ? BLIND : GLASS })));
  const garages: Hole[] = [[0.75, 3.75], [5.1, 8.25]].map(([p, q]) => ({ u0: u(p!), u1: u(q!), y0: 0, y1: 4.75 })), entry: Hole = { u0: u(ENTRY.w), u1: u(ENTRY.e), y0: 0, y1: ENTRY.top };
  const pale: Light[] = [...[[13.3, 15.2], [9.75, 11.7]].flatMap(([y0, y1]) => [-18.9, -13.85].map((a): Light => ({ at: u(a), w: 1.85, y0: y0!, y1: y1!, lights: [1], top: 0.4 }))), ...[[13.3, 15.3], [9.8, 11.8], [6.3, 8.3]].map(([y0, y1]): Light => ({ at: u(-5.65), w: 1.55, y0: y0!, y1: y1!, lights: [1], top: 0.5 })),
    { at: u(-9.8), w: 2.2, y0: 2.55, y1: 4.65, lights: [1, 1, 1], glass: SHADE }, { at: u(-5.65), w: 1.6, y0: 2.5, y1: 4.6, lights: [1, 1], glass: SHADE }];
  const slot: Hole = { u0: u(-10.9), u1: u(-8.7), y0: 5.4, y1: 16.1 }, big: Hole = { u0: u(-19.8), u1: u(-12.5), y0: 5.0, y1: 7.5 }, roller: Hole = { u0: u(-17.8), u1: u(-14.7), y0: 0, y1: 3.9 }, little: Hole = { u0: u(-10.85), u1: u(-8.75), y0: 0, y1: 2.2 };
  const back = 0.07 - BACK, shutter = (h: Hole, colour: string, pitch = 0.22): RoofPart[] => { const F = frame(L, h.u0, h.u1, back), l = h.u1 - h.u0; return [bar(F, 0, l, h.y0, h.y1, 0.06, colour), ...nearOnly(range(Math.floor((h.y1 - h.y0) / pitch)).map((k) => bar(F, 0.05, l - 0.05, h.y0 + (k + 0.9) * pitch, h.y0 + (k + 0.9) * pitch + 0.035, 0.085, IRON)))]; };
  const disc = (a: number, y: number, r: number, colour = IRON, out = 0.35, k = 10): RoofPart => G.solid(range(k).map((i) => [s(a) + r * Math.cos((2 * Math.PI * i) / k), y + r * Math.sin((2 * Math.PI * i) / k)] as const), 0.05, out, colour);
  const arc = (a: number, side: 1 | -1): RoofPart[] => range(4).map((i) => { const p = (k: number, r: number): readonly [number, number] => { const t = -0.35 + k * 0.3; return [s(a) + side * r * Math.cos(t) - side * 2.6, 2.6 + r * Math.sin(t)]; }; return G.solid([p(i, 3.0), p(i + 1, 3.0), p(i + 1, 3.6), p(i, 3.6)], 0.02, 0.5, SHUTTER); });
  const shovel = (a: number): RoofPart[] => [G.solid([[s(a) - 0.16, 3.3], [s(a) + 0.16, 3.3], [s(a) + 0.2, 3.8], [s(a), 4.0], [s(a) - 0.2, 3.8]], 0.05, 0.1, IRON), bar(G, s(a) - 0.025, s(a) + 0.025, 1.8, 3.4, 0.11, IRON, 0.05)];
  const strips = panes(L, slot.u0, slot.u1, slot.y0, slot.y1, [1, 1], undefined, -0.2), pinks = rows.flatMap(([y0], k) => [-0.35, 2.97, 5.82, 8.67, 11.55].flatMap((a) => nearOnly([bar(G, s(a) - 0.42, s(a) + 0.42, y0 - 0.55, y0 - 0.08, 0.035, PINK), ...(k ? [bar(G, s(a) - 0.42, s(a) + 0.42, y0 - 0.95 - 0.35, y0 - 0.95, 0.035, PINK)] : [])])));
  const slotLine = line([[14.72, 72.24], [16.8, 72.2]]), eyes = [[3.2, 13.6, 0.75], [7.9, 13.9, 0.5], [5.4, 9.6, 0.62], [9.6, 9.9, 0.42]] as const, W = frame(L, 0, west);
  return [
    ...skin(L, mid, L.length, 0, redZones(5.3, 17), [...red.map(hole), ...garages, entry]), ...fill(L, red), ...sills(L, red), ...pinks, coping(L, mid - 0.1, L.length, 17, 0.3), ...[...garages, entry].flatMap((h) => ledge(L, h.u0 - 0.3, h.u1 + 0.3, h.y1, h.y1 + 0.35, LINTEL, 0.09)),
    ...shutter(garages[0]!, '#b5ad99', 0.3), ...shutter(garages[1]!, '#d3d4d0', 0.6), ...nearOnly([bar(G, s(-3.4), s(-2.2), 0, 2.2, 0.06, '#b9bcb9'), bar(G, s(8.55), s(9.85), 0.75, 2.15, 0.08, '#24427c'), bar(G, s(8.75), s(9.6), 2.3, 3.4, 0.08, WHITE), bar(G, s(8.7), s(9.7), 1.75, 1.87, 0.1, WHITE), bar(G, s(8.7), s(9.45), 1.45, 1.53, 0.1, WHITE)]),
    ...skin(L, 0, mid, 0, [{ to: 2.6, colour: STUCCO, surface: 'stone', out: 0.02 }, { to: 16.5, colour: STUCCO, surface: 'stucco' }], [...pale.map(hole), slot, big, roller, little]), ...fill(L, pale), ...sills(L, pale, false), coping(L, 0, mid, 16.5, 0.3), ...[4.95, 8.6, 12.4].flatMap((y) => ledge(L, 0, mid, y, y + 0.05, '#8e8160', 0.015)),
    strip(strips, { deep: 0.1, colour: WHITE }), ...range(4).map((k) => on(L, slot.u0, slot.u1, 7.4 + k * 2.55, 8.3 + k * 2.55, '#86aa98', -0.12, 0.08)), ...shutter(big, SHUTTER, 0.16), ...shutter(roller, SHUTTER, 0.16), ...shutter(little, '#d5d6d1', 0.5),
    G.solid([[s(-20.4), 7.5], [s(-12.0), 7.5], [s(-12.0), 8.3], [s(-20.4), 8.3]], -0.02, 0.05, IRON), { type: 'crystal', colour: SHUTTER, corners: [[s(-20.4), 0.03, 8.35], [s(-12), 0.03, 8.35], [s(-20.4), 0.03, 7.65], [s(-12), 0.03, 7.65], [s(-20.4), 1.15, 7.6], [s(-12), 1.15, 7.6], [s(-20.4), 1.15, 7.75], [s(-12), 1.15, 7.75]].map(([p, t, y]) => G.at3(p!, t!, y!)) },
    ...arc(-14.2, 1), ...arc(-18.3, -1), ...nearOnly([disc(-16.4, 12.0, 0.95), disc(-19.9, 9.1, 0.42), disc(-12.8, 9.3, 0.48), disc(-12.4, 5.1, 0.25), disc(-20.6, 4.9, 0.25), pipe(G.at3(s(-16.9), 0.45, 9.1), G.at3(s(-15.9), 0.45, 15), 0.05, IRON), ...shovel(-11.6), ...shovel(-4.6), bar(G, s(-7.95), s(-6.75), 3.0, 4.1, 0.5, IRON), bar(G, s(-7.65), s(-7.05), 2.6, 3.0, 0.35, IRON), disc(-4.75, 0.1, 0.02),
      bar(G, s(-7.7), s(-6.8), 0, 2.15, 0.06, '#8f8f88'), disc(-7.25, 1.6, 0.17, DARK, 0.09), bar(G, s(-13.35), s(-12.5), 0, 2.05, 0.07, '#5b7d97'), bar(G, s(-12.1), s(-11.0), 0, 1.9, 0.05, GREY), bar(G, s(-8.6), s(-8.0), 0, 1.9, 0.05, GREY), bar(G, s(-6.6), s(-4.2), 0, 2.0, 0.05, GREY), bar(G, s(-7.8), s(-6.6), 15.2, 16.1, 0.12, WHITE)]),
    ...eyes.map(([p, y, r]): RoofPart => ({ ...W.solid(range(10).map((i) => [p + r * Math.cos((Math.PI * i) / 5), y + r * Math.sin((Math.PI * i) / 5)] as const), -0.05, 0.05, WHITE), glass: SHADE, bands: [{ from: W.at3(p, 0.05, y - r), to: W.at3(p, 0.05, y + r), width: 2 * r - 0.14 }] })),
    strip(range(5).flatMap((k) => panes(slotLine, 0.05, slotLine.length - 0.05, 0.3 + k * 3.3, 3.0 + k * 3.3, [1, 1], PANES[(k * 3) % 7])), { deep: 0.1, colour: TEAL }), ...range(5).map((k) => on(slotLine, 0, slotLine.length, 3.0 + k * 3.3, 3.6 + k * 3.3, SPANDREL, 0.05, 0.08)),
    ...[-0.35, 4.4, 8.6].map((a) => bollard(a, 81.0)), boulder(-15.6, 81.6, 1.5, 1.1, 1.0, '#6d6f70'), boulder(-7.6, 81.8, 1.1, 0.9, 0.7, '#8b8983'), boulder(-2.4, 81.6, 2.1, 1.3, 0.9, '#7b7a77'), boulder(9.4, 81.5, 1.6, 1.1, 0.95, '#66655f'),
  ];
}

function arm(): RoofPart[] {
  const at = range(ARM_BAYS).map((i) => ARM0 + (i + 0.5) * ARM_BAY), rows: Range[] = [[1.0, 3.8], [5.9, 8.2], [9.5, 11.9], [13.3, 15.6]], glassTop = 21.9, eave = 19.3, foot = DECK.terrace;
  const section = (g: (typeof ARM_GLASS)[number]): CrystalPoint[] => [on3(g.foot, foot), on3(g.foot, eave), on3(g.ridge, glassTop), on3(g.back, 20.2), on3(g.back, foot)];
  const facet = (i: number): Line => { const p = (k: number): AB => [TOWER.a + TOWER.r * Math.cos((k * Math.PI) / 10), TOWER.b + TOWER.r * Math.sin((k * Math.PI) / 10)]; return line([p(i), p(i - 1)]); };
  const wells = rect(-32.8, -73.6, -29.2, -70.9);
  return [
    ...redWall(ARM, 0, ARM.length, 0, at, rows, 4.6, foot, [], 2.35), coping(ARM, 0, ARM.length, foot, 0.4, 0.5),
    ...ARM_GLASS.slice(1).flatMap((g, i) => glasshouse(section(ARM_GLASS[i]!), section(g), [{ face: 0 }, { face: 1 }, { face: 2 }], 3, { pitch: 0.98, ends: i === 0 ? [0] : i === ARM_GLASS.length - 2 ? [1] : [] })),
    prism([[5.9, -66.2], [9.9, -66.2], [9.9, -64.3], [6.5, -64.3]], DECK.arm, 21.4, BRICK), slab(-32.9, -73.7, -29.1, -70.8, DECK.arm, DECK.arm + 0.5, WHITE), prism(wells, DECK.arm + 0.5, DECK.arm + 0.52, IRON),
    strip([15, 17, 19].flatMap((i) => range(4).flatMap((k) => panes(facet(i), 0.02, facet(i).length - 0.02, 5.9 + k * 3.75, 8 + k * 3.75, [1], PANES[(i + k) % 7]))), { colour: TEAL }), loft(circle(ab(TOWER.a, TOWER.b), TOWER.r + 0.08, 20), DECK.tower, circle(ab(TOWER.a, TOWER.b), TOWER.r + 0.08, 20), DECK.tower + 0.35, WHITE), pipe(on3([15.6, -69.4], 0), on3([15.6, -69.4], ARCADE), 0.45, BRICK, 10),
    ...(() => { const house = (b: number): CrystalPoint[] => ([[-49.3, 13.5], [-49.3, 15], [-48.4, 16.3], [-46.5, 16.9], [-44.6, 16.3], [-43.7, 15], [-43.7, 13.5]] as const).map(([a, y]) => on3([a, b], y)); return [-66.1, -56.6, -47.1].flatMap((b, i) => glasshouse(house(b), house(b + 9.4), range(6).map((face) => ({ face })), 3, { pitch: 1.05, ends: i === 2 ? [1] : [] })); })(),
    ...skin(NARROW_W, 0, NARROW_W.length, 3, [{ to: DECK.narrow, colour: BRICK, surface: 'brick', out: 0.02 }], [], 0.04), ...skin(NARROW_E, 0, NARROW_E.length, 4.6, [{ to: DECK.narrow, colour: BRICK, surface: 'brick', out: 0.02 }], row(6, NARROW_E.length / 2, 3.4).flatMap((u) => [5.9, 9.6].map((y): Hole => ({ u0: u - 1.2, u1: u + 1.2, y0: y - 0.05, y1: y + 2.35 }))), 0.04),
    coping(NARROW_W, 0, NARROW_W.length, DECK.narrow, 0.45, 0.4), coping(NARROW_E, 0, NARROW_E.length, DECK.narrow, 0.45, 0.4),
    ...small(NARROW_W, [6.5, 10.1].flatMap((y) => [1.3, 5.4, 7.2, 11.6, 13.4, 17.8, 19.6, 24, 25.8].map((u) => [u, y] as const)), 0.9, 0.95), ...[5.6, 9.3].flatMap((y) => ledge(NARROW_W, 0, NARROW_W.length, y, y + 0.09, LINTEL, 0.02)),
    on(NARROW_W, 0, NARROW_W.length, 0, 3, PINK, 0.03, 0.08, { surface: 'stone' }), on(NARROW_E, 0, NARROW_E.length, 0, 4.6, PINK, 0.03, 0.08, { surface: 'stone' }),
  ];
}

function willcocks(): RoofPart[] {
  const L = WILLCOCKS, corner = L.bends[0]!, end = L.bends[1]!, at = row(13, -4.95, 3).map(wn), glassLine = line([[11.55, WILL.n + WILL.deep - 0.05], [WILL.w, WILL.n + WILL.deep - 0.05]]), g = (a: number): number => 11.55 - a, piers = [10.95, 4.6, -1.9, -8.4, -14.9, -21.4];
  const side = frame(L, 0.35, corner), stair = line([[STAIRS.e, STAIRS.b], [STAIRS.w, STAIRS.b]]), ridge = 20.75, bays = piers.slice(1).map((a, i) => [piers[i]! - 0.6, a + 0.6] as const);
  const rows = [[5.1, 7.2], [8.2, 10.7], [11.9, 14.5]] as const, cols = [-50.6, -47.7, -44.8, -41.9, -39.0, -36.1, -33.2, -30.4].map((a) => we(a)), park: Hole = { u0: we(PARK.e), u1: we(PARK.w), y0: 0, y1: PARKING }, W = WEST, sw = W.bends[2]!, wl = W.bends[1]!, eyes: Light[] = [5.4, 9.1, 12.7].flatMap((y) => [4.6, 13.9].map((u): Light => ({ at: wl + u, w: 1.1, y0: y, y1: y + 0.95, lights: [1] })));
  const lit = redWindows(cols, rows, 2.3), S = frame(W, we(PARK.e), we(PARK.w)), back = line([[PARK.w, -66.45], [-49.4, -66.35]]);
  const slope = outward([on3([WILL.w, -80], WILL_DECK), on3([WILL.e, -80], WILL_DECK), on3([WILL.e, -77.3], ridge), on3([WILL.w, -77.3], ridge)], on3([0, -76], 10));
  return [
    ...dressed(L, corner, end, ARCADE + 0.05, 6.2, DECK.willcocks, at), coping(L, corner - 0.5, L.length, DECK.willcocks, 0.4, 0.5), on(L, 0, end, ARCADE - 0.02, 4.55, CONCRETE, 0.05, 0.1),
    ...skin(glassLine, 0, glassLine.length, 0, [{ to: 0.85, colour: CONCRETE, out: 0.1 }, { to: ARCADE, colour: YELLOW, surface: 'stone', out: 0.1 }], bays.map(([p, q]): Hole => ({ u0: g(p), u1: g(q), y0: 0.85, y1: 3.9 })), 0.08), strip(bays.flatMap(([p, q]) => panes(glassLine, g(p), g(q), 0.85, 3.9, [1, 1, 0.12, 1, 1], SHADE)), { deep: 0.1 }),
    ...piers.flatMap((a) => [post(a - 0.6, WILL.n + 0.02, a + 0.6, WILL.n + WILL.deep, 0, ARCADE + 0.02, YELLOW), ...nearOnly([prism([[a - 0.6, WILL.n + 0.2], [a - 0.6, WILL.n + WILL.deep], [a - 1.3, WILL.n + WILL.deep]], 0.85, ARCADE, BUFF)])]), post(WILL.w, WILL.n + 0.02, WILL.w + 0.9, WILL.n + WILL.deep, 0, ARCADE + 0.02, YELLOW),
    ...[[-84.93, -83.7], [-80.9, -79.8], [-77.0, -75.9], [-72.0, -70.95]].map(([b0, b1]) => post(13.6, b0!, 14.7, b1!, 0, ARCADE + 0.02, YELLOW)), on(L, 0, corner, 5.6, DECK.willcocks, BUFF, 0.02, 0.05, { surface: 'brick' }), arcadeWall([11.65, -77.2], [11.65, -83.2]),
    side.solid([[side.length - 5.0, DECK.willcocks], [side.length - 7.5, ridge], [0, ridge], [0, DECK.willcocks]], -0.5, 0, BUFF), side.solid([[side.length - 5.0, DECK.willcocks + 0.1], [side.length - 7.5, ridge], [side.length - 7.5, ridge + 0.2], [side.length - 4.8, DECK.willcocks + 0.1]], -0.6, 0.07, WHITE), side.solid([[0, ridge], [side.length - 7.5, ridge], [side.length - 7.5, ridge + 0.2], [0, ridge + 0.2]], -0.6, 0.07, WHITE),
    bar(side, 6.1, 8.9, 5.7, 15.2, 0.08, '#31473d'), ...nearOnly([bar(side, 6.1, 8.9, 5.7, 6.5, 0.1, '#a03a34'), bar(side, 6.6, 7.0, 9, 14.8, 0.09, '#8b9a86'), bar(side, 7.5, 7.8, 9, 14.8, 0.09, '#76867a'), bar(side, 8.2, 8.5, 9, 14.8, 0.09, '#8b9a86'), ...lettering(side, 7.5 - textWidth('FOREST', 0.42) / 2, 7.75, 0.42, 'FOREST', '#e6e6dd', { bold: 0.2, t: 0.08, deep: 0.05 }), ...lettering(side, 7.5 - textWidth('CONSERVATION', 0.28) / 2, 7.1, 0.28, 'CONSERVATION', '#e6e6dd', { bold: 0.2, t: 0.08, deep: 0.05 })]),
    ...small(L, [6.2, 9.85, 13.4].map((y) => [3.1, y] as const), 1.15, 1.9), ...[1.6, 5.4, 9.2, 13].flatMap((u) => lamp(frame(L, 0, corner), u, 4.95)),
    { type: 'crystal', colour: BLUE, corners: [...slope, on3([WILL.w, -77.1], WILL_DECK), on3([WILL.e - 0.4, -77.1], WILL_DECK)] }, lines([slope], 'ribs', 0.42, 0.05, '#7f909d', 0.03), slab(WILL.w, -77.35, 14.6, -73.4, DECK.arm, ridge, ROOF), slab(WILL.w, -73.6, 14.6, -73.3, DECK.arm, ridge + 0.15, WHITE),
    ...[-21.2, -7.4, 2.4, 12.4].flatMap((a) => [...stacks([a - 1.7, -80.6], [a + 1.7, -80.6], DECK.willcocks, 9.6, 5), ...stacks([a - 1.7, -72.8], [a + 1.7, -72.8], DECK.arm, 5.6, 4)]), ...nearOnly([-8.6, -7.2, -5.6, -3.6, -0.7].map((a) => slab(a - 0.4, -80.0, a + 0.4, -79.3, DECK.willcocks, DECK.willcocks + 0.6, WHITE))),
    strip(range(6).flatMap((k) => panes(stair, 0.08, stair.length - 0.08, 0.1 + k * 3.3, 2.75 + k * 3.3, [1, 1, 1, 1], PANES[(k * 3 + 1) % 7])), { deep: 0.13, bar: 0.09 }), ...range(6).map((k) => on(stair, 0, stair.length, 2.75 + k * 3.3, 3.4 + k * 3.3, SPANDREL, 0.07, 0.09)), coping(stair, -0.1, stair.length + 0.1, 20.4, 0.4),
    ...skin(W, 0, W.length, 0, redZones(4.5, 16.5), [...lit, ...eyes].map(hole).concat([park, { u0: sw + 0.02, u1: W.length - 0.35, y0: 0, y1: PARKING }])), ...pinkBands(W, 5.1, sw, rows, 4.5), ...fill(W, lit), ...fill(W, eyes, -0.12), ...sills(W, [...lit, ...eyes]), coping(W, 0, W.length, 16.5, 0.35, 0.6),
    ...nearOnly([bar(S, 3.2, 8.8, 3.12, 3.55, -0.2, POLE, -0.3), ...lettering(S, 5.1, 3.23, 0.2, 'CLEARANCE', DARK, { bold: 0.2, t: -0.2, deep: 0.04 })]), ...[we(PARK.e) + 3.9, we(PARK.e) + 8.1].map((u) => pipe(on3(W.at(u, -0.9), 0), on3(W.at(u, -0.9), PARKING), 0.3, CONCRETE, 8)),
    on(line([[PARK.w, -84.1], [PARK.w, -66.5]].reverse() as unknown as AB[]), 0, 17.6, 0, PARKING, GREY, 0.08, 0.05), on(line([[PARK.e, -83.9], [PARK.e, -66.5]] as const), 0, 17.4, 0, PARKING, GREY, 0.08, 0.05), on(back, 0, back.length, PARKING, 4.5, CONCRETE, 0.2, 0.2),
    prism([[-53.4, -83.3], [-30, -82.9], [-30, -79], [-37.2, -78], [-37.2, -70.3], [-41.8, -68.6], [-41.8, -67.2], [-53.5, -67.2]], DECK.west, DECK.west + 0.04, '#b5a892'),
    ...([[-51.6, -80.7, 1.3, 4], [-48.1, -80.7, 1.3, 4], [-44, -82.2, 4, 1.4], [-46.4, -77.4, 4, 1.5], [-36.8, -82.2, 6.5, 1.3], [-39, -80.6, 2.6, 1.3]] as const).flatMap(([a, b, w, d], i) => [slab(a - w / 2, b - d / 2, a + w / 2, b + d / 2, DECK.west, DECK.west + 0.5, '#8b7f6c'), slab(a - w / 2 + 0.12, b - d / 2 + 0.12, a + w / 2 - 0.12, b + d / 2 - 0.12, DECK.west + 0.5, DECK.west + 0.95, i % 2 ? '#5f6f42' : '#6f7f4c')]),
    ...range(2).flatMap((r) => range(5).map((c) => slab(-53 + c * 1.95, -74.3 + r * 3.1, -51.5 + c * 1.95, -71.9 + r * 3.1, DECK.west, DECK.west + 0.55, c % 2 ? '#6b5a48' : '#64704a'))),
    (() => { const q: AB[] = [[-43.6, -74.2], [-40.4, -74.2], [-40.4, -71], [-43.6, -71]], m: AB = [-42, -72.6]; return { type: 'crystal' as const, colour: WHITE, glass: HOUSE, corners: [...q.map((p) => on3(p, DECK.west)), on3(m, DECK.west + 2)], bands: q.map((p, i) => { const r = q[(i + 1) % 4]!, c: AB = [(p[0] + r[0]) / 2, (p[1] + r[1]) / 2]; return { from: on3([c[0] + (m[0] - c[0]) * 0.08, c[1] + (m[1] - c[1]) * 0.08], DECK.west + 0.16), to: on3([c[0] + (m[0] - c[0]) * 0.72, c[1] + (m[1] - c[1]) * 0.72], DECK.west + 1.44), width: 1.6 }; }) }; })(),
  ];
}
const WILL_DECK = DECK.willcocks;
function arcadeWall(p: AB, q: AB): RoofPart { const L = line([p, q].reverse() as AB[]); return strip(panes(L, 0.3, L.length - 0.3, 0.4, ARCADE - 0.2, [1, 1, 1, 1], SHADE)); }

function roofs(): RoofPart[] {
  const n = DECK.huronN, s = DECK.huronS;
  const east = (b: number): CrystalPoint[] => ([[24.6, n], [24.6, 21.7], [27.8, 23], [30.45, 21.5], [30.45, n + 0.3]] as const).map(([a, y]) => on3([a, b], y)), west = (b: number, a0 = 11.4): CrystalPoint[] => ([[a0, n], [a0 + 0.35, 20.9], [15.6, 23], [19.4, 21.4], [19.4, n]] as const).map(([a, y]) => on3([a, b], y)), thin = (b: number): CrystalPoint[] => ([[16.2, n], [16.2, 21], [17.6, 21.9], [19.4, 21.2], [19.4, n]] as const).map(([a, y]) => on3([a, b], y));
  const E0 = -61.8, E1 = 4.6, W0 = -57.6, W1 = -11, cuts = (p: number, q: number, k: number): Range[] => range(k).map((i) => [p + ((q - p) * i) / k, p + ((q - p) * (i + 1)) / k]);
  const cap = (b0: number, b1: number, deck: number, h: number): RoofPart[] => {
    const w = [on3([18.0, b0], deck), on3([18.0, b1], deck), on3([20.3, b1], deck + h), on3([20.3, b0], deck + h)], e = [on3([25.0, b0], deck), on3([25.0, b1], deck), on3([22.9, b1], deck + h), on3([22.9, b0], deck + h)], mid = on3([21.6, (b0 + b1) / 2], deck);
    return [{ type: 'crystal', colour: SEAM, corners: [...w, on3([20.8, b0], deck), on3([20.8, b1], deck), on3([20.8, b0], deck + h), on3([20.8, b1], deck + h)] }, { type: 'crystal', colour: BLUE, corners: [...e, on3([22.5, b0], deck), on3([22.5, b1], deck), on3([22.5, b0], deck + h), on3([22.5, b1], deck + h)] },
      lines([outward(w, mid)], 'ribs', 0.42, 0.05, '#b4bab8', 0.03), lines([outward(e, mid)], 'ribs', 0.42, 0.05, '#7f909d', 0.03)];
  };
  return [
    ...cuts(E0, E1, 3).flatMap(([p, q], i) => glasshouse(east(p), east(q), [{ face: 0 }, { face: 1 }, { face: 2 }, { face: 3 }], 4, { ends: i === 2 ? [1] : [] })), ...cuts(W0, W1, 2).flatMap(([p, q], i) => glasshouse(west(p), west(q), [{ face: 0 }, { face: 1 }, { face: 2 }, { face: 3 }], 4, { ends: i ? [1] : [0] })), ...glasshouse(thin(-63.4), thin(W0 - 0.05), [{ face: 0 }, { face: 1 }, { face: 2 }], 1, { ends: [0] }),
    ...nearOnly([slab(11.2, W0, 11.5, W1, 20.75, 21.0, STEEL), slab(30.35, E0, 30.6, E1, 21.35, 21.6, STEEL)]),
    loft([ab(24.6, -69.6), ab(30.6, -69.6), ab(30.6, E0 - 0.05), ab(24.6, E0 - 0.05)], n, [ab(26.6, -69.4), ab(28.6, -69.4), ab(30.3, E0 - 0.05), ab(24.8, E0 - 0.05)], 21.3, SEAM), loft([ab(26.6, -69.4), ab(28.6, -69.4), ab(30.3, E0 - 0.05), ab(24.8, E0 - 0.05)], 21.3, [ab(27.7, -68), ab(27.8, E0 - 0.05)], 22.9, SEAM),
    { type: 'crystal', colour: SEAM, corners: [on3([18.4, -69.5], n), on3([18.4, -63.6], n), on3([20.9, -69.5], n), on3([20.9, -63.6], n), on3([20.9, -69.5], 20.7), on3([20.9, -66], 20.7)] },
    slab(20.0, -63, 24.2, 4.8, n, n + 1.0, GREY), ...range(12).flatMap((i) => stacks([22.4, -60.6 + i * 5.35], [22.4, -57.6 + i * 5.35], n + 1, 8.4 - (i % 3) * 0.5, 5)), ...range(12).flatMap((i) => unit(20.9, -58 + i * 5.35, 1.3, 1.7, n + 1, 1.5 + (i % 3) * 0.3, i % 2 ? STEEL : WHITE)),
    ...cap(-9.4, 7.4, n, 3.3), ...cap(10.8, S_END - 0.9, s, 3.5), ...stackRow(), slab(20.8, 10.8, 22.5, S_END - 0.9, s, s + 1.4, GREY),
    slab(19.0, 66.2, 20.1, 67.3, s + 0.6, s + 2.4, WHITE), ...unit(15.6, 58, 2.2, 2.6, s, 1.7), ...unit(17, 46, 0.8, 1.6, s, 1.2), ...unit(16.4, 52.5, 0.8, 0.9, s, 0.8), ...unit(16.6, 16.5, 1.1, 3.6, s, 1.1),
    ...unit(-14.4, 70.6, 2.8, 1.8, DECK.pale, 1.4), ...unit(-17.2, 75.6, 2.4, 2.4, DECK.pale, 1.3), ...unit(-7.2, 71.6, 2.2, 3.6, DECK.pale, 1.5, WHITE), ...unit(-7.9, 77, 1.6, 1.6, DECK.pale, 0.7, WHITE),
  ];
}
const stackRow = (): RoofPart[] => range(11).flatMap((i) => stacks([21.65, 13.2 + i * 5.5], [21.65, 16.4 + i * 5.5], DECK.huronS + 1.4, 8.2 - (i % 4) * 0.45, 4));

export default {
  osm: 'r2152',
  name: 'Earth Sciences Centre',
  wall: YELLOW, roof: ROOF, trim: FRAME, glass: GLASS, style: 'blank', surface: 'stone',
  wallColours: [
    { parts: [ab(-45, -50), ab(-24, 19), ab(-20, 45), ab(TOWER.a, TOWER.b)], colour: BRICK, minLength: 0.3 },
    { parts: [ab(12, -40), ab(-5, 70), ab(13.6, 70), ab(-20, -66.2), ab(-47, -75), ab(-53.6, -75), ab(-33, -80)], colour: SPANDREL, minLength: 0.3 },
    { parts: [ab(-1, 7.4), ab(-33, -75), ab(0, 28)], colour: BRICK, minLength: 0.3 }, { parts: [ab(-1, 15)], colour: PINK, minLength: 0.3 },
    { parts: [ab(-12, 73)], colour: STUCCO, minLength: 0.5 },
  ],
  facades: [
    ...front([E, 42], 5, 6.4, 2.95), ...front([E, -39], 5, 6.4, 3), ...front([-5, WILL.n], 4.2, 6.2, 3),
    { walls: [ab(-41.63, -48)], window: { shape: 'rect', width: 2.3, height: 2.3, spacing: 3.4 }, firstSill: 5.9, floorHeight: 3.7, rows: 2 },
    { walls: [ab(-23, 50)], window: { shape: 'rect', width: 0.55, height: 0.85, spacing: 2.05 }, firstSill: 7.2, floorHeight: 4, rows: 1 },
  ],
  roofParts: [...huron(), ...passage(), ...northCourt(), ...library(), ...reading(), ...innerCourt(), ...ursula(), ...arm(), ...willcocks(), ...roofs()],
} satisfies BuildingProfile;
