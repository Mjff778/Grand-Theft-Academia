import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { StripWindow } from '../../appearance/parts/strip-windows.ts';
import type { LocalXZ, RoofPart } from '../../appearance/profile.ts';
import { exact, turn, wall, type UV } from './brennan-hall-plan.ts';
import { nearOnly } from './near-only.ts';
import { piecesOn, type Pt } from './newman-centre-pieces.ts';
import type { Side } from './newman-centre-plan.ts';
import { archOutline, ringStones, type Face } from './stonework.ts';


export const WALL = '#c9bfae', JOINT = '#9f9381';
export const SMOOTH = '#cbbda6', SMOOTH2 = '#bbad96', COPING = '#a19582', STAINED = '#a09484', MOULD = '#867a69';
const TONES = ['#d2c7b5', '#bbaf9c', '#c2b49b', '#bab2a5', '#cdc0a8', '#ada28f'], ROUGH = ['#b3a68f', '#bfb09a', '#a99b84', '#b5aa98'], SOOT = '#968a78', RUST = ['#8f5f3f', '#7a4f38', '#a2764c'];
export const FRAME = '#b3b7b8', BAR = '#aeb3b4', GLASS = '#2b3138', SLATE = '#777772', SLATE_LINE = '#60625e', COPPER = '#88a89e', COPPER_DARK = '#5b7a71', HALL_COPPER = '#8a9f97', HALL_SEAM = '#5f726b', IRON = '#1f2224';
export const CONCRETE = '#aba49a', SEAM = '#8d897f', AGGREGATE = '#7d766a';
export const METAL = '#555b5f', METAL_SEAM = '#676d71', METAL_EDGE = '#42484c', LOUVRE = '#59564f';
export const ROOFING = '#847d73', ROOFING_RED = '#7c675c', STEP = '#aaa296', PAVING = '#b1ada4', WHITE = '#d5d6d3';
const PANES = ['#2b3138', '#31373e', '#38444f', '#272b30', '#434c55', '#2e3236'];

export const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
export const dice = (seed: number): (() => number) => { let g = seed; return () => { g = (g * 48271) % 2147483647; return g / 2147483647; }; };

const planFace = (l: UV, r: UV): Side => ({ F: wall(l, r), s: (at) => at });
export const house = piecesOn({ ab: (u: number, v: number): LocalXZ => exact(u, v), side: (l, r) => planFace(l, r) });
export const centre = piecesOn({ ab: (p: number, q: number): LocalXZ => exact(...turn(p, q)), side: (l, r) => planFace(turn(...l), turn(...r)) });

export interface Front { F: Face; q(x: number): number; a: number; b: number }
export const front = (left: UV, right: UV, a = 0, b?: number): Front => { const F = wall(left, right), e = b ?? a + F.length, k = F.length / (e - a); return { F, q: (x) => (x - a) * k, a, b: e }; };
export const raised = (W: Front, d: number): Front => ({ ...W, F: { ...W.F, at: (s, t) => W.F.at(s, t + d), at3: (s, t, y) => W.F.at3(s, t + d, y), solid: (pts, t0, t1, colour) => W.F.solid(pts, t0 + d, t1 + d, colour) } });
const span = (W: Front, x0: number, x1: number): [number, number] => { const a = W.q(x0), b = W.q(x1); return a < b ? [a, b] : [b, a]; };
export function slab(W: Front, x0: number, x1: number, y0: number, y1: number, t1: number, colour: string, t0 = -0.05): RoofPart & { type: 'crystal' } {
  const [s0, s1] = span(W, x0, x1);
  return W.F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], t0, t1, colour);
}
export const quad = (W: Front, x0: number, x1: number, y0: number, y1: number, t = 0): CrystalPoint[] => { const [s0, s1] = span(W, x0, x1); return [W.F.at3(s0, t, y0), W.F.at3(s1, t, y0), W.F.at3(s1, t, y1), W.F.at3(s0, t, y1)]; };
export const weather = (W: Front, x0: number, x1: number, y0: number, y1: number, out: number, colour: string, lip = 0.05): RoofPart & { type: 'crystal' } => {
  const [s0, s1] = span(W, x0, x1);
  return { type: 'crystal', colour, corners: [s0, s1].flatMap((s) => [W.F.at3(s, -0.03, y0), W.F.at3(s, out, y0), W.F.at3(s, out, y0 + lip), W.F.at3(s, -0.03, y1)]) };
};
export const course = (path: readonly UV[], y0: number, y1: number, out: number, colour: string, o: { stone?: boolean; depth?: number; closed?: boolean } = {}): RoofPart =>
  house.course(path, y0, y1, out, colour, o.stone ? 'stone' : undefined, o.stone ? JOINT : undefined, { ...(o.depth ? { depth: o.depth } : {}), closed: o.closed ?? true });

