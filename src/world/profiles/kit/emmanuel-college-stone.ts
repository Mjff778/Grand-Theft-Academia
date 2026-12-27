import type { StripWindow } from '../../appearance/parts/strip-windows.ts';
import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import { nearOnly } from './near-only.ts';
import { bar, range, type Pt } from './newman-centre-pieces.ts';
import type { Face } from './stonework.ts';

export const RUBBLE = '#706e69', MORTAR = '#938c80';
export const LIME = '#aea697', LIME2 = '#988f81', WEATHER = '#928a7c', SHADE = '#6f685c', SETOFF = '#868075';
export const GLASS = '#2b3137', LEAD = '#83898b', PIPE = '#5f6465', IRON = '#2f3131', COPPER = '#858f88', OAK = '#38251c', OAK2 = '#492f22', STEP = '#aaa297', BLIND = '#a0988a';

const quad = (s0: number, s1: number, y0: number, y1: number): Pt[] => [[s0, y0], [s1, y0], [s1, y1], [s0, y1]];
export const lines = (F: Face, shape: readonly Pt[], t: number, dir: 'courses' | 'ribs', pitch: number, width: number, colour: string, start = 0): RoofPart =>
  ({ type: 'scoreLines', faces: [shape.map(([s, y]) => F.at3(s, t, y))], dir, pitch, start, width, out: 0.008, colour });
const COURSE = 0.35 / 3, JOINT = 0.16, TONES = ['#56534d', '#625f58', '#878176', '#9b9486'];
const LAID: CrystalPoint[][][] = TONES.map(() => []);
let seed = 7;
const next = (): number => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
export const beds = (F: Face, y0: number, y1: number, s0 = 0, s1 = F.length): RoofPart => {
  const n = Math.round((y1 - y0) * (s1 - s0) * 2.4);
  for (let i = 0; i < n; i++) {
    const l = 0.22 + next() * 0.45, s = s0 + 0.02 + next() * (s1 - s0 - l - 0.04), k = Math.ceil((y0 - JOINT) / COURSE + next() * ((y1 - y0) / COURSE - 1)), y = JOINT + k * COURSE;
    if (s > s0 && y + COURSE < y1) LAID[Math.floor(next() * TONES.length)]!.push(quad(s, s + l, y + 0.002, y + COURSE - 0.002).map(([u, v]) => F.at3(u, 0, v)));
  }
  return { type: 'scoreLines', faces: [quad(s0, s1, y0, y1).map(([s, y]) => F.at3(s, 0, y))], dir: 'courses', pitch: COURSE, start: JOINT, width: 0.018, out: 0.05, colour: MORTAR };
};
export const laid = (): RoofPart[] => LAID.map((faces, i) => ({ type: 'scoreLines', faces, dir: 'courses', pitch: COURSE, start: JOINT + COURSE / 2, width: COURSE - 0.018, out: 0.046, colour: TONES[i]! }));
export const wall = (F: Face, s0: number, s1: number, y0: number, y1: number, out = 0, depth = 0.4): RoofPart =>
  ({ type: 'wallCourse', path: [F.at(s0, out), F.at(s1, out)], y: y0, height: y1 - y0, depth, colour: RUBBLE, surface: 'rough-stone', mortar: MORTAR, closed: false });
export const sloped = (F: Face, s0: number, s1: number, y0: number, out0: number, y1: number, out1: number, colour = WEATHER, lip = 0.08, back = -0.05): RoofPart =>
  ({ type: 'crystal', colour, corners: [s0, s1].flatMap((s) => [F.at3(s, back, y0), F.at3(s, out0, y0), F.at3(s, out0, y0 + lip), F.at3(s, out1, y1), F.at3(s, back, y1)]) });
export const coping = (F: Face, s0: number, s1: number, y: number, thick = 0.42, colour = LIME2): RoofPart =>
  ({ type: 'crystal', colour, corners: [s0, s1].flatMap((s) => [F.at3(s, 0.1, y - 0.06), F.at3(s, 0.1, y + 0.05), F.at3(s, -0.04, y + 0.15), F.at3(s, -thick - 0.06, y + 0.12), F.at3(s, -thick - 0.06, y - 0.06)]) });
