import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { StripWindow } from '../../appearance/parts/strip-windows.ts';
import type { LocalXZ, RoofPart } from '../../appearance/profile.ts';
import { corner, wall, type UV } from './elmsley-hall-plan.ts';
import { GLYPHS, type Stroke } from './lettering.ts';
import { nearOnly } from './near-only.ts';
import type { Face } from './stonework.ts';


export const WALL = '#bfb6a7', JOINT = '#aca393';
export const SMOOTH = '#c3b9a9', SEAM = '#a0978a', STRINGS = '#948c7e', COPING = '#a19a8d', STAINED = '#a89f90';
const TONES = ['#c9bba2', '#b7b2a8', '#afa492', '#c8bfb1', '#bcae9b'], ROUGH = ['#958a79', '#82786a', '#9f9482', '#8b7f6f'], SOOT = '#5f584c';
export const FRAME = '#dcdcd7', GLASS = '#2b3036', IRON = '#1f2123', GRANITE = '#232323', STEP = '#a8a59c', PAVING = '#b1ada4';
const PANES = ['#2b3036', '#2f343a', '#36414f', '#40506a', '#262a2d', '#4d4f50'];

export const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
export const dice = (seed: number): (() => number) => { let g = seed; return () => { g = (g * 48271) % 2147483647; return g / 2147483647; }; };

export interface Front { F: Face; q(x: number): number; a: number; b: number }
export function front(side: 'n' | 'e' | 's' | 'w', line: number, a: number, b: number): Front {
  const p = (x: number): UV => (side === 'n' || side === 's' ? [x, line] : [line, x]), turned = side === 'n' || side === 'e';
  return { F: turned ? wall(p(b), p(a)) : wall(p(a), p(b)), q: turned ? (x) => b - x : (x) => x - a, a, b };
}
export const raised = (W: Front, d: number): Front => ({ ...W, F: { ...W.F, at3: (s, t, y) => W.F.at3(s, t + d, y), solid: (pts, t0, t1, colour) => W.F.solid(pts, t0 + d, t1 + d, colour) } });
export function slab(W: Front, x0: number, x1: number, y0: number, y1: number, t1: number, colour: string, t0 = -0.05): RoofPart {
  const [s0, s1] = [Math.min(W.q(x0), W.q(x1)), Math.max(W.q(x0), W.q(x1))];
  return W.F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], t0, t1, colour);
}
export const quad = (W: Front, x0: number, x1: number, y0: number, y1: number, t = 0): CrystalPoint[] => {
  const [s0, s1] = [Math.min(W.q(x0), W.q(x1)), Math.max(W.q(x0), W.q(x1))];
  return [W.F.at3(s0, t, y0), W.F.at3(s1, t, y0), W.F.at3(s1, t, y1), W.F.at3(s0, t, y1)];
};
export interface Hole { x0: number; x1: number; y0: number; y1: number }

export class Masonry {
  private windows = new Map<string, StripWindow[]>();
  private tones = new Map<string, CrystalPoint[][]>();
  private joints: CrystalPoint[][] = [];
  private slabs: CrystalPoint[][] = [];
  private rough: RoofPart[] = [];
  private flat = new Map<string, CrystalPoint[][]>();
  private next = dice(77);

  window(W: Front, x: number, w: number, y: number, h: number, lights: readonly number[] = [1, 1.04], o: { t?: number; frame?: string; glass?: string } = {}): Hole {
    const { t = 0.035, frame = FRAME } = o, c = W.q(x), at = (s: number): LocalXZ => { const p = W.F.at3(s, t, 0); return [p[0], p[2]]; };
    this.windows.set(frame, [...(this.windows.get(frame) ?? []), { left: at(c - w / 2), right: at(c + w / 2), y, height: h, lights, glass: o.glass ?? PANES[Math.floor(this.next() * PANES.length)]! }]);
    return { x0: x - w / 2, x1: x + w / 2, y0: y, y1: y + h };
  }

