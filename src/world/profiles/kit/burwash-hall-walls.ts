import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { RunsFace } from '../../appearance/parts/brick-runs.ts';
import type { ReliefBar } from '../../appearance/parts/relief-panels.ts';
import type { StripWindow } from '../../appearance/parts/strip-windows.ts';
import type { LocalXZ, RoofPart } from '../../appearance/profile.ts';
import { ab, type AB, type Side } from './burwash-hall-plan.ts';
import { nearOnly } from './near-only.ts';
import type { Face } from './stonework.ts';

export const WALL = '#68645d', MORTAR = '#8a8276', LIME = '#b5ac9c', WEATHER = '#968d7e', SLATE = '#757b7a', SLATE_LINE = '#646a69', LEAD = '#4d5350';
export const IRON = '#3a3a38', OAK = '#533624', PIPE = '#4a4d4e', GLASS = '#2b3036', VOID = '#1f2224', LOUVRE = '#57524a', COPPER = '#7fa596', GRAVEL = '#a3a19b', RAILING = '#24272a';
export const UNDER = '#978b80';
const TEXTURE = { surface: 'rough-stone' as const, mortar: MORTAR };

export type Pt = readonly [s: number, y: number];
type Quad = CrystalPoint[];
export const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
export const at3 = (a: number, b: number, y: number): CrystalPoint => { const p = ab(a, b); return [p[0], y, p[1]]; };
export const hull = (colour: string, ...pts: (readonly [a: number, b: number, y: number])[]): RoofPart => ({ type: 'crystal', colour, corners: pts.map((p) => at3(...p)) });
export const box = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: [ab(a0, b0), ab(a1, b0), ab(a1, b1), ab(a0, b1)], y: y0, height: y1 - y0, colour });
export const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, from = -0.05): RoofPart => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], from, out, colour);
const quad = (F: Face, s0: number, s1: number, y0: number, y1: number, t = 0): Quad => [F.at3(s0, t, y0), F.at3(s1, t, y0), F.at3(s1, t, y1), F.at3(s0, t, y1)];
export const forward = (F: Face, t: number): Face => ({
  ...F, at: (s, u) => F.at(s, u + t), at3: (s, u, y) => F.at3(s, u + t, y), solid: (p, t0, t1, c) => F.solid(p, t0 + t, t1 + t, c),
  slab: (s0, s1, t0, t1, y, h, c) => F.slab(s0, s1, t0 + t, t1 + t, y, h, c), rect: (s0, s1, t0, t1) => F.rect(s0, s1, t0 + t, t1 + t),
});
export const rubble = (F: Face, s0: number, s1: number, y0: number, y1: number, out = 0.02, depth = out + 0.1, closed = true): RoofPart =>
  ({ type: 'wallCourse', path: [F.at(s0, out), F.at(s1, out)], y: y0, height: y1 - y0, depth, ...TEXTURE, colour: WALL, closed });
export const wedge = (F: Face, s0: number, s1: number, y0: number, y1: number, fall: number, out: number, colour: string, from = -0.05): RoofPart =>
  ({ type: 'crystal', colour, corners: [s0, s1].flatMap((s) => [F.at3(s, from, y0), F.at3(s, out, y0), F.at3(s, out, y1 - fall), F.at3(s, from, y1)]) });

