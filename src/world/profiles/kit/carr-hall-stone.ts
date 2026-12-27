import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import { corner, type UV } from './carr-hall-plan.ts';
import { GLYPHS, type Stroke } from './lettering.ts';
import { nearOnly } from './near-only.ts';
import type { Face } from './stonework.ts';


export const WALL = '#afa593', JOINT = '#8f8471';
export const SMOOTH = '#bab09e', FOOT = '#b6ac9a', SEAM = '#988d78', COPING = '#a29a89', LIGHT = '#d3cbbb';
const TONES = ['#bfb39f', '#a09583', '#a0957f', '#bdb3a3', '#a69780', '#9c917e', '#b5a389', '#9a8d7d'], ROUGH = ['#9b907c', '#90856f', '#a29782', '#968b77'], SOOT = '#776e5e';
export const FRAME = '#c9cac4', TRIM = '#b0a797', GLASS = '#39414a', GILT = '#a88c43', COPPER = '#7fb09c', PATINA = '#5f8f7e', BRONZE = '#46504a', IRON = '#1d1f20', CONCRETE = '#a9a498', PAVING = '#b3aea3';
export const YEW = ['#37452a', '#3f4d2e', '#33412a', '#485632'] as const;

export const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
export const dice = (seed: number): (() => number) => { let g = seed; return () => { g = (g * 48271) % 2147483647; return g / 2147483647; }; };

export type Pt = readonly [s: number, y: number];
export interface Box { s0: number; s1: number; y0: number; y1: number }
export const slab = (F: Face, s0: number, s1: number, y0: number, y1: number, t1: number, colour: string, t0 = -0.05): RoofPart => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], t0, t1, colour);
const quad = (F: Face, b: Box): CrystalPoint[] => [F.at3(b.s0, 0, b.y0), F.at3(b.s1, 0, b.y0), F.at3(b.s1, 0, b.y1), F.at3(b.s0, 0, b.y1)];

export class Dressing {
  private flat = new Map<string, { colour: string; mid: number; h: number; out: number; faces: CrystalPoint[][] }>();
  private joints: CrystalPoint[][] = [];
  private rough: RoofPart[] = [];
  private next = dice(1954);

  paint(F: Face, s0: number, s1: number, y0: number, y1: number, colour: string, out = 0.014): void {
    const mid = Math.round(((y0 + y1) / 2) * 1000) / 1000, h = Math.round((y1 - y0) * 1000) / 1000, key = [colour, mid, h, out].join();
    if (!this.flat.has(key)) this.flat.set(key, { colour, mid, h, out, faces: [] });
    this.flat.get(key)!.faces.push(quad(F, { s0, s1, y0: mid - h / 2 - 0.001, y1: mid + h / 2 + 0.001 }));
  }

  dress(F: Face, s: number, y: number, w: number, h: number, o: { head?: boolean; jamb?: number } = {}): Box {
    const { head = true, jamb = 0.2 } = o, a = w / 2;
    for (const k of [-1, 1]) this.paint(F, Math.min(s + k * a, s + k * (a + jamb)), Math.max(s + k * a, s + k * (a + jamb)), y - 0.06, y + h, SMOOTH);
    if (head) this.paint(F, s - a - jamb, s + a + jamb, y + h, y + h + 0.24, SMOOTH, 0.034);
    this.paint(F, s - a - 0.06, s + a + 0.06, y - 0.07, y - 0.005, SMOOTH, 0.062);
    return { s0: s - a - jamb, s1: s + a + jamb, y0: y - 0.1, y1: y + h + (head ? 0.24 : 0) };
  }

