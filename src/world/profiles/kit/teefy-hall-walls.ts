import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { RunsFace } from '../../appearance/parts/brick-runs.ts';
import type { StripWindow } from '../../appearance/parts/strip-windows.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import { nearOnly } from './near-only.ts';
import type { Face } from './stonework.ts';
import { ab, on, type Side, type Wall } from './teefy-hall-plan.ts';

export const WALL = '#ada393', MORTAR = '#9f9482', SMOOTH = '#b4a999', WEATHER = '#a0968a', SHADE = '#857c70';
export const SLATE = '#807f79', SLATE_LINE = '#62625d', CHEEK = '#8d918d', CAP = '#8f8b84';
export const SASH = '#9b9c99', WHITE = '#b9bcbc', GLASS = '#2b3035', VOID = '#1f2224', COPPER = '#7c8c7b', COPPER2 = '#626d62', PIPE = '#4b5452', DARK = '#3c4340', IRON = '#26292a', OAK = '#5a3420', OAK2 = '#472817', STEP = '#a59c90';
export const UNDER = '#a2979a';
const TEXTURE = { surface: 'rough-stone' as const, mortar: MORTAR };

export type Pt = readonly [s: number, y: number];
export type P3 = readonly [a: number, b: number, y: number];
type Quad = CrystalPoint[];
export const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
export const at3 = (a: number, b: number, y: number): CrystalPoint => { const p = ab(a, b); return [p[0], y, p[1]]; };
export const hull = (colour: string, ...pts: P3[]): RoofPart => ({ type: 'crystal', colour, corners: pts.map((p) => at3(...p)) });
export const box = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart => hull(colour, ...[y0, y1].flatMap((y): P3[] => [[a0, b0, y], [a1, b0, y], [a1, b1, y], [a0, b1, y]]));
export const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, from = -0.05): RoofPart => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], from, out, colour);
const quad = (F: Face, s0: number, s1: number, y0: number, y1: number, t = 0): Quad => [F.at3(s0, t, y0), F.at3(s1, t, y0), F.at3(s1, t, y1), F.at3(s0, t, y1)];
export const forward = (F: Face, t: number): Face => ({
  ...F, at: (s, u) => F.at(s, u + t), at3: (s, u, y) => F.at3(s, u + t, y), solid: (p, t0, t1, c) => F.solid(p, t0 + t, t1 + t, c),
  slab: (s0, s1, t0, t1, y, h, c) => F.slab(s0, s1, t0 + t, t1 + t, y, h, c), rect: (s0, s1, t0, t1) => F.rect(s0, s1, t0 + t, t1 + t),
});
export const ahead = (w: Wall, t: number): Side[] => (Array.isArray(w) ? (w as Side[]) : [w as Side]).map((x) => ({ ...x, F: forward(x.F, t) }));
export const stone = (F: Face, s0: number, s1: number, y0: number, y1: number, out = 0.02, depth = out + 0.1, closed = false): RoofPart =>
  ({ type: 'wallCourse', path: [F.at(s0, out), F.at(s1, out)], y: y0, height: y1 - y0, depth, ...TEXTURE, colour: WALL, closed });
export const wedge = (F: Face, s0: number, s1: number, y0: number, y1: number, fall: number, out: number, colour: string, from = -0.05): RoofPart =>
  ({ type: 'crystal', colour, corners: [s0, s1].flatMap((s) => [F.at3(s, from, y0), F.at3(s, out, y0), F.at3(s, out, y1 - fall), F.at3(s, from, y1)]) });
export const span = (w: Side, p: number, q: number): [number, number] => { const s = w.s(p), t = w.s(q); return s < t ? [s, t] : [t, s]; };