let grain = 7;
const chance = (): number => { grain = (grain * 48271) % 2147483647; return grain / 2147483647; };
export const regrain = (at: number): void => { grain = at; };
const panes: StripWindow[] = [], teeth: Quad[] = [], leads: Quad[] = [], slates: Quad[] = [], joints: Quad[] = [], beds: Quad[] = [], runs: RunsFace[] = [];
export const FRAME = 0.13;
export const gathered = (): RoofPart[] => [
  { type: 'stripWindows', windows: panes, bar: FRAME, deep: 0.15, out: 0.06, glass: GLASS, colour: LIME },
  { type: 'scoreLines', faces: teeth, dir: 'courses', pitch: 0.58, width: 0.29, start: 0.1, out: 0.035, colour: LIME },
  { type: 'scoreLines', faces: leads, dir: 'courses', pitch: 0.27, width: 0.016, out: 0.074, colour: IRON }, { type: 'scoreLines', faces: leads, dir: 'ribs', pitch: 0.185, width: 0.014, out: 0.075, colour: IRON },
  { type: 'scoreLines', faces: slates, dir: 'courses', pitch: 0.24, width: 0.03, out: 0.012, colour: SLATE_LINE },
  { type: 'scoreLines', faces: joints, dir: 'courses', pitch: 0.42, width: 0.018, out: 0.012, colour: '#857c6e' },
  { type: 'scoreLines', faces: beds, dir: 'courses', pitch: 0.35, width: 0.018, start: 0.185, out: 0.01, colour: '#7b7469' },
  { type: 'brickRuns', faces: runs, share: 0.09, colours: ['#55514b', '#7d766a', '#4b4843', '#8a8171', '#5f5a55'], longest: 4, every: 2, out: 0.014, seed: 11 },
];
export const laid = (F: Face, s0: number, s1: number, y0: number, y1: number, t = 0): void => { if (s1 - s0 > 0.4) { beds.push(quad(F, s0, s1, y0, y1, t)); runs.push({ left: F.at(s0, t), right: F.at(s1, t), y0, y1 }); } };
export const jointed = (F: Face, s0: number, s1: number, y0: number, y1: number, t: number): void => { joints.push(quad(F, s0, s1, y0, y1, t)); };