  stone(W: Front, x0: number, x1: number, y0: number, y1: number, open: readonly Hole[] = [], o: { high?: number; share?: number } = {}): void {
    const { high = 8.5, share = 0.86 } = o, s0 = Math.min(W.q(x0), W.q(x1)), s1 = Math.max(W.q(x0), W.q(x1)), next = this.next;
    if (s1 - s0 < 0.6 || y1 - y0 < 0.4) return;
    this.joints.push(quad(W, x0, x1, y0, y1));
    const holes = open.map((h) => ({ a: Math.min(W.q(h.x0), W.q(h.x1)) - 0.08, b: Math.max(W.q(h.x0), W.q(h.x1)) + 0.08, y0: h.y0 - 0.1, y1: h.y1 + 0.1 }));
    const free = (a: number, b: number, y: number): boolean => a > s0 + 0.03 && b < s1 - 0.03 && y > y0 && y + 0.15 < y1 && holes.every((h) => b < h.a || a > h.b || y + 0.15 < h.y0 || y > h.y1);
    const place = (cw: number, ch: number, chance: number, long: () => number, lay: (s: number, l: number, y: number) => void): void => {
      const cols = Math.max(1, Math.round((s1 - s0) / cw)), rows = Math.max(1, Math.round((y1 - y0) / ch)), w = (s1 - s0) / cols, h = (y1 - y0) / rows;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        if (next() > chance) continue;
        for (let go = 0; go < 4; go++) {
          const l = Math.min(long(), s1 - s0 - 0.1), s = s0 + (c + (r % 2) * 0.5 - 0.25 + next() * 0.75) * w, y = Math.round((y0 + (r + next()) * h) / 0.15) * 0.15;
          if (free(s, s + l, y)) { lay(s, l, y); break; }
        }
      }
    };
    const add = (into: Map<string, CrystalPoint[][]>, colour: string, s: number, l: number, y: number, h: number): void => {
      into.set(colour, [...(into.get(colour) ?? []), [W.F.at3(s, 0, y), W.F.at3(s + l, 0, y), W.F.at3(s + l, 0, y + h), W.F.at3(s, 0, y + h)]]);
    };
    place(1.35, 0.6, 0.6, () => 0.55 + next() * 0.8, (s, l, y) => add(this.tones, y > y1 - 0.9 && y1 > 4 && next() > 0.3 ? STAINED : TONES[Math.floor(next() * TONES.length)]!, s, l, y, 0.15));
    place(1.6, 0.95, share, () => 0.4 + next() * 0.5, (s, l, y) => {
      const colour = ROUGH[Math.floor(next() * ROUGH.length)]!;
      if (y > high) { add(this.flat, colour, s, l, y, 0.15); return; }
      const e = 0.05 + next() * 0.06, m = 0.04 + next() * 0.05, d = 0.03 + next() * 0.03;
      const pts = [[s, y + 0.01, -0.02], [s + l, y + 0.01, -0.02], [s + l, y + 0.145, -0.02], [s, y + 0.145, -0.02], [s + e, y + 0.03 + m, d], [s + l - m, y + 0.02 + e, d * 0.8], [s + l - e, y + 0.13, d * 0.7], [s + m, y + 0.135, d * 0.8]] as const;
      this.rough.push({ type: 'crystal', colour, corners: pts.map(([p, v, t]) => W.F.at3(p, t, v)) });
      add(this.flat, SOOT, s + 0.03, l * 0.9, y - 0.03, 0.15);
    });
  }

  seams(W: Front, x0: number, x1: number, y0: number, y1: number, t: number): void { this.slabs.push(quad(W, x0, x1, y0, y1, t)); }

  parts(): RoofPart[] {
    const laid = (m: Map<string, CrystalPoint[][]>, width: number, out: number): RoofPart[] => [...m].map(([colour, faces]) => ({ type: 'scoreLines', faces, dir: 'courses', pitch: 0.15, start: 0.075, width, out, colour }));
    const soot = this.flat.get(SOOT) ?? [];
    this.flat.delete(SOOT);
    return [
      ...[...this.windows].map(([colour, windows]): RoofPart => ({ type: 'stripWindows', windows, bar: 0.075, deep: 0.055, out: 0.02, colour })),
      { type: 'scoreLines', faces: this.joints, dir: 'courses', pitch: 0.3, start: 0.15, width: 0.012, out: 0.01, colour: JOINT },
      { type: 'scoreLines', faces: this.slabs, dir: 'courses', pitch: 0.45, start: 0.45, width: 0.012, out: 0.008, colour: SEAM },
      ...laid(this.tones, 0.137, 0.012), ...laid(this.flat, 0.13, 0.02),
      ...(soot.length ? [{ type: 'scoreLines', faces: soot, dir: 'courses', pitch: 0.15, start: 0.145, width: 0.045, out: 0.022, colour: SOOT } as RoofPart] : []),
      ...nearOnly(this.rough),
    ];
  }
}

