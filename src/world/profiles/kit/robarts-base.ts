import type { LocalXZ, RoofPart } from '../../appearance/profile.ts';
import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import { nearOnly } from './near-only.ts';
import { COURSE, onSide, type Side, type ST } from './robarts-plan.ts';
import { wallFrame, type WallFrame } from './wall-frame.ts';

export const CONCRETE = '#a0998b';
export const SMOOTH = '#a7a092';
export const PANEL = '#7b756a';
export const JOINT = '#7a7467';
export const FLUTE = '#5d584f';
export const STRIP = '#a59e90';
export const DARK = '#2b3136';
export const FRAME = '#20272d';
export const GLASS = '#4a5a66';
export const MEMBRANE = '#8f8d87';
export const LOBBY_FLOOR = 4.6;

const LINES = {
  joints: { dir: 'courses', pitch: COURSE, width: 0.085, colour: JOINT, out: 0.02 },
  wallJoints: { dir: 'courses', pitch: COURSE, width: 0.085, colour: JOINT, out: 0.08 },
  flutes: { dir: 'ribs', pitch: 0.24, width: 0.08, colour: FLUTE, out: 0.02 },
} as const;
export type Kind = keyof typeof LINES;
type Style = { dir: 'courses' | 'ribs'; pitch: number; width: number; colour: string; out: number; start?: number };

interface Window { inside?: ST; bar?: number; rows?: number; bars?: number; rails?: number; frame?: string; glass?: string; deep?: number }

export interface Shell {
  p(k: Side, s: number, t: number, y: number): CrystalPoint;
  block(k: Side, outline: readonly ST[], y0: number, y1: number, colour: string): void;
  hull(k: Side, points: readonly (readonly [number, number, number])[], colour: string, more?: { glass: string; bands: { from: CrystalPoint; to: CrystalPoint; width: number }[] }): void;
  sides(k: Side, outline: readonly ST[], y0: number, y1: number, edges?: readonly number[]): CrystalPoint[][];
  lines(kind: Kind | Style, faces: readonly CrystalPoint[][]): void;
  poured(k: Side, outline: readonly ST[], y0: number, y1: number, edges?: readonly number[], colour?: string): void;
  pane(k: Side, a: ST, b: ST, y0: number, y1: number, o?: Window): void;
  inset(k: Side, a: ST, b: ST, y0: number, y1: number, o?: Window): { from: CrystalPoint; to: CrystalPoint; width: number }[];
  rim(k: Side, outline: readonly ST[], wide: number, y0: number, y1: number, colour: string, edges?: readonly number[]): void;
  coping(k: Side, outline: readonly ST[], cut: number, wide: number, y0: number, y1: number, colour: string, edges?: readonly number[]): void;
  frame(k: Side, a: ST, b: ST, inside?: ST): WallFrame;
  parts(): RoofPart[];
  push(...parts: RoofPart[]): void;
}

const area = (o: readonly ST[]): number => o.reduce((sum, [s, t], i) => { const q = o[(i + 1) % o.length]!; return sum + s * q[1] - q[0] * t; }, 0);
export function inset(outline: readonly ST[], by: number): ST[] {
  const n = outline.length, g = area(outline) > 0 ? 1 : -1;
  return outline.map((c, i): ST => {
    const a = outline[(i + n - 1) % n]!, b = outline[(i + 1) % n]!, e = Math.hypot(c[0] - a[0], c[1] - a[1]), f = Math.hypot(b[0] - c[0], b[1] - c[1]);
    const m: ST = [(-(c[1] - a[1]) / e) * g, ((c[0] - a[0]) / e) * g], o: ST = [(-(b[1] - c[1]) / f) * g, ((b[0] - c[0]) / f) * g], h = by / (1 + m[0] * o[0] + m[1] * o[1]);
    return [c[0] + (m[0] + o[0]) * h, c[1] + (m[1] + o[1]) * h];
  });
}