export interface Hole { x0: number; x1: number; y0: number; y1: number }
export interface Light { sash?: boolean; frame?: string; glass?: string; sill?: string; plain?: boolean }

export class Masonry {
  private windows = new Map<string, StripWindow[]>();
  private tones = new Map<string, CrystalPoint[][]>();
  private leads = new Map<number, CrystalPoint[][]>();
  private bars: CrystalPoint[][] = [];
  private seams: CrystalPoint[][] = [];
  private small: RoofPart[] = [];
  private next = dice(1938);

  pane(W: Front, x: number, w: number, y0: number, y1: number, o: { frame?: string; glass?: string; lights?: readonly number[] } = {}): void {
    const c = W.q(x), at = (s: number): LocalXZ => W.F.at(s, 0.035), frame = o.frame ?? FRAME;
    this.windows.set(frame, [...(this.windows.get(frame) ?? []), { left: at(c - w / 2), right: at(c + w / 2), y: y0, height: y1 - y0, ...(o.lights ? { lights: o.lights } : {}), glass: o.glass ?? PANES[Math.floor(this.next() * PANES.length)]! }]);
  }
  small3(W: Front, x: number, w: number, y0: number, y1: number, cols: number): void {
    const g = Math.round(((w - 0.1) / cols) * 100) / 100, q = quad(W, x - w / 2 + 0.05, x + w / 2 - 0.05, y0 + 0.05, y1 - 0.05, 0.06);
    this.leads.set(g, [...(this.leads.get(g) ?? []), q]); this.bars.push(q);
  }
  row(W: Front, xs: readonly number[], w: number, y0: number, y1: number, o: Light = {}): Hole {
    const lo = Math.min(...xs) - w / 2, hi = Math.max(...xs) + w / 2, j = 0.14, T = 0.085;
    for (const x of xs) {
      this.pane(W, x, w, y0, y1, { ...(o.frame ? { frame: o.frame } : {}), ...(o.glass ? { glass: o.glass } : {}) });
      this.small3(W, x, w, y0, y1, 3);
      if (o.sash !== false) this.small.push(slab(W, x - w / 2 + 0.03, x + w / 2 - 0.03, y0 + (y1 - y0) * 0.48, y0 + (y1 - y0) * 0.48 + 0.055, 0.075, o.frame ?? FRAME, 0.02));
    }
    const sorted = [...xs].sort((a, b) => a - b), posts = sorted.slice(1).map((x, i) => [sorted[i]! + w / 2, x - w / 2] as const);
    this.small.push(
      slab(W, lo - j, lo, y0, y1, T, SMOOTH), slab(W, hi, hi + j, y0, y1, T, SMOOTH), slab(W, lo - j, hi + j, y1, y1 + 0.2, T, SMOOTH2), ...posts.map(([a, b]) => slab(W, a, b, y0, y1, T, SMOOTH)),
      slab(W, lo, hi, y1 - 0.045, y1, 0.07, '#5d584f', 0.02), weather(W, lo - j - 0.03, hi + j + 0.03, y0 - 0.14, y0 + 0.02, 0.15, o.sill ?? SMOOTH, 0.06),
    );
    return { x0: lo - j, x1: hi + j, y0: y0 - 0.14, y1: y1 + 0.2 };
  }
  lancet(W: Front, x: number, w: number, y0: number, y1: number): Hole {
    const s = W.q(x), rise = w * 0.62, spring = y1 - rise, F = W.F, ring = archOutline(s, y0, w, spring, rise, 6);
    this.small.push(
      ...ringStones(F, s, w, spring, SMOOTH, { deep: 0.2, out: 0.075, k: 6, rise }), slab(W, x - w / 2 - 0.2, x - w / 2, y0, spring, 0.075, SMOOTH), slab(W, x + w / 2, x + w / 2 + 0.2, y0, spring, 0.075, SMOOTH),
      weather(W, x - w / 2 - 0.22, x + w / 2 + 0.22, y0 - 0.12, y0 + 0.03, 0.14, SMOOTH2), slab(W, x - w / 2 - 0.2, x + w / 2 + 0.2, y0 - 0.17, y0 - 0.12, 0.1, COPPER),
      slab(W, x - w / 2, x + w / 2, y0 + 1.42, y0 + 1.48, 0.065, FRAME, 0.02), ...ringStones(F, s, w - 0.12, spring, FRAME, { deep: 0.06, out: 0.06, k: 6, rise: rise - 0.06, t0: 0.02 }), ...[-1, 1].map((k) => slab(W, x + k * (w / 2 - 0.03) - 0.03, x + k * (w / 2 - 0.03) + 0.03, y0, spring, 0.06, FRAME, 0.02)),
    );
    this.small3(W, x, w, y0, spring + 0.1, 3);
    this.arched.push({ ...F.solid(ring, -0.05, -0.012, BAR), glass: PANES[Math.floor(this.next() * PANES.length)]!, bands: [{ from: F.at3(s, 0, y0 + 0.02), to: F.at3(s, 0, y1), width: w - 0.02 }] });
    return { x0: x - w / 2 - 0.2, x1: x + w / 2 + 0.2, y0: y0 - 0.17, y1: y1 + 0.2 };
  }
  private arched: RoofPart[] = [];
  add(...parts: RoofPart[]): void { this.small.push(...parts); }