let grain = 7;
const chance = (): number => { grain = (grain * 48271) % 2147483647; return grain / 2147483647; };
export const regrain = (at: number): void => { grain = at; };
const panes: StripWindow[] = [], white: StripWindow[] = [], slates: Quad[] = [], uprights: Quad[] = [], stiles: Quad[] = [], runs: RunsFace[] = [];
const across = new Map<string, Quad[]>();
const COURSE = 0.35, FIRST = 0.15, STONES = ['#9b8d78', '#8f8371', '#bdb29f', '#a59b8c', '#a18e76'];
const odd: Quad[][] = STONES.map(() => []);
const FRAME = 0.1, OUT = 0.03;
export const gathered = (): RoofPart[] => [
  { type: 'stripWindows', windows: panes, bar: FRAME, deep: 0.065, out: OUT, glass: GLASS, colour: SASH },
  { type: 'stripWindows', windows: white, bar: FRAME, deep: 0.065, out: OUT, glass: GLASS, colour: WHITE },
  { type: 'scoreLines', faces: uprights, dir: 'ribs', pitch: 9, width: 0.026, out: OUT + 0.012, colour: SASH }, { type: 'scoreLines', faces: stiles, dir: 'ribs', pitch: 9, width: 0.05, out: OUT + 0.02, colour: SASH },
  ...[...across].flatMap(([key, faces]): RoofPart[] => {
    const [y, h] = key.split(' ').map(Number) as [number, number];
    return [{ type: 'scoreLines', faces, dir: 'courses', pitch: h / 4, width: 0.026, start: y, out: OUT + 0.012, colour: SASH }, { type: 'scoreLines', faces, dir: 'courses', pitch: h, width: 0.06, start: y + h / 2, out: OUT + 0.024, colour: SASH }];
  }),
  { type: 'scoreLines', faces: slates, dir: 'courses', pitch: 0.24, width: 0.035, out: 0.014, colour: SLATE_LINE },
  ...odd.map((faces, i): RoofPart => ({ type: 'scoreLines', faces, dir: 'courses', pitch: COURSE, width: COURSE - 0.03, start: FIRST + COURSE / 2 + 0.01, out: 0.012, colour: STONES[i]! })),
  { type: 'brickRuns', faces: runs, share: 0.05, colours: ['#8b7f6e', '#7f7464', '#94836a', '#9c907f'], longest: 5, every: 2, out: 0.017, seed: 17 },
];
export const laid = (F: Face, s0: number, s1: number, y0: number, y1: number, t = 0, dense = 1): void => {
  if (s1 - s0 < 0.5) return;
  runs.push({ left: F.at(s0, t), right: F.at(s1, t), y0, y1 });
  const n = Math.round((s1 - s0) * (y1 - y0) * 0.62 * dense);
  for (let i = 0; i < n; i++) {
    const l = 0.4 + chance() * 0.9, s = s0 + chance() * Math.max(0, s1 - s0 - l), k = Math.floor((y0 - FIRST + chance() * (y1 - y0)) / COURSE), y = FIRST + k * COURSE;
    if (l < s1 - s0 && y >= y0 && y + COURSE <= y1) odd[Math.floor(chance() * STONES.length)]!.push(quad(F, s, s + l, y, y + COURSE, t));
    else chance();
  }
};
export const coursed = (wall: Wall, p: number, q: number, y0: number, y1: number, t = 0): void => { const w = on(wall, (p + q) / 2); laid(w.F, ...span(w, p, q), y0, y1, t); };