export type Floor = readonly [sill: number, head: number];
const HUES = [GLASS, GLASS, '#333a40', '#262a2f', '#4a5156', '#5d6263'];
const LIGHT = 0.56;
export const wide = (n: number, light = LIGHT): number => n * light + (n - 1) * FRAME;
export interface WindowOptions { light?: number; cusps?: boolean; label?: boolean; transom?: number; bare?: boolean; teeth?: boolean; dark?: boolean }
export function win(F: Face, s: number, [sill, head]: Floor, n = 2, o: WindowOptions = {}): RoofPart[] {
  const w = wide(n, o.light), l = s - w / 2, r = s + w / 2, W = 0.28, out: RoofPart[] = [], hue = o.dark ? VOID : HUES[Math.floor(chance() * HUES.length)]!;
  const rows: Floor[] = o.transom === undefined ? [[sill, head]] : [[sill, o.transom - FRAME / 2], [o.transom + FRAME / 2, head]];
  for (const [y0, y1] of rows) panes.push({ left: F.at(l - FRAME, 0), right: F.at(r + FRAME, 0), y: y0 - FRAME, height: y1 - y0 + 2 * FRAME, lights: range(n).map((i) => (i === 0 || i === n - 1 ? (n === 1 ? 1 : 1 + FRAME / 2 / (w / n)) : 1)), glass: hue });
  for (const i of range(n)) { const u = l + i * ((w + FRAME) / n); leads.push(quad(F, u, u + (w + FRAME) / n - FRAME, sill, head)); }
  if (!o.bare) {
    out.push(bar(F, l - W, r + W, sill - 0.2, head + 0.29, 0.03, LIME));
    if (o.teeth !== false) teeth.push(quad(F, l - W - 0.17, l - W, sill - 0.05, head + 0.2), quad(F, r + W, r + W + 0.17, sill - 0.05, head + 0.2));
    out.push(...nearOnly([wedge(F, l - W, r + W, sill - 0.24, sill, 0.13, 0.2, WEATHER)]));
  }
  if (o.label) out.push(...nearOnly([bar(F, l - W - 0.1, r + W + 0.1, head + 0.29, head + 0.41, 0.22, WEATHER), ...[l - W - 0.1, r + W].map((u) => bar(F, u, u + 0.1, head - 0.1, head + 0.24, 0.2, WEATHER))]));
  if (o.cusps) out.push(...nearOnly(range(n).flatMap((i) => { const u = l + i * ((w + FRAME) / n), v = u + (w + FRAME) / n - FRAME, h = 0.26; return [F.solid([[u, head], [u, head - h], [u + (v - u) * 0.36, head]], 0.02, 0.12, LIME), F.solid([[v, head], [v, head - h], [v - (v - u) * 0.36, head]], 0.02, 0.12, LIME)]; })));
  return out;
}
export const curve = (s: number, w: number, y: number, rise: number, k = 3): [number, number][] => {
  const half = (t: number): [number, number] => [(w / 2) * (1 - t * t), 1.44 * rise * t * (1 - t) + rise * t * t];
  return [...range(k + 1).map((i) => { const [x, h] = half(i / k); return [s - x, y + h] as [number, number]; }), ...range(k).map((i) => { const [x, h] = half(1 - (i + 1) / k); return [s + x, y + h] as [number, number]; })];
};
const gothic = (s: number, y: number, w: number, spring: number, rise: number, k = 3): [number, number][] => [...curve(s, w, spring, rise, k), [s + w / 2, y], [s - w / 2, y]];
export const ring = (F: Face, s: number, w: number, y: number, rise: number, deep: number, t0: number, out: number, colour: string, k = 3): RoofPart[] => {
  const p = curve(s, w, y, rise, k), q = curve(s, w + 2 * deep, y, rise + deep, k);
  return range(2 * k).map((i) => F.solid([p[i]!, p[i + 1]!, q[i + 1]!, q[i]!], t0, out, colour));
};
export const spandrels = (F: Face, s: number, w: number, y: number, rise: number, top: number, t0: number, out: number, colour: string, k = 3): RoofPart[] => {
  const p = curve(s, w, y, rise, k);
  return range(2 * k).map((i) => F.solid([p[i]!, p[i + 1]!, [p[i + 1]![0], top], [p[i]![0], top]], t0, out, colour));
};
export function pointed(F: Face, s: number, y: number, w: number, spring: number, rise: number, o: { louvred?: boolean; hood?: boolean; sill?: boolean } = {}): RoofPart[] {
  const top = spring + rise, lw = w / 2, stone: RoofPart[] = [], W = w + 0.5;
  stone.push(bar(F, s - 0.055, s + 0.055, y, spring + rise * 0.35, 0.2, LIME), ...[-1, 1].flatMap((d) => ring(F, s + (d * lw) / 2, lw - 0.12, spring - 0.1, lw * 0.6, 0.08, 0.02, 0.19, LIME, 2)));
  stone.push(...[-1, 1].map((d) => F.solid([[s, top - 0.02], [s + d * 0.07, top - 0.06], [s + d * lw * 0.55, spring + lw * 0.42], [s + d * lw * 0.42, spring + lw * 0.42]], 0.02, 0.18, LIME)));
  stone.push(...ring(F, s, w - 0.03, spring, rise, 0.14, 0, 0.24, LIME), ...[-1, 1].map((d) => bar(F, s + d * (w / 2 + 0.05) - 0.08, s + d * (w / 2 + 0.05) + 0.08, y, spring, 0.24, LIME)));
  if (o.hood !== false) stone.push(...ring(F, s, W - 0.06, spring, rise + 0.22, 0.14, -0.05, 0.3, WEATHER));
  if (o.sill !== false) stone.push(wedge(F, s - W / 2, s + W / 2, y - 0.26, y, 0.14, 0.24, WEATHER));
  if (o.louvred) stone.push(...range(Math.floor((spring - y) / 0.24)).map((i) => wedge(F, s - w / 2, s + w / 2, y + 0.04 + i * 0.24, y + 0.2 + i * 0.24, 0.12, 0.14, LOUVRE)));
  teeth.push(quad(F, s - W / 2 - 0.16, s - W / 2, y, spring), quad(F, s + W / 2, s + W / 2 + 0.16, y, spring));
  if (!o.louvred) leads.push(quad(F, s - w / 2 + 0.03, s - 0.055, y, spring - 0.1), quad(F, s + 0.055, s + w / 2 - 0.03, y, spring - 0.1));
  const pane = F.solid(gothic(s, y, w, spring, rise), -0.05, 0.045, o.louvred ? VOID : LIME);
  return [F.solid(gothic(s, y - 0.12, W, spring, rise + 0.24), -0.05, 0.03, LIME), o.louvred ? pane : { ...pane, colour: VOID, glass: GLASS, bands: [{ from: F.at3(s, 0.045, y + 0.02), to: F.at3(s, 0.045, top), width: w - 0.04 }] } as RoofPart, ...nearOnly(stone)];
}