  stone(F: Face, b: Box, open: readonly Box[] = [], o: { high?: number; share?: number } = {}): void {
    const { high = 9, share = 0.8 } = o, { s0, s1, y0, y1 } = b, next = this.next;
    if (s1 - s0 < 0.5 || y1 - y0 < 0.3) return;
    const near = open.filter((h) => h.s1 > s0 && h.s0 < s1 && h.y1 > y0 && h.y0 < y1);
    const cuts = [...new Set([y0, y1, ...near.flatMap((h) => [h.y0, h.y1])])].filter((y) => y >= y0 && y <= y1).sort((m, n) => m - n);
    for (let k = 0; k + 1 < cuts.length; k++) {
      const v0 = cuts[k]!, v1 = cuts[k + 1]!;
      let u = s0;
      if (v1 - v0 < 0.02) continue;
      for (const h of near.filter((q) => q.y0 < v1 - 1e-6 && q.y1 > v0 + 1e-6).sort((m, n) => m.s0 - n.s0)) { if (h.s0 - u > 0.05) this.joints.push(quad(F, { s0: u, s1: h.s0, y0: v0, y1: v1 })); u = Math.max(u, h.s1); }
      if (s1 - u > 0.05) this.joints.push(quad(F, { s0: u, s1, y0: v0, y1: v1 }));
    }
    const free = (a: number, c: number, y: number, h: number): boolean => a > s0 + 0.03 && c < s1 - 0.03 && y > y0 && y + h < y1 && near.every((q) => c < q.s0 - 0.03 || a > q.s1 + 0.03 || y + h < q.y0 - 0.02 || y > q.y1 + 0.02);
    const scatter = (cw: number, ch: number, chance: number, long: () => number, lay: (s: number, l: number, y: number) => void): void => {
      const cols = Math.max(1, Math.round((s1 - s0) / cw)), rows = Math.max(1, Math.round((y1 - y0) / ch)), w = (s1 - s0) / cols, h = (y1 - y0) / rows;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        if (next() > chance) continue;
        for (let go = 0; go < 4; go++) {
          const l = Math.min(long(), s1 - s0 - 0.1), s = s0 + (c + (r % 2) * 0.5 - 0.25 + next() * 0.75) * w, y = Math.round((y0 + (r + next()) * h) / 0.15) * 0.15;
          if (free(s, s + l, y, 0.15)) { lay(s, l, y); break; }
        }
      }
    };
    scatter(1.05, 0.42, 0.8, () => 0.45 + next() * 0.75, (s, l, y) => this.paint(F, s, s + l, y + 0.008, y + 0.142, next() < 0.06 ? LIGHT : TONES[Math.floor(next() * TONES.length)]!, 0.012));
    scatter(1.15, 0.6, share, () => 0.28 + next() * 0.38, (s, l, y) => {
      const colour = ROUGH[Math.floor(next() * ROUGH.length)]!;
      this.paint(F, s + 0.02, s + l * 0.94, y - 0.012, y + 0.034, SOOT, 0.022);
      if (y > high) { this.paint(F, s, s + l, y + 0.034, y + 0.11, colour, 0.018); return; }
      const e = 0.05 + next() * 0.06, m = 0.04 + next() * 0.05, d = 0.035 + next() * 0.035;
      const pts = [[s, y + 0.01, -0.02], [s + l, y + 0.01, -0.02], [s + l, y + 0.115, -0.02], [s, y + 0.115, -0.02], [s + e, y + 0.025 + m * 0.7, d], [s + l - m, y + 0.02 + e * 0.7, d * 0.8], [s + l - e, y + 0.1, d * 0.7], [s + m, y + 0.105, d * 0.8]] as const;
      this.rough.push({ type: 'crystal', colour, corners: pts.map(([p, v, t]) => F.at3(p, t, v)) });
    });
  }

  foot(F: Face, s0: number, s1: number, y1: number, tall: number, out = 0.03): RoofPart[] {
    const rows = Math.round(y1 / tall);
    for (const r of range(rows)) {
      const n = Math.max(1, Math.round((s1 - s0) / 1.15)), w = (s1 - s0) / n;
      if (r) this.paint(F, s0, s1, r * tall - 0.006, r * tall + 0.006, SEAM, out + 0.006);
      for (const i of range(n)) { const s = s0 + (i + (r % 2 ? 0.5 : 0.12)) * w; if (s > s0 + 0.1 && s < s1 - 0.1) this.paint(F, s - 0.006, s + 0.006, r * tall, (r + 1) * tall, SEAM, out + 0.006); if (this.next() < 0.3) this.paint(F, s, Math.min(s1, s + w), r * tall + 0.01, (r + 1) * tall - 0.01, this.next() < 0.5 ? '#aca18e' : '#bfb5a4', out + 0.004); }
    }
    return [slab(F, s0, s1, 0, y1, out, FOOT)];
  }

  parts(): RoofPart[] {
    return [
      { type: 'scoreLines', faces: this.joints, dir: 'courses', pitch: 0.3, start: 0.15, width: 0.012, out: 0.009, colour: JOINT },
      ...[...this.flat.values()].map(({ colour, mid, h, out, faces }): RoofPart => ({ type: 'scoreLines', faces, dir: 'courses', pitch: 99, start: mid, width: h, out, colour })),
      ...nearOnly(this.rough),
    ];
  }
}

export function round(ring: readonly UV[], out: number, y0: number, y1: number, depth: number, colour: string): RoofPart {
  const n = ring.length, len = (i: number): number => { const a = ring[i]!, b = ring[(i + 1) % n]!; return Math.hypot(b[0] - a[0], b[1] - a[1]); };
  const grown = ring.map((p, i): UV => {
    const nor = (q: UV, r: UV): UV => { const l = Math.hypot(r[0] - q[0], r[1] - q[1]); return [(r[1] - q[1]) / l, -(r[0] - q[0]) / l]; };
    const m = nor(ring[(i + n - 1) % n]!, p), o = nor(p, ring[(i + 1) % n]!), x = m[0] + o[0], y = m[1] + o[1], k = (2 * out) / (x * x + y * y);
    return [p[0] + x * k, p[1] + y * k];
  });
  const k = range(n).reduce((best, i) => (len(i) > len(best) ? i : best), 0), a = grown[k]!, b = grown[(k + 1) % n]!, mid: UV = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  return { type: 'wallCourse', path: [mid, ...range(n).map((i) => grown[(k + 1 + i) % n]!), mid].reverse().map((p) => corner(p)), y: y0, height: y1 - y0, depth, colour };
}

const MORE: Record<string, { w: number; strokes: Stroke[] }> = { '.': { w: 0.2, strokes: [[0, 0.08, 0.2, 0.08]] }, "'": { w: 0.1, strokes: [[0.05, 0.72, 0.05, 1]] } };
export function words(F: Face, s: number, y: number, size: number, text: string, colour: string, out: number, bold = 0.16): RoofPart[] {
  const h = (bold * size) / 2, parts: RoofPart[] = [];
  let u = s;
  for (const c of text) {
    const g = MORE[c] ?? GLYPHS[c];
    for (const [a, b, d, e] of g?.strokes ?? []) {
      const l = Math.hypot(d - a, e - b), du = ((d - a) / l) * h, dv = ((e - b) / l) * h, p = (x: number, v: number, k: 1 | -1): [number, number] => [u + x * size - k * dv, y + v * size + k * du];
      parts.push(F.solid([p(a, b, 1), p(d, e, 1), p(d, e, -1), p(a, b, -1)], out - 0.05, out, colour));
    }
    u += ((g?.w ?? 0.35) + 0.24) * size;
  }
  return parts;
}