export function shell(origin: LocalXZ): Shell {
  const at = ([0, 1, 2] as const).map((k) => onSide(k, origin)), out: RoofPart[] = [], drawn = new Map<string, { style: Style; faces: CrystalPoint[][] }>();
  const p = (k: Side, s: number, t: number, y: number): CrystalPoint => { const [x, z] = at[k]!(s, t); return [x, y, z]; };
  const upright = (a: LocalXZ, b: LocalXZ, y0: number, y1: number): CrystalPoint[] => [[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]];
  const facing = (k: Side, a: ST, b: ST, inner: ST = [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 5]): { q: (s: number, d: number, y: number) => CrystalPoint; w: number } => {
    const inside = at[k]!(...inner);
    let [l, r] = [at[k]!(...a), at[k]!(...b)];
    if ((l[0] - inside[0]) * (l[1] - r[1]) + (r[0] - l[0]) * (l[1] - inside[1]) < 0) [l, r] = [r, l];
    const w = Math.hypot(r[0] - l[0], r[1] - l[1]), ux = (r[0] - l[0]) / w, uz = (r[1] - l[1]) / w;
    return { w, q: (s, d, y) => [l[0] + ux * s - uz * d, y, l[1] + uz * s + ux * d] };
  };
  type Q = ReturnType<typeof facing>['q'];
  const panes = (q: Q, w: number, y0: number, y1: number, { rows = 1 }: Window, bar: number, d: number) =>
    Array.from({ length: rows }, (_, i) => ({ from: q(w / 2, d, y0 + (i * (y1 - y0)) / rows + bar), to: q(w / 2, d, y0 + ((i + 1) * (y1 - y0)) / rows - bar), width: w - 2 * bar }));
  const bars = (q: Q, w: number, y0: number, y1: number, o: Window, bar: number, d: number): void => {
    const colour = o.frame ?? FRAME, n = o.bars ?? 0, m = o.rails ?? 0;
    const strip = (s0: number, s1: number, v0: number, v1: number): CrystalPoint[] => [q(s0, d, v0), q(s1, d, v0), q(s1, d, v1), q(s0, d, v1)];
    for (let i = 1; i <= n; i++) { const s = (w * i) / (n + 1); S.lines({ dir: 'ribs', pitch: 5, width: 0.09, colour, out: 0.01 }, [strip(s - 0.1, s + 0.1, y0, y1)]); }
    for (let i = 1; i <= m; i++) { const y = y0 + ((y1 - y0) * i) / (m + 1); S.lines({ dir: 'courses', pitch: 1000, start: +y.toFixed(3), width: 0.09, colour, out: 0.01 }, [strip(bar / 2, w - bar / 2, y - 0.1, y + 0.1)]); }
  };
  const S: Shell = {
    p,
    push: (...parts) => { out.push(...parts); },
    block: (k, outline, y0, y1, colour) => { out.push({ type: 'block', outline: outline.map(([s, t]) => at[k]!(s, t)), y: y0, height: y1 - y0, colour }); },
    hull: (k, points, colour, more) => { out.push({ type: 'crystal', corners: points.map(([s, t, y]) => p(k, s, t, y)), colour, ...more }); },
    sides: (k, outline, y0, y1, edges) => outline.flatMap((a, i) => {
      if (edges && !edges.includes(i)) return [];
      const b = outline[(i + 1) % outline.length]!, l = at[k]!(...a), r = at[k]!(...b);
      return [area(outline) > 0 ? upright(l, r, y0, y1) : upright(r, l, y0, y1)];
    }),
    lines: (kind, faces) => {
      const style: Style = typeof kind === 'string' ? LINES[kind] : kind, key = JSON.stringify(style);
      const entry = drawn.get(key) ?? { style, faces: [] };
      entry.faces.push(...faces);
      drawn.set(key, entry);
    },
    poured: (k, outline, y0, y1, edges, colour = CONCRETE) => { S.block(k, outline, y0, y1, colour); S.lines('joints', S.sides(k, outline, y0, y1, edges)); },
    pane: (k, a, b, y0, y1, o = {}) => {
      const { bar = 0.09, frame = FRAME, glass = GLASS, deep = 0.12 } = o, { q, w } = facing(k, a, b, o.inside);
      out.push({ type: 'crystal', colour: frame, glass, corners: [y0, y1].flatMap((y) => [q(0, -deep, y), q(w, -deep, y), q(w, 0.03, y), q(0, 0.03, y)]), bands: panes(q, w, y0, y1, o, bar, 0.03) });
      bars(q, w, y0, y1, o, bar, 0.11);
    },
    inset: (k, a, b, y0, y1, o = {}) => {
      const { q, w } = facing(k, a, b, o.inside), bar = o.bar ?? 0.09, colour = o.frame ?? FRAME;
      bars(q, w, y0, y1, o, bar, 0.075);
      const strip = (s0: number, s1: number, v0: number, v1: number): CrystalPoint[] => [q(s0, 0.055, v0), q(s1, 0.055, v0), q(s1, 0.055, v1), q(s0, 0.055, v1)];
      S.lines({ dir: 'ribs', pitch: 5, width: bar * 0.98, colour, out: 0.01 }, [strip(0, bar, y0, y1), strip(w - bar, w, y0, y1)]);
      for (const y of [y0 + bar / 2, y1 - bar / 2]) S.lines({ dir: 'courses', pitch: 1000, start: +y.toFixed(3), width: bar * 0.98, colour, out: 0.01 }, [strip(0, w, y - bar / 2, y + bar / 2)]);
      for (let i = 1; i < (o.rows ?? 1); i++) { const y = y0 + (i * (y1 - y0)) / o.rows!; S.lines({ dir: 'courses', pitch: 1000, start: +y.toFixed(3), width: bar * 2.1, colour, out: 0.01 }, [strip(0, w, y - bar * 1.2, y + bar * 1.2)]); }
      return panes(q, w, y0, y1, o, bar, 0);
    },
    rim: (k, outline, wide, y0, y1, colour, edges) => {
      const n = outline.length, inner = inset(outline, wide);
      outline.forEach((c, i) => { if (!edges || edges.includes(i)) S.block(k, [c, outline[(i + 1) % n]!, inner[(i + 1) % n]!, inner[i]!], y0, y1, colour); });
    },
    coping: (k, outline, cut, wide, y0, y1, colour, edges) => {
      const n = outline.length, top = inset(outline, cut), inner = inset(outline, wide);
      outline.forEach((c, i) => {
        const j = (i + 1) % n, d = outline[j]!;
        if (!edges || edges.includes(i)) S.hull(k, [[...c, y0], [...d, y0], [...inner[i]!, y0], [...inner[j]!, y0], [...top[i]!, y1], [...top[j]!, y1], [...inner[i]!, y1], [...inner[j]!, y1]], colour);
      });
    },
    frame: (k, a, b, inner = [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 5]) => wallFrame(at[k]!(...a), at[k]!(...b), at[k]!(...inner)),
    parts: () => [...out, ...[...drawn.values()].map(({ style, faces }): RoofPart => ({ type: 'scoreLines', faces, ...style }))],
  };
  return S;
}