  stone(W: Front, x0: number, x1: number, y0: number, y1: number, open: readonly Hole[] = [], o: { within?: (s: number, y: number) => boolean; rough?: number; stain?: number } = {}): void {
    const [s0, s1] = span(W, x0, x1), next = this.next, { rough = 0.42, stain = 0.6 } = o;
    if (s1 - s0 < 0.6 || y1 - y0 < 0.5) return;
    const holes = open.map((h) => { const [a, b] = span(W, h.x0, h.x1); return { a: a - 0.03, b: b + 0.03, y0: h.y0 - 0.02, y1: h.y1 + 0.02 }; });
    const free = (a: number, b: number, y: number, h: number): boolean => a > s0 + 0.02 && b < s1 - 0.02 && y >= y0 - 0.001 && y + h <= y1 + 0.001 && holes.every((c) => b < c.a || a > c.b || y + h < c.y0 || y > c.y1) && (!o.within || [a, b].every((s) => o.within!(s, y + h)));
    const lay = (colour: string, a: number, l: number, y: number, h: number, t = 0): void => { this.tones.set(colour, [...(this.tones.get(colour) ?? []), [W.F.at3(a, t, y), W.F.at3(a + l, t, y), W.F.at3(a + l, t, y + h), W.F.at3(a, t, y + h)]]); };
    const each = (cw: number, ch: number, chance: number, long: () => number, h: number, go: (s: number, l: number, y: number) => void): void => {
      const cols = Math.max(1, Math.round((s1 - s0) / cw)), rows = Math.max(1, Math.round((y1 - y0) / ch)), w = (s1 - s0) / cols, g = (y1 - y0) / rows;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        if (next() > chance) continue;
        for (let k = 0; k < 4; k++) {
          const l = Math.min(long(), s1 - s0 - 0.1), s = s0 + (c + (r % 2) * 0.5 - 0.25 + next() * 0.75) * w, y = Math.round((y0 + (r + next()) * g) / 0.3) * 0.3;
          if (free(s, s + l, y, h)) { go(s, l, y); break; }
        }
      }
    };
    each(1.25, 0.6, 0.62, () => 0.5 + next() * 0.7, 0.3, (s, l, y) => lay(y > y1 - 0.75 && y1 > 5 && next() < stain ? STAINED : TONES[Math.floor(next() * TONES.length)]!, s, l, y + 0.015, 0.27));
    each(1.7, 1.2, rough, () => 0.45 + next() * 0.8, 0.3, (s, l, y) => {
      const colour = ROUGH[Math.floor(next() * ROUGH.length)]!;
      for (const k of next() > 0.6 && free(s, s + l, y + 0.3, 0.3) ? [0, 1] : [0]) {
        const a = s + k * (next() * 0.3 - 0.15), b = a + l, v = y + k * 0.3, d = 0.03 + next() * 0.04, e = 0.06 + next() * 0.08;
        if (!free(a, b, v, 0.3)) continue;
        this.small.push({ type: 'crystal', colour, corners: ([[a, v + 0.02, -0.02], [b, v + 0.02, -0.02], [b, v + 0.285, -0.02], [a, v + 0.285, -0.02], [a + e, v + 0.1 + next() * 0.06, d], [b - e * 0.7, v + 0.08 + next() * 0.08, d * 0.8], [b - e, v + 0.25, d * 0.7], [a + e * 0.7, v + 0.255, d * 0.8]] as const).map(([p, h, t]) => W.F.at3(p, t, h)) });
        lay(SOOT, a + 0.05, l * 0.8, v + 0.004, 0.03, 0.003);
      }
    });
    each(4.2, 2.1, 0.75, () => 0.35 + next() * 0.7, 0.2, (s, l, y) => { const c = RUST[Math.floor(next() * RUST.length)]!, h = 0.05 + next() * 0.07; lay(c, s, l, y + 0.06, h, 0.004); if (next() > 0.4) lay(c, s + l * 0.3, l * 0.5, y + 0.09 + h, 0.04, 0.004); });
  }
  jointed(W: Front, x0: number, x1: number, y0: number, y1: number, t: number): void { this.seams.push(quad(W, x0, x1, y0, y1, t)); }

  parts(): RoofPart[] {
    const flat = [...this.tones].flatMap(([colour, faces]) => { const by = new Map<number, CrystalPoint[][]>(); for (const f of faces) { const h = Math.round((f[2]![1] - f[0]![1]) * 100) / 100; by.set(h, [...(by.get(h) ?? []), f]); } return [...by].flatMap(([h, list]): RoofPart[] => laid(list, h, colour)); });
    return [
      ...[...this.windows].map(([colour, windows]): RoofPart => ({ type: 'stripWindows', windows, bar: 0.055, deep: 0.03, out: 0.012, colour })), ...this.arched,
      ...(this.bars.length ? [{ type: 'scoreLines', faces: this.bars, dir: 'courses', pitch: 0.27, width: 0.024, out: 0.004, colour: BAR } as RoofPart] : []),
      ...[...this.leads].map(([pitch, faces]): RoofPart => ({ type: 'scoreLines', faces, dir: 'ribs', pitch, width: 0.024, out: 0.004, colour: BAR })),
      ...(this.seams.length ? [{ type: 'scoreLines', faces: this.seams, dir: 'courses', pitch: 0.45, start: 0.1, width: 0.014, out: 0.006, colour: MOULD } as RoofPart] : []),
      ...flat, ...nearOnly(this.small),
    ];
  }
}
function laid(faces: CrystalPoint[][], h: number, colour: string): RoofPart[] {
  const by = new Map<number, CrystalPoint[][]>();
  for (const f of faces) { const l = Math.floor(Math.hypot(f[1]![0] - f[0]![0], f[1]![2] - f[0]![2]) * 10) / 10; if (l >= 0.1 && h > 0) by.set(l, [...(by.get(l) ?? []), f]); }
  return [...by].map(([l, list]) => ({ type: 'scoreLines', faces: list, dir: 'ribs', pitch: 50, width: l - 0.002, out: 0.012, colour }));
}
export const gableShape = (s0: number, s1: number, foot: number, shoulder: number, peak: number, at = (s0 + s1) / 2): Pt[] => [[s0, foot], [s1, foot], [s1, shoulder], [at, peak], [s0, shoulder]];
export const under = (s0: number, s1: number, shoulder: number, peak: number, at = (s0 + s1) / 2, d = 0.15) => (s: number, y: number): boolean => y < (s < at ? shoulder + ((peak - shoulder) * (s - s0)) / (at - s0) : shoulder + ((peak - shoulder) * (s1 - s)) / (s1 - at)) - d;
export function gable(W: Front, x0: number, x1: number, foot: number, shoulder: number, peak: number, x = (x0 + x1) / 2, thick = 0.45, kneeler = 0.3): RoofPart[] {
  const [s0, s1] = span(W, x0, x1), at = W.q(x), F = W.F, inside = under(s0, s1, shoulder, peak, at, 0.02), h = 0.6, out: RoofPart[] = [F.solid(gableShape(s0, s1, foot, shoulder, peak, at), -thick, 0, WALL)];
  for (let y = foot; y < peak - 0.3; y = Math.round((Math.floor(y / h + 1e-6) + 1) * h * 100) / 100) {
    const top = Math.min(Math.round((Math.floor(y / h + 1e-6) + 1) * h * 100) / 100, peak), reach = (from: number, to: number): number => { let a = from, b = to; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if (inside(m, top)) b = m; else a = m; } return b; };
    const l = inside(s0 + 0.001, top) ? s0 : reach(s0, at), r = inside(s1 - 0.001, top) ? s1 : reach(s1, at);
    if (r - l > 0.3) out.push({ type: 'wallCourse', path: [F.at(l, 0.012), F.at(r, 0.012)], y, height: top - y, depth: 0.1, colour: WALL, surface: 'stone', mortar: JOINT, closed: false });
  }
  const slope = (s: number, from: number): RoofPart[] => {
    const l = Math.hypot(at - s, peak - from), nx = ((from - peak) / l) * Math.sign(at - s), ny = Math.abs(at - s) / l, d = 0.17;
    const stone = (t0: number, t1: number, e: number, w: number, colour: string): RoofPart => F.solid([[s + nx * -e, from - ny * e], [s + nx * w, from + ny * w], [at, peak + w * (l / Math.abs(at - s))], [at, peak - e * (l / Math.abs(at - s))]], t0, t1, colour);
    return [stone(-thick - 0.06, 0.09, 0.02, d, COPING), ...nearOnly([stone(-0.03, 0.05, 0.1, -0.02, STAINED)])];
  };
  return [...out, ...slope(s0, shoulder), ...slope(s1, shoulder), ...[[s0, -1], [s1, 1]].map(([s, k]) => F.solid([[s! - k! * 0.35, shoulder - 0.32], [s! + k! * 0.05, shoulder - 0.32], [s! + k! * kneeler, shoulder - 0.05], [s! + k! * kneeler, shoulder + 0.13], [s! - k! * 0.3, shoulder + 0.4]], -thick - 0.05, 0.08, COPING))];
}

