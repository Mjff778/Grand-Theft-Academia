import type { RunsFace } from '../../appearance/parts/brick-runs.ts';
import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { StripWindow } from '../../appearance/parts/strip-windows.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import { nearOnly } from './near-only.ts';
import { freeFace, packFace, type AB, type Floor } from './sorbara-hall-plan.ts';
import type { Face } from './stonework.ts';


export const BRICK = '#c2b39d', MORTAR = '#a59981', SOLDIER = '#b4a68c', SHADE = '#a3967e';
export const STONE = '#b0a699', SEAM = '#948b80', LEDGE = '#978d82', COPING = '#cfcbc0';
export const SLATE = '#505255', SLATE_LINE = '#424446', CREAM = '#bdb7a5', CREAM_DARK = '#9d9683', GUTTER = '#6f6656', PIPE = '#978e7b', VERGE = '#4f5752', COPPER = '#66726a';
export const TAUPE = '#8c8374', SASH = '#aca594', GLASS = '#2f353a', IRON = '#1f2224', DARK = '#26292c';
const PANES = [GLASS, GLASS, '#363c41', '#282d32', '#3d454c', '#2f353a', '#33393e', '#4b5052', '#62655f'];

export const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
export const dice = (seed: number): (() => number) => { let g = seed; return () => { g = (g * 48271) % 2147483647; return g / 2147483647; }; };
export type Pt = readonly [s: number, y: number];

export interface Front { F: Face; q(x: number): number }
export function front(side: 'n' | 'e' | 's' | 'w', line: number, lo: number, hi: number, free = false): Front {
  const p = (x: number): AB => (side === 'n' || side === 's' ? [x, line] : [line, x]), turned = side === 'n' || side === 'e', make = free ? freeFace : packFace;
  return turned ? { F: make(p(hi), p(lo)), q: (x) => hi - x } : { F: make(p(lo), p(hi)), q: (x) => x - lo };
}
export const raised = (W: Front, d: number): Front => ({ ...W, F: { ...W.F, at: (s, t) => W.F.at(s, t + d), at3: (s, t, y) => W.F.at3(s, t + d, y), solid: (p, t0, t1, c) => W.F.solid(p, t0 + d, t1 + d, c) } });

export function slab(W: Front, x0: number, x1: number, y0: number, y1: number, t1: number, colour: string, t0 = -0.05): RoofPart {
  const [s0, s1] = [Math.min(W.q(x0), W.q(x1)), Math.max(W.q(x0), W.q(x1))];
  return W.F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], t0, t1, colour);
}
export const shape = (W: Front, x: number, pts: readonly Pt[], t0: number, t1: number, colour: string): RoofPart => W.F.solid(pts.map(([d, y]): Pt => [W.q(x) + d, y]), t0, t1, colour);
export const ledge = (W: Front, x0: number, x1: number, y0: number, y1: number, fall: number, out: number, colour: string): RoofPart =>
  ({ type: 'crystal', colour, corners: [W.q(x0), W.q(x1)].flatMap((s) => [W.F.at3(s, -0.05, y0), W.F.at3(s, out, y0), W.F.at3(s, out, y1 - fall), W.F.at3(s, -0.05, y1)]) });
export const brick = (W: Front, x0: number, x1: number, y0: number, y1: number, out = 0.012, depth = 0.09, closed = false): RoofPart => {
  const [s0, s1] = [Math.min(W.q(x0), W.q(x1)), Math.max(W.q(x0), W.q(x1))];
  return { type: 'wallCourse', path: [W.F.at(s0, out), W.F.at(s1, out)], y: y0, height: y1 - y0, depth, surface: 'brick', mortar: MORTAR, colour: BRICK, closed };
};
export const gableBrick = (W: Front, x: number, half: number, y0: number, y1: number, step = 0.3): RoofPart[] => {
  const n = Math.floor((y1 - y0) / step);
  return range(n).flatMap((i) => { const h = half * (1 - ((i + 1) * step) / (y1 - y0)); return h > 0.12 ? [brick(W, x - h, x + h, y0 + i * step, y0 + (i + 1) * step)] : []; });
};

export class Joinery {
  private windows = new Map<string, StripWindow[]>();
  private plates = new Map<string, { colour: string; y: number; h: number; t: number; faces: CrystalPoint[][] }>();
  private lines = new Map<string, { colour: string; dir: 'courses' | 'ribs'; pitch: number; width: number; start: number; faces: CrystalPoint[][] }>();
  private solids: RoofPart[] = [];
  private runs: RunsFace[] = [];
  private next = dice(4711);