export const quoins = (F: Face, s: number, w: number, y0: number, y1: number, out = 0.075): RoofPart[] => {
  const n = Math.max(2, Math.round((y1 - y0) / 0.52)), h = (y1 - y0) / n;
  return nearOnly(range(n).filter((i) => i % 2 === 0).flatMap((i) => [-1, 1].map((k) => { const p = s + k * (w / 2 - 0.02), q = s + k * (w / 2 + 0.11); return bar(F, Math.min(p, q), Math.max(p, q), y0 + i * h, y0 + (i + 1) * h, out, '#a59d8e'); })));
};
export const spout = (F: Face, s: number, y: number): RoofPart[] => nearOnly([-1, 1].flatMap((k) => [bar(F, s + k * 0.15 - 0.09, s + k * 0.15 + 0.09, y - 0.95, y - 0.12, 0.085, LIME), bar(F, s + k * 0.24 - 0.12, s + k * 0.24 + 0.12, y - 0.42, y - 0.12, 0.08, LIME)]).concat([bar(F, s - 0.06, s + 0.06, y - 0.72, y - 0.12, 0.07, SHADE)]));

export const arch = (s: number, w: number, y: number, rise: number, g = 0, k = 5): Pt[] => {
  const W = w + g, H = rise + g * 1.25, half = range(k + 1).map((i): Pt => { const q = (Math.PI * i) / (3 * k); return [W * (1 - 2 * Math.cos(q)), (H * 2 * Math.sin(q)) / Math.sqrt(3)]; });
  return [...half.map(([x, v]): Pt => [s + x, y + v]), ...half.slice(0, -1).reverse().map(([x, v]): Pt => [s - x, y + v])];
};
export const archRing = (F: Face, s: number, w: number, y: number, rise: number, deep: number, t0: number, t1: number, colour: string, k = 5): RoofPart[] => {
  const p = arch(s, w, y, rise, 0, k), q = arch(s, w, y, rise, deep, k);
  return range(2 * k).map((i) => F.solid([p[i]!, p[i + 1]!, q[i + 1]!, q[i]!], t0, t1, colour));
};
export const halfAt = (v: number, w: number, y: number, rise: number, g = 0): number => {
  const p = arch(0, w, y, rise, g, 14);
  if (v <= y) return w + g;
  for (let i = 0; i < 14; i++) if (p[i + 1]![1] >= v) { const t = (v - p[i]![1]) / (p[i + 1]![1] - p[i]![1] || 1); return -(p[i]![0] + t * (p[i + 1]![0] - p[i]![0])); }
  return 0;
};
export const strokes = (F: Face, line: readonly Pt[], d: number, t0: number, t1: number, colour: string): RoofPart[] => line.slice(1).map((q, i) => {
  const p = line[i]!, l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = (d * (q[1] - p[1])) / (2 * l), v = (d * (q[0] - p[0])) / (2 * l);
  return F.solid([[p[0] - u, p[1] + v], [p[0] + u, p[1] - v], [q[0] + u, q[1] - v], [q[0] - u, q[1] + v]], t0, t1, colour);
});

