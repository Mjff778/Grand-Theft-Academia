import type { RoofPart } from '../../appearance/profile.ts';
import { arch, archRing, halfAt, lines, sloped, strokes } from './emmanuel-college-stone.ts';
import { nearOnly } from './near-only.ts';
import { bar, box, piecesOn, range, type Pt } from './newman-centre-pieces.ts';
import * as plan from './st-basils-church-plan.ts';
import type { Face } from './stonework.ts';

export const BRICK = '#bfae90', MORTAR = '#a39882', BRICK2 = '#a69576', REVEAL = '#887960';
export const STONE = '#b2a386', STRING = '#927f63', BASE = '#a19a8d', STEP = '#bdb5a4';
export const SLATE = '#4f4f50', SLATE2 = '#3f3f40', COPPER = '#73937e', SEAM = '#5a7a69', COPPER2 = '#4b6f5e';
export const GLASS = '#2f373f', LEAD = '#6f7476', IRON = '#26282a', PIPE = '#3b2f28', OAK = '#6a4325', OAK2 = '#a8713d', WOOD = '#85745f', LOUVRE = '#2c2723', SLAT = '#625747', PINK = '#a5604f', WHITE = '#dedbd2';
export { arch, archRing, halfAt, lines, sloped, strokes };
export const { at3, hull, prism, slab, course, slates, pitched, wallAt, fence } = piecesOn(plan);

export const brick = (F: Face, s0: number, s1: number, y0: number, y1: number, out = 0, depth = 0.3, colour = BRICK): RoofPart =>
  ({ type: 'wallCourse', path: [F.at(s0, out), F.at(s1, out)], y: y0, height: y1 - y0, depth, colour, surface: 'brick', mortar: MORTAR });
export const spandrels = (F: Face, mid: number, y0: number, y1: number, edge: (y: number) => number, hole: (y: number) => number, o: { thick?: number; step?: number; out?: number } = {}): RoofPart[] => {
  const n = Math.max(1, Math.round((y1 - y0) / (o.step ?? 0.3))), h = (y1 - y0) / n;
  return range(n).flatMap((i): RoofPart[] => {
    const y = y0 + i * h, e = edge(y + h * 0.5), w = hole(y + h * 0.4);
    if (e < 0.06) return [];
    return w > 0.04 ? (e - w > 0.03 ? [-1, 1].map((k) => brick(F, Math.min(mid + k * w, mid + k * e), Math.max(mid + k * w, mid + k * e), y, y + h, o.out ?? 0, o.thick ?? 0.4)) : []) : [brick(F, mid - e, mid + e, y, y + h, o.out ?? 0, o.thick ?? 0.4)];
  });
};
export const rake = (F: Face, pts: readonly Pt[], thick = 0.45, colour = STONE, up = 0.13, down = 0.17): RoofPart[] => pts.slice(1).map((q, i) => {
  const p = pts[i]!, l = Math.hypot(q[0] - p[0], q[1] - p[1]);
  let n: Pt = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l];
  if (n[1] < 0) n = [-n[0], -n[1]];
  return F.solid([[p[0] - n[0] * down, p[1] - n[1] * down], [q[0] - n[0] * down, q[1] - n[1] * down], [q[0] + n[0] * up, q[1] + n[1] * up], [p[0] + n[0] * up, p[1] + n[1] * up]], -thick - 0.06, 0.1, colour);
});
export const cross = (F: Face, s: number, y: number, h: number, t: number, colour = STONE): RoofPart[] => {
  const w = h * 0.07;
  return [F.solid([[s - w * 2.4, y - 0.25], [s + w * 2.4, y - 0.25], [s + w * 1.4, y + h * 0.2], [s - w * 1.4, y + h * 0.2]], t - 0.14, t + 0.14, colour), F.solid(box(s - w, s + w, y, y + h), t - w, t + w, colour), F.solid(box(s - h * 0.3, s + h * 0.3, y + h * 0.62, y + h * 0.62 + 2 * w), t - w, t + w, colour)];
};
export const buttress = (F: Face, s: number, half: number, stages: readonly (readonly [top: number, out: number])[], o: { foot?: number; from?: number; gablet?: boolean } = {}): RoofPart[] => stages.flatMap(([top, out], i): RoofPart[] => {
  const y0 = stages[i + 1]?.[0] ?? o.from ?? 0, inner = i ? stages[i - 1]![1] : 0, rise = Math.max(0.12, (out - inner) * 1.45);
  return [
    { type: 'wallCourse', path: [F.at(s - half, -0.02), F.at(s - half, out), F.at(s + half, out), F.at(s + half, -0.02)], y: y0, height: top - y0, depth: Math.min(0.3, half * 0.8), colour: BRICK, surface: 'brick', mortar: MORTAR },
    ...nearOnly([sloped(F, s - half - 0.05, s + half + 0.05, top - 0.04, out + 0.06, top + rise, inner, STONE, 0.09)]),
    ...(i === 0 && o.gablet ? nearOnly([F.solid([[s - half * 0.62, top + 0.05], [s + half * 0.62, top + 0.05], [s, top + half * 1.15]], 0, out * 0.92, STONE), F.solid([[s - half * 0.4, top + 0.12], [s + half * 0.4, top + 0.12], [s, top + half * 0.8]], 0, out * 0.92 + 0.02, STRING)]) : []),
    ...(i === stages.length - 1 && o.foot !== 0 && !o.from ? nearOnly([F.solid(box(s - half - 0.09, s + half + 0.09, 0, o.foot ?? 0.45), -0.05, out + 0.09, BASE)]) : []),
  ];
});
export const pane = (F: Face, s: number, w: number, sill: number, y: number, rise: number, glass: string, out = 0.06): RoofPart =>
  ({ type: 'stripWindows', windows: [{ left: F.at(s - w, 0), right: F.at(s + w, 0), y: sill, height: y + rise * 0.93 - sill }], bar: 0.02, deep: out + 0.01, out, glass, colour: REVEAL });