const HUES = [GLASS, GLASS, '#33393e', '#262a2e', '#454b50', '#565b5d'];
export const MULLION = 0.17;
export interface WindowOptions { transom?: number; drip?: boolean; bare?: boolean; white?: boolean; dark?: boolean; plain?: boolean }
export function win(wall: Wall, p: number, q: number, sill: number, head: number, n: number, o: WindowOptions = {}): RoofPart[] {
  const w = on(wall, (p + q) / 2), F = w.F, [l, r] = span(w, p, q), out: RoofPart[] = [], hue = o.dark ? VOID : HUES[Math.floor(chance() * HUES.length)]!, g = (r - l + MULLION) / n, J = 0.13;
  const rows: [number, number][] = o.transom === undefined ? [[sill, head]] : [[sill, o.transom - 0.07], [o.transom + 0.07, head]];
  for (const [y0, y1] of rows) {
    const k = r - l + 0.06, first = (g - MULLION / 2 + 0.03) / k;
    (o.white ? white : panes).push({ left: F.at(l - 0.03, 0), right: F.at(r + 0.03, 0), y: y0 - 0.03, height: y1 - y0 + 0.06, lights: n === 1 ? [1] : range(n).map((i) => (i === 0 || i === n - 1 ? first : g / k)), glass: hue });
    if (o.plain) continue;
    const key = `${(y0 + 0.0001).toFixed(2)} ${(y1 - y0).toFixed(2)}`, bars = across.get(key) ?? []; across.set(key, bars);
    for (const i of range(n)) {
      const u = l + i * g, v = u + g - MULLION, third = (v - u) / 3;
      bars.push(quad(F, u, v, y0 + 0.01, y1 - 0.01)); uprights.push(quad(F, u, u + 2 * third, y0, y1), quad(F, u + third, v, y0, y1)); stiles.push(quad(F, u - 0.005, u + 0.055, y0, y1), quad(F, v - 0.055, v + 0.005, y0, y1));
    }
  }
  if (o.bare) return out;
  out.push(...nearOnly([
    bar(F, l - J, l, sill, head, 0.1, SMOOTH), bar(F, r, r + J, sill, head, 0.1, SMOOTH), bar(F, l - J - 0.06, r + J + 0.06, head, head + 0.2, 0.1, SMOOTH),
    ...range(n - 1).map((i) => { const c = l + (i + 1) * g - MULLION / 2; return bar(F, c - MULLION / 2, c + MULLION / 2, sill, head, 0.1, SMOOTH); }),
    ...(o.transom === undefined ? [] : [bar(F, l, r, o.transom - 0.07, o.transom + 0.07, 0.098, SMOOTH)]),
    wedge(F, l - J, r + J, sill - 0.16, sill, 0.07, 0.15, WEATHER), ...(o.drip === false ? [] : [bar(F, l - J, r + J, sill - 0.185, sill - 0.145, 0.165, COPPER2)]),
  ]));
  return out;
}

export const curve = (s: number, w: number, y: number, rise: number, k = 4): [number, number][] => {
  const half = range(k + 1).map((i): [number, number] => { const q = (Math.PI * i) / (3 * k); return [(w / 2) * (1 - 2 * Math.cos(q)), (rise * 2 * Math.sin(q)) / Math.sqrt(3)]; });
  return [...half.map(([x, v]): [number, number] => [s + x, y + v]), ...half.slice(0, -1).reverse().map(([x, v]): [number, number] => [s - x, y + v])];
};
export const gothic = (s: number, y: number, w: number, spring: number, rise: number, k = 4): [number, number][] => [...curve(s, w, spring, rise, k), [s + w / 2, y], [s - w / 2, y]];
export const ring = (F: Face, s: number, w: number, y: number, rise: number, deep: number, t0: number, out: number, colour: string, k = 4): RoofPart[] => {
  const p = curve(s, w, y, rise, k), q = curve(s, w + 2 * deep, y, rise + deep * 1.3, k);
  return range(2 * k).map((i) => F.solid([p[i]!, p[i + 1]!, q[i + 1]!, q[i]!], t0, out, colour));
};
export const spandrels = (F: Face, s: number, w: number, y: number, rise: number, top: number, t0: number, out: number, colour: string, k = 4): RoofPart[] => {
  const p = curve(s, w, y, rise, k);
  return range(2 * k).map((i) => F.solid([p[i]!, p[i + 1]!, [p[i + 1]![0], top], [p[i]![0], top]], t0, out, colour));
};