export function door(F: Face, s: number, o: { y?: number; w?: number; top?: number; label?: boolean; step?: boolean; colour?: string } = {}): RoofPart[] {
  const { y = 0.16, w = 1.12, top = 2.42, label = true, step = true, colour = OAK } = o, rise = w * 0.36, spring = top - rise, X = w / 2 + 0.52, Y = top + 0.34;
  const jamb = (d: number, k: number): RoofPart => { const c = s + d * (w / 2 + 0.08 + k * 0.16); return bar(F, c - 0.085, c + 0.085, y, spring, 0.12 + k * 0.1, LIME); };
  teeth.push(quad(F, s - X - 0.16, s - X, 0.1, Y), quad(F, s + X, s + X + 0.16, 0.1, Y));
  return [
    F.solid(gothic(s, y, w, spring, rise), -0.05, 0.07, colour), bar(F, s - X, s + X, 0, Y, 0.035, LIME),
    ...(step ? [bar(F, s - 1.05, s + 1.05, -0.05, y, 1.15, WEATHER)] : []),
    ...nearOnly([
      ...range(3).flatMap((k) => [jamb(-1, k), jamb(1, k), ...ring(F, s, w + k * 0.32, spring, rise + k * 0.12, 0.17, 0, 0.12 + k * 0.1, LIME)]),
      bar(F, s - 0.012, s + 0.012, y, top - 0.03, 0.082, VOID), bar(F, s + w / 2 - 0.2, s + w / 2 - 0.14, 1.05, 1.2, 0.12, IRON),
      ...[0.55, 1.75].map((v) => bar(F, s - w / 2, s + w / 2, v, v + 0.05, 0.085, IRON)),
      ...(label ? [bar(F, s - X - 0.12, s + X + 0.12, Y, Y + 0.14, 0.32, WEATHER), ...[-1, 1].map((d) => bar(F, s + d * (X + 0.06) - 0.07, s + d * (X + 0.06) + 0.07, Y - 0.5, Y, 0.28, WEATHER)), ...[-1, 1].map((d) => F.solid([[s + d * (X - 0.3), Y - 0.05], [s + d * (X - 0.04), Y - 0.05], [s + d * (X - 0.04), Y - 0.22], [s + d * (X - 0.17), Y - 0.36], [s + d * (X - 0.3), Y - 0.22]], 0, 0.1, WEATHER))] : []),
    ]),
  ];
}