export const grow = (ring: readonly UV[], d: number): UV[] => ring.map((p, i) => {
  const a = ring[(i + ring.length - 1) % ring.length]!, b = ring[(i + 1) % ring.length]!, n = (q: UV, r: UV): UV => { const l = Math.hypot(r[0] - q[0], r[1] - q[1]); return [(r[1] - q[1]) / l, -(r[0] - q[0]) / l]; };
  const m = n(a, p), o = n(p, b);
  return [p[0] + (m[0] + o[0]) * d, p[1] + (m[1] + o[1]) * d];
});
export function round(ring: readonly UV[], y0: number, y1: number, depth: number, colour: string, stone = false): RoofPart {
  const len = (i: number): number => { const a = ring[i]!, b = ring[(i + 1) % ring.length]!; return Math.hypot(b[0] - a[0], b[1] - a[1]); };
  const k = range(ring.length).reduce((best, i) => (len(i) > len(best) ? i : best), 0), a = ring[k]!, b = ring[(k + 1) % ring.length]!, mid: UV = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const path = [mid, ...range(ring.length).map((i) => ring[(k + 1 + i) % ring.length]!), mid].reverse().map((p) => corner(p));
  return { type: 'wallCourse', path, y: y0, height: y1 - y0, depth, colour, ...(stone ? { surface: 'stone' as const, mortar: JOINT } : {}) };
}
export const parapet = (ring: readonly UV[], roof: number, top: number): RoofPart[] => [round(ring, roof, top - 0.09, 0.38, STAINED, true), round(grow(ring, 0.05), top - 0.1, top, 0.48, COPING)];

const MORE: Record<string, { w: number; strokes: Stroke[] }> = {
  8: { w: 0.6, strokes: [[0.1, 0.52, 0.5, 0.52], [0.05, 0.6, 0.1, 0.95], [0.1, 0.97, 0.5, 0.97], [0.5, 0.95, 0.55, 0.6], [0, 0.08, 0.05, 0.48], [0.05, 0.03, 0.55, 0.03], [0.6, 0.08, 0.55, 0.48]] },
  1: { w: 0.3, strokes: [[0.2, 0, 0.2, 1], [0, 0.8, 0.2, 1]] }, '.': { w: 0.25, strokes: [[0, 0.1, 0.25, 0.1]] }, "'": { w: 0.1, strokes: [[0.05, 0.75, 0.05, 1]] },
};
export function words(F: Face, s: number, y: number, size: number, text: string, colour: string, out = 0.02, bold = 0.2): RoofPart[] {
  const of = (c: string): { w: number; strokes: Stroke[] } | undefined => MORE[c] ?? GLYPHS[c], width = [...text].reduce((t, c) => t + (of(c)?.w ?? 0.3) + 0.2, -0.2) * size, h = (bold * size) / 2;
  let u = s - width / 2;
  const parts: RoofPart[] = [];
  for (const c of text) {
    const g = of(c);
    for (const [a, b, d, e] of g?.strokes ?? []) {
      const l = Math.hypot(d - a, e - b), du = ((d - a) / l) * h, dv = ((e - b) / l) * h, p = (x: number, v: number, k: 1 | -1): [number, number] => [u + x * size - k * dv, y + v * size + k * du];
      parts.push(F.solid([p(a, b, 1), p(d, e, 1), p(d, e, -1), p(a, b, -1)], out - 0.05, out, colour));
    }
    u += ((g?.w ?? 0.3) + 0.2) * size;
  }
  return parts;
}