export const gutter = (wall: Wall, p: number, q: number, y: number, colour: string = DARK): RoofPart[] => {
  const w = on(wall, (p + q) / 2), [s0, s1] = span(w, p, q);
  return s1 - s0 < 0.1 ? [] : [wedge(w.F, s0, s1, y - 0.1, y + 0.1, 0.02, 0.3, colour, -0.1), ...nearOnly([bar(w.F, s0, s1, y - 0.24, y - 0.09, 0.08, WEATHER), bar(w.F, s0, s1, y + 0.05, y + 0.095, 0.32, COPPER2, 0.2)])];
};
export const pipe = (wall: Wall, at: number, y1: number, colour: string = PIPE, y0 = 0.05): RoofPart[] => {
  const w = on(wall, at), F = w.F, s = w.s(at);
  return nearOnly([
    bar(F, s - 0.06, s + 0.06, y0, y1, 0.17, colour, 0.05), F.solid([[s - 0.09, y1 - 0.45], [s + 0.09, y1 - 0.45], [s + 0.17, y1 - 0.12], [s + 0.17, y1], [s - 0.17, y1], [s - 0.17, y1 - 0.12]], 0, 0.24, colour),
    ...[1.6, 4.2, 6.8, 9.2].filter((v) => v > y0 && v < y1 - 0.8).map((v) => bar(F, s - 0.1, s + 0.1, v, v + 0.09, 0.185, colour)),
  ]);
};
export const buttress = (w: Side, p: number, q: number, low: number, high: number, out0: number, out1: number): RoofPart[] => {
  const F = w.F, [s0, s1] = span(w, p, q), parts: RoofPart[] = [];
  for (const [y0, y1, t, top] of [[0, low, out0, low + (out0 - out1) * 1.5], [low, high, out1, high + out1 * 1.5]] as const) {
    parts.push(bar(F, s0, s1, y0, y1, t, WALL), stone(forward(F, t), s0, s1, y0, y1, 0.012, 0.05), wedge(F, s0 - 0.05, s1 + 0.05, y1 - 0.02, top + 0.06, top - y1, t + 0.07, WEATHER));
    laid(F, s0 + 0.02, s1 - 0.02, y0 + 0.1, y1, t + 0.013);
    for (const [u, d] of [[s0, -1], [s1, 1]] as const) parts.push({ type: 'wallCourse', path: d < 0 ? [F.at(u - 0.01, -0.02), F.at(u - 0.01, t)] : [F.at(u + 0.01, t), F.at(u + 0.01, -0.02)], y: y0, height: y1 - y0, depth: 0.05, ...TEXTURE, colour: WALL, closed: false });
  }
  return parts;
};
export const strap = (p: CrystalPoint, q: CrystalPoint, w: number, h: number, colour: string): RoofPart => {
  const l = Math.hypot(q[0] - p[0], q[2] - p[2]), nx = (-(q[2] - p[2]) / l) * (w / 2), nz = ((q[0] - p[0]) / l) * (w / 2);
  return { type: 'crystal', colour, corners: [p, q].flatMap(([x, y, z]): CrystalPoint[] => [[x + nx, y - h, z + nz], [x - nx, y - h, z - nz], [x + nx, y, z + nz], [x - nx, y, z - nz]]) };
};
export const lantern = (wall: Wall, at: number, y: number): RoofPart[] => {
  const w = on(wall, at), F = w.F, s = w.s(at);
  return [bar(F, s - 0.07, s + 0.07, y - 0.17, y + 0.12, 0.27, '#d5c696', 0.13), ...nearOnly([bar(F, s - 0.03, s + 0.03, y + 0.14, y + 0.2, 0.2, IRON), F.solid([[s - 0.11, y + 0.12], [s + 0.11, y + 0.12], [s, y + 0.24]], 0.09, 0.31, IRON), bar(F, s - 0.1, s + 0.1, y - 0.21, y - 0.17, 0.3, IRON, 0.1), ...[-0.085, 0.085].map((d) => bar(F, s + d - 0.01, s + d + 0.01, y - 0.18, y + 0.13, 0.285, IRON, 0.115))])];
};
export function railing(p: readonly [number, number], q: readonly [number, number], y = 0, h = 1.0, colour: string = IRON): RoofPart[] {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(l / 1.5)), u = (q[0] - p[0]) / l, v = (q[1] - p[1]) / l;
  const face = [at3(...p, y + 0.1), at3(...q, y + 0.1), at3(...q, y + h - 0.02), at3(...p, y + h - 0.02)], rail = (z: number): RoofPart => strap(at3(...p, z), at3(...q, z), 0.045, 0.04, colour);
  const post = (i: number): RoofPart => { const c = [p[0] + (u * l * i) / n, p[1] + (v * l * i) / n] as const; return box(c[0] - 0.025, c[1] - 0.025, c[0] + 0.025, c[1] + 0.025, y, y + h + 0.05, colour); };
  return [rail(y + h), { type: 'scoreLines', faces: [face, [...face].reverse()], dir: 'ribs', pitch: 0.125, width: 0.02, out: 0.004, colour }, ...nearOnly([rail(y + 0.13), ...range(n + 1).map(post)])];
}