export const string = (F: Face, s0: number, s1: number, y: number, h = 0.16, out = 0.14): RoofPart[] => nearOnly([wedge(F, s0, s1, y, y + h, h * 0.55, out, UNDER)]);
const CORBEL: ReliefBar[] = [[0.1, 0, 0.24, 0.2, 0.16]];
export const eaves = (F: Face, s0: number, s1: number, y: number): RoofPart[] => s1 - s0 < 0.1 ? [] : [
  bar(F, s0, s1, y - 0.12, y + 0.06, 0.34, LEAD), ...nearOnly([bar(F, s0, s1, y - 0.2, y - 0.1, 0.2, WEATHER)]),
  { type: 'reliefPanels', from: F.at(s0, 0), to: F.at(s1, 0), y: y - 0.4, width: 0.47, panels: [CORBEL], colour: LIME },
];
export const pipe = (F: Face, s: number, y1: number, y0 = 0.1): RoofPart[] => nearOnly([
  bar(F, s - 0.055, s + 0.055, y0, y1, 0.17, PIPE, 0.06), F.solid([[s - 0.09, y1 - 0.45], [s + 0.09, y1 - 0.45], [s + 0.17, y1 - 0.12], [s + 0.17, y1], [s - 0.17, y1], [s - 0.17, y1 - 0.12]], 0, 0.24, PIPE),
  ...[1.5, 4.1, 6.9].filter((v) => v > y0 && v < y1 - 0.8).map((v) => bar(F, s - 0.1, s + 0.1, v, v + 0.08, 0.18, PIPE)),
]);
export function quoins(F: Face, s: number, d: 1 | -1, y0: number, y1: number, w = 0.32): RoofPart[] {
  const p = s + d * w, q = p + d * 0.2;
  teeth.push(quad(F, Math.min(p, q), Math.max(p, q), y0, y1)); jointed(F, Math.min(s, p), Math.max(s, p), y0, y1, 0.03);
  return [bar(F, Math.min(s, p), Math.max(s, p), y0, y1, 0.03, LIME)];
}
export const coping = (F: Face, s0: number, s1: number, y: number, thick = 0.45, slits: readonly number[] = []): RoofPart[] => [
  bar(F, s0, s1, y - 0.02, y + 0.13, 0.1, WEATHER, -thick - 0.08), ...nearOnly(slits.flatMap((s) => [bar(F, s - 0.16, s + 0.16, y - 0.62, y, 0.05, LIME), bar(F, s - 0.05, s + 0.05, y - 0.52, y + 0.02, 0.06, VOID)])),
];
export const fin = (F: Face, s: number, top: number, o: { w?: number; out?: number; colour?: string } = {}): RoofPart[] => {
  const { w = 0.6, out = 0.62, colour = WALL } = o, G = forward(F, out);
  const cap = (y: number, h: number, e: number): RoofPart => ({ type: 'crystal', colour: LIME, corners: [-0.05, out + e].flatMap((t) => [F.at3(s - w / 2 - e, t, y), F.at3(s + w / 2 + e, t, y), F.at3(s - w / 2 - e, t, y + 0.1), F.at3(s + w / 2 + e, t, y + 0.1), F.at3(s, t, y + h)]) });
  return [bar(F, s - w / 2, s + w / 2, 0, top - 0.55, out, colour), ...(colour === WALL ? [rubble(G, s - w / 2, s + w / 2, 0.02, top - 0.55, 0.012, 0.05, false)] : []), cap(top - 0.6, 0.6, 0.06)];
};
export const strap = (p: CrystalPoint, q: CrystalPoint, w: number, h: number, colour: string): RoofPart => {
  const l = Math.hypot(q[0] - p[0], q[2] - p[2]), nx = (-(q[2] - p[2]) / l) * (w / 2), nz = ((q[0] - p[0]) / l) * (w / 2);
  return { type: 'crystal', colour, corners: [p, q].flatMap(([x, y, z]): CrystalPoint[] => [[x + nx, y - h, z + nz], [x - nx, y - h, z - nz], [x + nx, y, z + nz], [x - nx, y, z - nz]]) };
};