export class Slates {
  private rows: (readonly (readonly [number, number, number])[])[] = [];
  private odd = new Map<string, (readonly (readonly [number, number, number])[])[]>();
  private next = dice(77);
  slope(a: readonly [number, number, number], b: readonly [number, number, number], c: readonly [number, number, number], d: readonly [number, number, number], n = 0): void {
    this.rows.push([a, b, c, d]);
    const at = (s: number, t: number): [number, number, number] => { const m = (p: readonly number[], q: readonly number[], k: number): number[] => p.map((v, i) => v + (q[i]! - v) * k); return m(m(a, b, s), m(d, c, s), t) as [number, number, number]; };
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), h = Math.hypot(d[0] - a[0], d[1] - a[1], d[2] - a[2]), tones = ['#8f948c', '#6b716c', '#868078', '#77837a', '#928f82', '#6f7680', '#93795a'];
    for (let i = 0; i < n; i++) {
      const s = this.next() * 0.96, k = Math.floor((this.next() * 0.95 * (d[2] - a[2])) / 0.2), t = (k * 0.2 + 0.015) / (d[2] - a[2]), w = (0.3 + this.next() * 0.5) / l, colour = tones[Math.floor(this.next() * (this.next() > 0.75 ? 7 : 6))]!;
      if (h > 0 && s + w < 0.99 && t < 0.95) this.odd.set(colour, [...(this.odd.get(colour) ?? []), [at(s, t), at(s + w, t), at(s + w, t + 0.17 / (d[2] - a[2])), at(s, t + 0.17 / (d[2] - a[2]))]]);
    }
  }
  parts(): RoofPart[] {
    return [house.slates(this.rows, 0.2, SLATE_LINE, { width: 0.028, out: 0.018 }), ...[...this.odd].map(([colour, quads]) => { const p = house.slates(quads, 50, colour, { dir: 'ribs', out: 0.012 }) as RoofPart & { type: 'scoreLines' }; return { ...p, width: 0.29 }; })];
  }
}
export const gutter = (a: UV, b: UV, y: number, out: readonly [number, number]): RoofPart[] => {
  const [du, dv] = out, at = (p: UV, d: number, h: number): readonly [number, number, number] => [p[0] + du * d, p[1] + dv * d, h];
  return [house.hull('#4b5a55', ...[a, b].flatMap((p) => [at(p, 0, y - 0.14), at(p, 0.12, y - 0.14), at(p, 0.2, y - 0.05), at(p, 0.2, y), at(p, 0, y)])), ...nearOnly([house.hull(COPPER, ...[a, b].flatMap((p) => [at(p, 0.17, y - 0.02), at(p, 0.215, y - 0.02), at(p, 0.215, y + 0.03), at(p, 0.17, y + 0.03)]))])];
};
export const downpipe = (W: Front, x: number, y0: number, y1: number, colour = COPPER_DARK): RoofPart[] => nearOnly([
  slab(W, x - 0.055, x + 0.055, y0, y1 - 0.25, 0.14, colour, 0.02), slab(W, x - 0.13, x + 0.13, y1 - 0.32, y1, 0.22, colour, 0), ...range(4).map((i) => slab(W, x - 0.095, x + 0.095, y0 + 0.5 + ((y1 - y0 - 1.2) * i) / 3, y0 + 0.62 + ((y1 - y0 - 1.2) * i) / 3, 0.165, colour, 0)),
]);