const strips = (F: Face, l: Pt, apex: Pt, r: Pt, out: number, depth: number): RoofPart[] => {
  const y0 = Math.min(l[1], r[1]), n = Math.max(3, Math.round((apex[1] - y0) / 0.35)), h = (apex[1] - y0) / n;
  const x = (p: Pt, y: number): number => (y <= p[1] ? p[0] : p[0] + ((apex[0] - p[0]) * (y - p[1])) / (apex[1] - p[1]));
  return range(n).flatMap((i) => { const y = y0 + i * h, m = y + h * 0.45, a = x(l, m), b = x(r, m); return b - a > 0.3 ? [stone(F, a, b, y, y + h, out, depth)] : []; });
};
export function gable(w: Side, p: number, m: number, q: number, foot: number, apex: number, o: { out?: number; thick?: number; lift?: number; from?: number; foot2?: number } = {}): RoofPart[] {
  const { out = 0.02, thick = 0.4, lift = 0.14, from } = o, F = w.F, flip = w.s(p) > w.s(q), l: Pt = [w.s(flip ? q : p), flip ? o.foot2 ?? foot : foot], r: Pt = [w.s(flip ? p : q), flip ? foot : o.foot2 ?? foot], top: Pt = [w.s(m), apex], low = from ?? Math.min(l[1], r[1]) - 0.2;
  const rake = (e: Pt): RoofPart => F.solid([[e[0], e[1] - 0.05], [e[0] + Math.sign(e[0] - top[0]) * 0.1, e[1] + 0.03], [top[0], apex + lift + 0.05], [top[0], apex - 0.08]], -thick - 0.03, out + 0.06, CAP);
  if (from !== undefined) laid(F, l[0], r[0], from, foot, out);
  const h = apex - foot; laid(F, l[0] + 0.25 * (top[0] - l[0]) + 0.1, r[0] - 0.25 * (r[0] - top[0]) - 0.1, foot, foot + h * 0.25, out); laid(F, l[0] + 0.6 * (top[0] - l[0]) + 0.1, r[0] - 0.6 * (r[0] - top[0]) - 0.1, foot + h * 0.25, foot + h * 0.6, out);
  return [
    F.solid([[l[0], low], l, top, r, [r[0], low]], -thick, out - 0.01, WALL), ...(from !== undefined ? [stone(F, l[0], r[0], from, Math.min(l[1], r[1]), out, 0.05)] : []), ...strips(F, l, top, r, out, 0.05), rake(l), rake(r),
    ...nearOnly([l, r].map((e) => { const d = Math.sign(e[0] - top[0]), [x, y] = e; return bar(F, Math.min(x - d * 0.14, x + d * 0.11), Math.max(x - d * 0.14, x + d * 0.11), y - 0.3, y + 0.06, out + 0.09, CAP, -thick - 0.03); })),
  ];
}
export const slope = (...pts: P3[]): void => {
  const q = pts.map((p) => at3(...p)), [o, u, v] = q as [CrystalPoint, CrystalPoint, CrystalPoint];
  slates.push((u[2] - o[2]) * (v[0] - o[0]) - (u[0] - o[0]) * (v[2] - o[2]) > 0 ? q : q.reverse());
};
export const roll = (p: P3, q: P3, w = 0.24, colour: string = COPPER): RoofPart => strap(at3(p[0], p[1], p[2] + 0.07), at3(q[0], q[1], q[2] + 0.07), w, 0.12, colour);