type Three = readonly [left: Face, front: Face, right: Face];
export function cants(F: Face, s: number, half: number, front: number, out: number, wallOf: (l: LocalXZ, r: LocalXZ, i: LocalXZ) => Face): Three {
  const p = [F.at(s - half, 0), F.at(s - front, out), F.at(s + front, out), F.at(s + half, 0)] as const, i = F.at(s, 0);
  return [wallOf(p[0], p[1], i), wallOf(p[1], p[2], i), wallOf(p[2], p[3], i)];
}
export const girdle = (F: Face, s: number, half: number, front: number, out: number, y0: number, y1: number, e: number, colour: string, e0 = e): RoofPart => ({
  type: 'crystal', colour, corners: ([[y0, e0], [y1, e]] as const).flatMap(([y, x]) => [F.at3(s - half - x, -0.05, y), F.at3(s - front - x * 0.6, out + x, y), F.at3(s + front + x * 0.6, out + x, y), F.at3(s + half + x, -0.05, y)]),
});
export function oriel(F: Face, s: number, wallOf: Parameters<typeof cants>[5], o: { floor: Floor; foot: number; crown: number; half: number; front: number; out: number; n?: number; rubble?: boolean }): RoofPart[] {
  const { floor: [y0, y1], foot, crown, half, front, out } = o, [L, C, R] = cants(F, s, half, front, out, wallOf), g = (a: number, b: number, e: number, c: string, e0?: number): RoofPart => girdle(F, s, half, front, out, a, b, e, c, e0);
  const base = y0 - 0.42, h = (base - foot) / 3, body = y1 + 0.34;
  return [
    g(base, body, 0, LIME), g(body - 0.02, crown, -0.03, o.rubble ? WALL : LIME), g(crown - 0.02, crown + 0.12, 0.08, WEATHER),
    ...win(C, C.length / 2, [y0, y1], o.n ?? 2, { bare: true, light: (2 * front - 0.42 - ((o.n ?? 2) - 1) * FRAME) / (o.n ?? 2) }), ...[L, R].flatMap((S) => win(S, S.length / 2, [y0, y1], 1, { bare: true, light: Math.max(0.24, S.length - 0.5) })),
    ...(o.rubble ? [L, C, R].map((S) => rubble(S, 0.03, S.length - 0.03, body + 0.1, crown - 0.02, 0.012, 0.05, false)) : []),
    ...range(3).map((i): RoofPart => { const k0 = 0.28 + i * 0.22, k1 = k0 + 0.24; return { type: 'crystal', colour: i % 2 ? '#b0a399' : '#998c86', corners: ([[foot + i * h, k0], [foot + (i + 1) * h, k1]] as const).flatMap(([y, k]) => [F.at3(s - half * k, -0.05, y), F.at3(s - front * k, out * k, y), F.at3(s + front * k, out * k, y), F.at3(s + half * k, -0.05, y)]) }; }),
    ...nearOnly([g(base - 0.08, base + 0.1, 0.08, WEATHER), g(body - 0.08, body + 0.1, 0.09, WEATHER, 0.03)]),
  ];
}