export const corners = (F: Face, s: number, w: number, y: number, rise: number, out: number, colour: string, k = 3): RoofPart[] => { const p = arch(s, w, y, rise, 0, k); return nearOnly(range(2 * k).map((i) => { const e = i < k ? s - w : s + w; return F.solid([p[i]!, p[i + 1]!, [e, p[i + 1]![1]], [e, p[i]![1]]], -0.02, out, colour); })); };
export interface Lancet { hood?: boolean; k?: number; stops?: boolean; tint?: string; rise?: number; leads?: boolean; sill?: boolean; order?: boolean }
export const lancet = (F: Face, s: number, w: number, sill: number, apex: number, o: Lancet = {}): RoofPart[] => {
  const rise = o.rise ?? w * 2.1, y = apex - rise, k = o.k ?? 3, ring = 0.09, outer = o.order === false ? w + ring : w + 2 * ring;
  return [
    pane(F, s, w, sill, y, rise, o.tint ?? GLASS), ...corners(F, s, w, y, rise, 0.075, BRICK, k),
    ...nearOnly([
      ...archRing(F, s, w, y, rise, ring, -0.02, 0.13, REVEAL, 3), bar(F, s - w - ring, s - w, sill, y, 0.13, REVEAL), bar(F, s + w, s + w + ring, sill, y, 0.13, REVEAL),
      ...(o.order === false ? [] : [...archRing(F, s, w + ring, y, rise + ring * 1.25, ring, -0.02, 0.075, BRICK2, 3), bar(F, s - w - 2 * ring, s - w - ring, sill, y, 0.075, BRICK2), bar(F, s + w + ring, s + w + 2 * ring, sill, y, 0.075, BRICK2)]),
      ...(o.sill === false ? [] : [sloped(F, s - outer - 0.05, s + outer + 0.05, sill - 0.18, 0.17, sill + 0.03, 0.07, STONE, 0.07)]),
      ...(o.hood ? [...archRing(F, s, outer, y, rise + (outer - w) * 1.25, 0.1, -0.02, 0.19, STONE, 3), ...(o.stops === false ? [] : [-1, 1].map((q) => bar(F, s + q * (outer + 0.05) - 0.09, s + q * (outer + 0.05) + 0.09, y - 0.16, y + 0.04, 0.2, STRING)))] : []),
    ]),
    ...(o.leads === false ? [] : [lines(F, box(s - w, s + w, sill, y), 0.062, 'courses', 0.34, 0.02, LEAD, sill % 0.34)]),
  ];
};
export const pair = (F: Face, s: number, d: number, w: number, sill: number, apex: number, o: Lancet = {}): RoofPart[] => [-1, 1].flatMap((k) => lancet(F, s + k * d, w, sill, apex, o));
export const string = (F: Face, s0: number, s1: number, y: number, out = 0.12, h = 0.16): RoofPart => bar(F, s0, s1, y - h / 2, y + h / 2, out, STRING);
export const eaves = (F: Face, s0: number, s1: number, y: number, out: number): RoofPart[] => [F.solid(box(s0, s1, y - 0.14, y + 0.02), out - 0.14, out + 0.03, PIPE), ...nearOnly([bar(F, s0, s1, y - 0.42, y - 0.12, 0.16, BRICK2)]), ...nearOnly(range(Math.floor((s1 - s0) / 0.42)).map((i) => bar(F, s0 + 0.12 + i * 0.42, s0 + 0.3 + i * 0.42, y - 0.58, y - 0.4, 0.13, BRICK2)))];
export const pipe = (F: Face, s: number, y0: number, y1: number, out = 0.16): RoofPart[] => nearOnly([bar(F, s - 0.06, s + 0.06, y0, y1, out, PIPE, out - 0.12), ...range(Math.floor((y1 - y0) / 2.4)).map((i) => bar(F, s - 0.09, s + 0.09, y0 + 0.9 + i * 2.4, y0 + 0.98 + i * 2.4, out + 0.02, PIPE))]);
export const foot = (F: Face, s0: number, s1: number, top = 0.45, out = 0.08): RoofPart => ({ type: 'wallCourse', path: [F.at(s0, out), F.at(s1, out)], y: 0, height: top, depth: out + 0.1, colour: BASE, surface: 'rough-stone', mortar: '#8b857a' });