export function courses(F: WallFrame, s0: number, s1: number, y0: number, y1: number, t: number): RoofPart {
  return { type: 'scoreLines', ...LINES.joints, faces: [[F.at3(s0, t, y0), F.at3(s1, t, y0), F.at3(s1, t, y1), F.at3(s0, t, y1)]] };
}

export function lowWall(p: LocalXZ, q: LocalXZ, inside: LocalXZ, thick: number, y0: number, y1: number, colour = CONCRETE): RoofPart {
  const F = wallFrame(p, q, inside);
  return F.slab(0, F.length, -thick, 0.08, y0, y1 - y0, colour);
}

const STEP = '#8f8078', RAIL = '#1d2022';

export function stair(at: LocalXZ, down: LocalXZ, across: LocalXZ, width: number, flights: number[], tread: number, landing: number, rails: number[]): { parts: RoofPart[]; length: number } {
  const p = (a: number, b: number, y: number): CrystalPoint => [at[0] + down[0] * a + across[0] * b, y, at[1] + down[1] * a + across[1] * b];
  const box = (a0: number, a1: number, b0: number, b1: number, y0: number, y1: number, colour: string): RoofPart =>
    ({ type: 'crystal', colour, corners: [y0, y1].flatMap((y) => [p(a0, b0, y), p(a1, b0, y), p(a1, b1, y), p(a0, b1, y)]) });
  const sloped = (a0: number, a1: number, b0: number, b1: number, h0: number, h1: number, deep: number, colour: string): RoofPart =>
    ({ type: 'crystal', colour, corners: [b0, b1].flatMap((b) => [p(a0, b, Math.max(0, h0 - deep)), p(a0, b, h0), p(a1, b, Math.max(0, h1 - deep)), p(a1, b, h1)]) });
  const risers = flights.reduce((s, n) => s + n, 0), rise = LOBBY_FLOOR / risers;
  const parts: RoofPart[] = [], fine: RoofPart[] = [];
  let a = 0, h = LOBBY_FLOOR;
  flights.forEach((n, f) => {
    const end = a + n * tread, foot = h - n * rise;
    parts.push(sloped(a, end, 0, width, h - rise - 0.02, Math.max(0.02, foot - rise - 0.02), 9, STEP));
    for (let k = 0; k < n; k++) {
      const top = h - (k + 1) * rise;
      if (top > 0.02) fine.push(box(a + k * tread, a + (k + 1) * tread, 0, width, Math.max(0, top - rise - 0.04), top, k % 2 ? STEP : '#94857c'));
    }
    for (const b of rails) {
      fine.push(sloped(a, end, b - 0.03, b + 0.03, h + 0.92, foot + 0.92, 0.06, RAIL));
      for (const t of [0.04, 0.5, 0.96]) fine.push(box(a + (end - a) * t - 0.03, a + (end - a) * t + 0.03, b - 0.03, b + 0.03, h - n * rise * t - 0.2, h - n * rise * t + 0.9, RAIL));
    }
    a = end; h = foot;
    if (f < flights.length - 1) { parts.push(box(a, a + landing, 0, width, 0, h, STEP)); a += landing; }
  });
  return { parts: [...parts, ...nearOnly(fine)], length: a };
}