const PANE = 0.1, MULLION = 0.2, FLAT = 0.085;
export interface Mullioned { lights: number; transoms?: readonly number[]; blind?: number; label?: boolean; jamb?: number; quoins?: boolean; heads?: boolean }
export function glazing() {
  const windows: StripWindow[] = [], parts: RoofPart[] = [];
  const pane = (F: Face, s: number, w: number, y0: number, y1: number, lights = 1): void => { windows.push({ left: F.at(s - w / 2, 0), right: F.at(s + w / 2, 0), y: y0, height: y1 - y0, ...(lights > 1 ? { lights: range(lights).map(() => 1) } : {}) }); };
  const heads = (F: Face, s: number, w: number, y1: number, n: number, colour = LIME2): void => {
    const g = w / n, h = Math.min(0.3, g * 0.55), r = g / 2 - 0.05;
    parts.push(...nearOnly(range(n).flatMap((i) => { const c = s - w / 2 + (i + 0.5) * g; return [-1, 1].flatMap((k) => [
      F.solid(k < 0 ? [[c - r, y1 - h], [c - r * 0.72, y1 - h * 0.45], [c - r * 0.3, y1 - 0.02], [c - r, y1 - 0.02]] : [[c + r, y1 - h], [c + r, y1 - 0.02], [c + r * 0.3, y1 - 0.02], [c + r * 0.72, y1 - h * 0.45]], 0.05, MULLION - 0.04, colour),
    ]); })));
  };
  return {
    parts, pane, heads,
    add(F: Face, s: number, w: number, y0: number, y1: number, o: Mullioned): void {
      const n = o.lights, j = o.jamb ?? 0.2, t = o.transoms ?? [], tiers = [y0, ...t, y1], from = tiers[o.blind ?? 0]!, g = w / n;
      parts.push(bar(F, s - w / 2 - j, s + w / 2 + j, y0 - 0.1, y1 + j, FLAT, LIME));
      pane(F, s, w, from, y1, n);
      if (o.blind) parts.push(bar(F, s - w / 2, s + w / 2, y0, from, PANE, BLIND), ...nearOnly(range(n + 1).map((i) => bar(F, s - w / 2 + i * g - 0.05, s - w / 2 + i * g + 0.05, y0, from, MULLION, LIME))));
      parts.push(
        ...nearOnly([
          sloped(F, s - w / 2 - j - 0.04, s + w / 2 + j + 0.04, y0 - 0.3, 0.24, y0 + 0.04, PANE, WEATHER, 0.1),
          bar(F, s - w / 2 - 0.09, s - w / 2, y0, y1, 0.15, LIME2), bar(F, s + w / 2, s + w / 2 + 0.09, y0, y1, 0.15, LIME2), bar(F, s - w / 2 - 0.09, s + w / 2 + 0.09, y1, y1 + 0.08, 0.17, LIME2),
          ...t.map((y) => sloped(F, s - w / 2, s + w / 2, y - 0.06, MULLION + 0.02, y + 0.08, PANE + 0.02, LIME, 0.07)),
          ...(o.label ? [bar(F, s - w / 2 - j - 0.1, s + w / 2 + j + 0.1, y1 + j, y1 + j + 0.12, 0.2, WEATHER)] : []),
        ]),
        ...(o.quoins === false ? [] : quoins(F, s, w + 2 * j - 0.02, y0 - 0.1, y1 + j)),
        ...(from < y1 ? [lines(F, quad(s - w / 2, s + w / 2, from, y1), PANE, 'courses', 0.36, 0.022, LEAD, y0 % 0.36), ...(n > 1 ? [lines(F, quad(s - w / 2 + g / 2, s + w / 2 - g / 2, from, y1), PANE, 'ribs', g, 0.02, LEAD)] : [])] : []),
      );
      if (o.heads !== false) for (const y of tiers.slice(1)) heads(F, s, w, y === y1 ? y1 : y - 0.05, n);
    },
    gothic(F: Face, s: number, w: number, o: { sill: number; spring: number; rise: number; lights: number; heads: number; frame?: number; kind: 'net' | 'pair' | 'three'; blind?: readonly [y0: number, y1: number]; hood?: boolean; quoins?: boolean }): void {
      const { sill, spring, rise, lights: n, heads: hy, frame = 0.24 } = o, g = (2 * w) / n, top = spring + rise, reach = (x: number): number => { let lo = spring, hi = top; for (let i = 0; i < 16; i++) { const m = (lo + hi) / 2; if (halfAt(m, w, spring, rise) > Math.abs(x - s)) lo = m; else hi = m; } return lo; };
      const mullions = range(n - 1).map((i) => s - w + (i + 1) * g), at = range(n).map((i) => s - w + (i + 0.5) * g), T0 = 0.05, T1 = 0.17;
      const head = (x: number, r: number, y: number, h: number, d = 0.055): RoofPart[] => strokes(F, arch(x, r, y, h, 0, 3), d, T0, T1, LIME);
      parts.push(
        F.solid([...arch(s, w + frame, spring, rise + frame * 1.1), [s + w + frame, sill - 0.12], [s - w - frame, sill - 0.12]], -0.05, 0.08, LIME),
        { ...F.solid([...arch(s, w, spring, rise), [s + w, sill], [s - w, sill]], -0.05, 0.09, LIME2), glass: GLASS, bands: [{ from: F.at3(s, 0.09, sill + 0.02), to: F.at3(s, 0.09, top), width: 2 * w - 0.02 }] },
        ...(o.blind ? [bar(F, s - w, s + w, o.blind[0], o.blind[1], 0.17, BLIND)] : []),
        ...nearOnly([
          ...archRing(F, s, w, spring, rise, 0.09, 0, 0.22, LIME2), bar(F, s - w - 0.09, s - w, sill, spring, 0.22, LIME2), bar(F, s + w, s + w + 0.09, sill, spring, 0.22, LIME2), ...archRing(F, s, w + 0.13, spring, rise + 0.16, 0.08, 0, 0.17, LIME),
          sloped(F, s - w - frame - 0.05, s + w + frame + 0.05, sill - 0.32, 0.24, sill + 0.03, 0.12, WEATHER, 0.1),
          ...(o.hood === false ? [] : [...archRing(F, s, w + frame, spring, rise + frame * 1.1, 0.09, 0, 0.26, WEATHER), ...[-1, 1].map((k) => bar(F, s + k * (w + frame + 0.1) - 0.1, s + k * (w + frame + 0.1) + 0.1, spring - 0.16, spring + 0.03, 0.24, WEATHER))]),
          ...mullions.map((x) => bar(F, x - 0.05, x + 0.05, sill, o.kind === 'net' || o.kind === 'pair' ? hy + 0.1 : reach(x) - 0.03, 0.2, LIME)),
          ...at.flatMap((x) => [...head(x, g / 2 - 0.02, hy - g * 0.35, g * 0.62, 0.07), ...head(x, g / 4, hy - g * 0.32, g * 0.36, 0.05)]),
          ...(o.blind ? [...o.blind.map((y) => bar(F, s - w, s + w, y - 0.07, y + 0.07, 0.22, LIME)), ...at.flatMap((x) => head(x, g / 2 - 0.05, o.blind![1] - 0.42, 0.24, 0.05)), ...at.flatMap((x) => head(x, g / 2 - 0.05, o.blind![0] - 0.4, 0.24, 0.05))] : []),
        ]),
        ...nearOnly(o.kind === 'net' ? range(4).flatMap((row) => {
          const y = hy + 0.3 + row * g * 1.02;
          return (row % 2 === 0 ? mullions : at).flatMap((x) => (Math.min(reach(x - g * 0.35), reach(x + g * 0.35)) > y + g * 0.35 ? [...head(x, g / 2, y, g * 0.7), ...head(x, g / 4, y + g * 0.05, g * 0.34, 0.04), ...[-1, 1].map((k) => bar(F, x + (k * g) / 2 - 0.028, x + (k * g) / 2 + 0.028, y - g * 0.36, y + 0.02, T1, LIME))] : []));
        }) : o.kind === 'pair' ? [
          ...[-1, 1].flatMap((k) => { const c = s + (k * w) / 2; return [...strokes(F, arch(c, w / 2 - 0.02, hy + 0.08, rise * 0.72, 0, 5), 0.07, T0, T1, LIME), bar(F, c - 0.03, c + 0.03, hy + 0.1, hy + rise * 0.62, T1, LIME), ...[-1, 1].flatMap((j) => head(c + j * g * 0.3, g * 0.24, hy + rise * 0.36, g * 0.36, 0.045)), ...[-1, 1].map((j) => bar(F, c + j * g * 0.58 - 0.025, c + j * g * 0.58 + 0.025, hy + 0.12, hy + rise * 0.34, T1, LIME))]; }),
          ...[0.5, 0.78].flatMap((f, i) => { const r = i ? 0.2 : 0.17, y = hy + rise * f + 0.12; return strokes(F, range(9).map((q): Pt => [s + r * Math.cos((q * Math.PI) / 4), y + r * 1.15 * Math.sin((q * Math.PI) / 4)]), 0.05, T0, T1, LIME); }), bar(F, s - 0.03, s + 0.03, hy + 0.1, hy + rise * 0.45, T1, LIME),
        ] : [
          ...at.flatMap((x) => [bar(F, x - 0.028, x + 0.028, hy + g * 0.26, reach(x) - 0.02, T1, LIME), ...[-1, 1].flatMap((k) => { const c = x + (k * g) / 4, y = Math.min(reach(c + k * g * 0.2), top - 0.35) - g * 0.5; return y > hy + 0.35 ? head(c, g / 4 - 0.015, y, g * 0.34, 0.045) : []; })]),
        ]),
        lines(F, [[s - w, sill], [s + w, sill], [s + w, hy - 0.1], [s - w, hy - 0.1]], 0.145, 'courses', 0.36, 0.022, LEAD, sill % 0.36), lines(F, [[s - w + g / 2, sill], [s + w - g / 2, sill], [s + w - g / 2, hy - 0.1], [s - w + g / 2, hy - 0.1]], 0.145, 'ribs', g, 0.02, LEAD),
        ...(o.quoins === false ? [] : quoins(F, s, 2 * (w + frame) - 0.02, sill - 0.12, spring)),
      );
    },
    all: (): RoofPart[] => [{ type: 'stripWindows', windows, bar: 0.1, deep: MULLION, out: PANE, glass: GLASS, colour: LIME }, ...parts],
  };
}