  quad(W: Front, x0: number, x1: number, y0: number, y1: number, t: number): CrystalPoint[] {
    const [s0, s1] = [Math.min(W.q(x0), W.q(x1)), Math.max(W.q(x0), W.q(x1))];
    return [W.F.at3(s0, t, y0), W.F.at3(s1, t, y0), W.F.at3(s1, t, y1), W.F.at3(s0, t, y1)];
  }
  plate(W: Front, x0: number, x1: number, y0: number, y1: number, t: number, colour: string): void {
    const key = [colour, t.toFixed(3), y0.toFixed(3), y1.toFixed(3)].join(), one = this.plates.get(key) ?? { colour, y: (y0 + y1) / 2, h: y1 - y0, t, faces: [] };
    one.faces.push(this.quad(W, x0, x1, y0 - 0.01, y1 + 0.01, 0));
    this.plates.set(key, one);
  }
  joints(W: Front, x0: number, x1: number, y0: number, y1: number, t: number, o: { colour?: string; dir?: 'courses' | 'ribs'; pitch?: number; width?: number; start?: number } = {}): void {
    const { colour = SEAM, dir = 'courses', pitch = 0.38, width = 0.014, start = 0 } = o, key = [colour, dir, pitch, width, start].join(), one = this.lines.get(key) ?? { colour, dir, pitch, width, start, faces: [] };
    one.faces.push(this.quad(W, x0, x1, y0, y1, t));
    this.lines.set(key, one);
  }
  line(faces: CrystalPoint[][], colour: string, pitch: number, width: number): void {
    const key = `slope${colour}`, one = this.lines.get(key) ?? { colour, dir: 'courses' as const, pitch, width, start: 0.1, faces: [] };
    one.faces.push(...faces); this.lines.set(key, one);
  }
  rough(W: Front, x0: number, x1: number, y0: number, y1: number, t: number): void { const s = [W.q(x0), W.q(x1)].sort((p, q) => p - q); this.runs.push({ left: W.F.at(s[0]!, t), right: W.F.at(s[1]!, t), y0, y1 }); }
  near(...parts: RoofPart[]): void { this.solids.push(...parts); }

  window(W: Front, x: number, [sill, head]: Floor, o: { n?: number; w?: number; bars?: number[]; bare?: boolean; frame?: string; glass?: string; bar?: number; lights?: readonly number[] } = {}): void {
    const { n = 2, w = 1.05, bars = [0.62], bare = false, frame = STONE, bar = 0.085 } = o, x0 = x - w / 2, x1 = x + w / 2, s = [W.q(x0), W.q(x1)].sort((p, q) => p - q), key = `${frame},${bar}`;
    this.windows.set(key, [...(this.windows.get(key) ?? []), { left: W.F.at(s[0]!, 0), right: W.F.at(s[1]!, 0), y: sill, height: head - sill, lights: o.lights ?? range(n).map(() => 1), glass: o.glass ?? PANES[Math.floor(this.next() * PANES.length)]! }]);
    for (const k of bars) { const y = sill + 0.06 + (head - sill - 0.12) * k; this.plate(W, x0 + 0.05, x1 - 0.05, y - 0.018, y + 0.018, 0.095, SASH); }
    for (const i of range(n)) { const l = (x1 - x0) / n, c = x0 + (i + 0.5) * l; for (const d of [-1, 1]) this.plate(W, c + d * (l / 2 - 0.062) - 0.018, c + d * (l / 2 - 0.062) + 0.018, sill + 0.05, head - 0.05, 0.094, SASH); }
    if (bare) return;
    this.plate(W, x0 - 0.12, x1 + 0.12, sill - 0.1, head + 0.12, 0.062, STONE);
    this.joints(W, x0 - 0.2, x1 + 0.2, head + 0.12, head + 0.35, 0.02, { colour: SHADE, dir: 'ribs', pitch: 0.085, width: 0.012 });
    this.solids.push(ledge(W, x0 - 0.2, x1 + 0.2, sill - 0.13, sill, 0.05, 0.17, STONE));
  }

  parts(): RoofPart[] {
    return [
      ...[...this.windows].map(([key, windows]): RoofPart => { const [colour, bar] = key.split(',') as [string, string]; return { type: 'stripWindows', windows, bar: +bar, deep: 0.14, out: 0.08, colour }; }),
      ...[...this.plates.values()].map(({ colour, y, h, t, faces }): RoofPart => ({ type: 'scoreLines', faces, dir: 'courses', pitch: 60, start: y, width: h, out: t, colour })),
      ...[...this.lines.values()].map(({ colour, dir, pitch, width, start, faces }): RoofPart => ({ type: 'scoreLines', faces, dir, pitch, width, start, out: 0.012, colour })),
      ...(this.runs.length ? [{ type: 'brickRuns', faces: this.runs, share: 0.55, colours: ['#9d917a', '#d0c5ae', '#8b806b', '#b1a58c'], longest: 2, out: 0.03, seed: 5 } as RoofPart] : []),
      ...nearOnly(this.solids),
    ];
  }
}