const strips = (F: Face, l: Pt, apex: Pt, r: Pt, out: number, depth: number): RoofPart[] => {
  const y0 = Math.min(l[1], r[1]), n = Math.max(3, Math.round((apex[1] - y0) / 0.35)), h = (apex[1] - y0) / n;
  const x = (p: Pt, y: number): number => (y <= p[1] ? p[0] : p[0] + ((apex[0] - p[0]) * (y - p[1])) / (apex[1] - p[1]));
  return range(n).flatMap((i) => { const y = y0 + i * h, m = y + h * 0.45, a = x(l, m), b = x(r, m); laid(F, a + 0.1, b - 0.1, y, y + h, out); return b - a > 0.3 ? [rubble(F, a, b, y, y + h, out, depth, false)] : []; });
};
export function gable(F: Face, l: Pt, apex: Pt, r: Pt, o: { out?: number; thick?: number; lift?: number; knees?: boolean } = {}): RoofPart[] {
  const { out = 0.02, thick = 0.42, lift = 0.16, knees = true } = o;
  const rake = (p: Pt): RoofPart => F.solid([[p[0], p[1] - 0.06], [p[0] + Math.sign(p[0] - apex[0]) * 0.14, p[1] + 0.02], [apex[0], apex[1] + lift + 0.06], [apex[0], apex[1] - 0.1]], -thick - 0.04, out + 0.09, WEATHER);
  const low = Math.min(l[1], r[1]), base: Pt[] = [[l[0], low - 0.2], l, apex, r, [r[0], low - 0.2]];
  return [
    F.solid(base, -thick, out - 0.01, WALL), ...strips(F, l, apex, r, out, 0.05), rake(l), rake(r),
    ...nearOnly(knees ? [l, r].map((p) => { const d = Math.sign(p[0] - apex[0]); return bar(F, Math.min(p[0] - d * 0.12, p[0] + d * 0.16), Math.max(p[0] - d * 0.12, p[0] + d * 0.16), p[1] - 0.26, p[1] + 0.06, out + 0.13, WEATHER, -thick - 0.04); }) : []),
  ];
}
const slope = (...pts: CrystalPoint[]): void => {
  const [o, u, v] = pts as [CrystalPoint, CrystalPoint, CrystalPoint];
  slates.push((u[2] - o[2]) * (v[0] - o[0]) - (u[0] - o[0]) * (v[2] - o[2]) > 0 ? pts : [...pts].reverse());
};
type P3 = readonly [a: number, b: number, y: number];
export function slated(e0: Pt, e1: Pt, c: Pt, l0: number, l1: number, turn = false, roll = true): RoofPart[] {
  const q = (x: number, l: number, y: number): P3 => (turn ? [l, x, y] : [x, l, y]), low = Math.min(e0[1], e1[1]) - 0.15;
  for (const e of [e0, e1]) slope(...[q(e[0], l0, e[1]), q(e[0], l1, e[1]), q(c[0], l1, c[1]), q(c[0], l0, c[1])].map((p) => at3(...p)));
  return [
    hull(SLATE, ...[l0, l1].flatMap((l) => [q(e0[0], l, low), q(e1[0], l, low), q(e0[0], l, e0[1]), q(e1[0], l, e1[1]), q(c[0], l, c[1])])),
    ...(roll ? [strap(at3(...q(c[0], l0, c[1] + 0.07)), at3(...q(c[0], l1, c[1] + 0.07)), 0.26, 0.12, LEAD)] : []),
  ];
}
export function saddle(l: P3, apex: P3, r: P3, back: P3, rollers = true): RoofPart[] {
  slope(at3(...l), at3(...apex), at3(...back)); slope(at3(...r), at3(...apex), at3(...back));
  return [hull(SLATE, l, apex, r, back, [l[0], l[1], l[2] - 0.12], [r[0], r[1], r[2] - 0.12]), ...(rollers ? nearOnly([strap(at3(apex[0], apex[1], apex[2] + 0.05), at3(back[0], back[1], back[2] + 0.05), 0.2, 0.1, LEAD)]) : [])];
}
export const stackCap = ([a, b, da, db, top]: readonly [number, number, number, number, number], colour = WEATHER): RoofPart[] => {
  const ringed = (y0: number, y1: number, e: number): RoofPart => box(a - da / 2 - e, b - db / 2 - e, a + da / 2 + e, b + db / 2 + e, y0, y1, colour), n = Math.max(2, Math.round(Math.max(da, db) / 0.75));
  return [ringed(top - 0.02, top + 0.14, 0.12), ...nearOnly([ringed(top - 0.4, top - 0.28, 0.06), ringed(top + 0.14, top + 0.26, 0.03), ...range(n).map((i) => { const k = (i + 0.5) / n - 0.5, u = da > db ? a + k * (da - 0.2) : a, v = da > db ? b : b + k * (db - 0.2); return box(u - 0.14, v - 0.14, u + 0.14, v + 0.14, top + 0.26, top + 0.3, VOID); })])];
};
export function ashlarStack(stack: readonly [number, number, number, number, number], from: number): RoofPart[] {
  const [a, b, da, db, top] = stack, foot = from + 0.75, e = 0.14, sides: [AB, AB][] = [[[a - da / 2, b - db / 2], [a - da / 2, b + db / 2]], [[a + da / 2, b + db / 2], [a + da / 2, b - db / 2]], [[a + da / 2, b - db / 2], [a - da / 2, b - db / 2]], [[a - da / 2, b + db / 2], [a + da / 2, b + db / 2]]];
  for (const [l, r] of sides) joints.push([at3(...l, foot + 0.3), at3(...r, foot + 0.3), at3(...r, top - 0.4), at3(...l, top - 0.4)]);
  return [
    box(a - da / 2, b - db / 2, a + da / 2, b + db / 2, from - 1.2, top, LIME), box(a - da / 2 - e, b - db / 2 - e, a + da / 2 + e, b + db / 2 + e, from - 1.4, foot, LIME),
    hull(WEATHER, ...([[foot - 0.02, e + 0.04], [foot + 0.22, 0]] as const).flatMap(([y, x]) => [-1, 1].flatMap((i) => [-1, 1].map((k): P3 => [a + i * (da / 2 + x), b + k * (db / 2 + x), y])))), ...stackCap(stack),
  ];
}
export const on = (w: Side, at: number): [Face, number] => [w.F, w.s(at)];