export function deepArch(F: Face, s: number, o: { half: number; inner: number; spring: number; apex: number; floor: number; body: number; top: number; depth: number; door: { half: number; spring: number; apex: number }; hood: string }): RoofPart[] {
  const { half, inner, spring, apex, floor, body, depth, door } = o, rise = apex - 0.3 - spring, orders = 4, step = (half - inner) / orders, n = Math.round((o.top - spring) / 0.18), h = (o.top - spring) / n;
  const back = -depth, vaultRise = rise - (half - inner) * 0.95, q = arch(s, inner, spring, vaultRise, 0, 4), top = apex + 0.12;
  const B: Face = { ...F, solid: (p, t0, t1, c) => F.solid(p, t0 + back, t1 + back, c) }, leaf = arch(s, door.half, door.spring, door.apex - door.spring, 0, 5);
  return [
    ...range(n).flatMap((i): RoofPart[] => { const y = spring + i * h, w = halfAt(y + h * 0.75, half + 0.03, spring, rise); return w > 0.03 ? [-1, 1].flatMap((k) => { const p = Math.min(s + k * w, s + k * body), q = Math.max(s + k * w, s + k * body); return [wall(F, p, q, y, y + h, 0, 0.3), beds(F, y, y + h, p, q)]; }) : i === 0 || halfAt(y - h * 0.25, half + 0.03, spring, rise) > 0.03 ? [wall(F, s - body, s + body, y, o.top, 0, 0.3), beds(F, y, o.top, s - body, s + body)] : []; }),
    ...range(orders).flatMap((i): RoofPart[] => { const w = half - (i + 1) * step, t1 = i === 0 ? 0.05 : -0.13 * i, c = i % 2 ? LIME2 : LIME; return [
      ...archRing(F, s, w, spring, rise - (i + 1) * step * 0.95, step + 0.04, t1 - 0.32, t1, c, 5), ...[-1, 1].map((k) => bar(F, Math.min(s + k * w, s + k * (w + step + 0.04)), Math.max(s + k * w, s + k * (w + step + 0.04)), floor, spring, t1, c, t1 - 0.32)),
    ]; }),
    ...archRing(F, s, half + 0.02, spring, rise + 0.02, 0.13, -0.03, 0.17, o.hood, 6), ...nearOnly([-1, 1].flatMap((k) => [bar(F, s + k * (half + 0.12) - 0.13, s + k * (half + 0.12) + 0.13, spring - 0.14, spring + 0.02, 0.2, WEATHER), bar(F, s + k * (half - step * 1.6) - step * 1.75, s + k * (half - step * 1.6) + step * 1.75, floor, floor + 0.5, 0.1, LIME, -0.5)])),
    ...range(8).map((i) => { const a = q[i]!, b = q[i + 1]!; return { type: 'crystal' as const, colour: '#8c8678', corners: [back, -0.4].flatMap((t) => [F.at3(a[0], t, a[1]), F.at3(b[0], t, b[1]), F.at3(b[0], t, top), F.at3(a[0], t, top)]) }; }),
    ...[-1, 1].map((k): RoofPart => ({ type: 'wallCourse', path: k < 0 ? [F.at(s - inner, -0.4), F.at(s - inner, back)] : [F.at(s + inner, back), F.at(s + inner, -0.4)], y: floor, height: spring + 0.02 - floor, depth: half - inner + 0.06, colour: '#8c8678', surface: 'rough-stone', mortar: MORTAR })),
    wall(F, s - inner - 0.05, s + inner + 0.05, floor, top, back + 0.02, 0.1), ...archRing(B, s, door.half, door.spring, door.apex - door.spring, 0.13, 0, 0.16, LIME, 5), ...archRing(B, s, door.half + 0.12, door.spring, door.apex - door.spring + 0.14, 0.1, 0, 0.09, LIME2, 5),
    ...[-1, 1].flatMap((k) => [bar(B, s + k * (door.half + 0.065) - 0.065, s + k * (door.half + 0.065) + 0.065, floor, door.spring, 0.16, LIME, 0), bar(B, s + k * (door.half + 0.17) - 0.05, s + k * (door.half + 0.17) + 0.05, floor, door.spring, 0.09, LIME2, 0)]),
    B.solid([...leaf, [s + door.half, floor], [s - door.half, floor]], -0.02, 0.07, OAK),
    ...nearOnly([
      bar(B, s - 0.02, s + 0.02, floor, door.apex - 0.05, 0.085, '#24120c'), bar(B, s - door.half + 0.02, s + door.half - 0.02, floor, floor + 0.2, 0.09, '#8d8a80'),
      ...[-1, 1].flatMap((k) => range(3).flatMap((c) => { const x = s + k * (door.half * (0.2 + c * 0.29)); return range(5).flatMap((r) => { const y = floor + 0.42 + r * 0.46; return y + 0.36 < halfTop(x - s, door) ? [bar(B, x - door.half * 0.105, x + door.half * 0.105, y, y + 0.36, r === 0 ? 0.085 : 0.095, OAK2), ...(r > 0 ? [bar(B, x - door.half * 0.075, x - door.half * 0.012, y + 0.05, y + 0.31, 0.105, '#39424a'), bar(B, x + door.half * 0.012, x + door.half * 0.075, y + 0.05, y + 0.31, 0.105, '#39424a')] : [])] : []; }); })),
      ...[-1, 1].map((k) => bar(B, s + k * 0.09 - 0.02, s + k * 0.09 + 0.02, floor + 0.95, floor + 1.3, 0.14, IRON)),
    ]),
  ];
}
const halfTop = (d: number, door: { half: number; spring: number; apex: number }): number => { let lo = door.spring, hi = door.apex; for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (halfAt(m, door.half, door.spring, door.apex - door.spring) > Math.abs(d) + door.half * 0.1) lo = m; else hi = m; } return lo; };
