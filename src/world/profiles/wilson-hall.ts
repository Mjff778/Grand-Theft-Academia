import type { BuildingProfile, DoorSpec, FacadeRule, RoofPart } from '../appearance/profile.ts';
import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import { glazing } from './kit/glass-walls.ts';
import { GLYPHS, lettering, textWidth, type Stroke } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import { BRICK, CONCRETE, FLASHING, FRAME, GLASS, LETTER, OAK, ROOF } from './kit/new-college-materials.ts';
import { circle, loft, squareWindow, type Face } from './kit/stonework.ts';
import {
  ab, BACK, BENCH, BOX, CANOPY, CORNER, DECK, FRONT, FRONTS, HALL, inset, LOBBY, lower, LOWER_WEST, MODULE, NOOK, PIERS, rect, RETAINING, RIBBON, SILL, SOFFIT, STOREY, TALL, TALL_EDGE, TERRACE, wall, type AB, type Front,
} from './kit/wilson-hall-plan.ts';

const LAWN = '#5c6d14', HEDGE = '#4c5f34', WEATHERED = '#a39b8c', JOINT = '#9c9382', PLUM = '#5b4a4b', CURTAIN = '#b3b2aa', STEEL = '#b9bab6', TIMBER = '#7d5138';

type Solid = RoofPart & { type: 'crystal' };
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const mid = (p: AB, q: AB, k = 0.5): AB => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
const frame = (p: AB, q: AB): Face => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), m = mid(p, q); return wall(p, q, [m[0] + (3 * (q[1] - p[1])) / l, m[1] - (3 * (q[0] - p[0])) / l]); };
const facet = (pts: readonly AB[], i: number): Face => frame(pts[i]!, pts[i + 1]!);
const ring3 = (pts: readonly AB[], y: number): CrystalPoint[] => pts.map(([a, b]) => { const p = ab(a, b); return [p[0], y, p[1]]; });
const prism = (pts: readonly AB[], y0: number, y1: number, colour: string): Solid => ({ type: 'crystal', colour, corners: [...ring3(pts, y0), ...ring3(pts, y1)] });
const block = (pts: readonly AB[], y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: pts.map(([a, b]) => ab(a, b)), y: y0, height: +(y1 - y0).toFixed(3), colour });
const box = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart => block(rect(a0, b0, a1, b1), y0, y1, colour);
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, t0 = -0.05): Solid => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], t0, out, colour);
const band = (line: readonly AB[], y0: number, y1: number, t0: number, t1: number, colour: string): RoofPart =>
  ({ type: 'wallCourse', path: inset(line, -t1).map(([a, b]) => ab(a, b)), y: y0, height: +(y1 - y0).toFixed(3), depth: +(t1 - t0).toFixed(3), colour });
const cap = (line: readonly AB[], y0: number, y1: number, t0: number, t1: number, colour: string): RoofPart[] => {
  const back = inset(line, -t0), front = inset(line, -t1);
  return range(line.length - 1).map((i) => block([back[i]!, back[i + 1]!, front[i + 1]!, front[i]!], y0, y1, colour));
};
const FIGURES: Record<string, { w: number; strokes: readonly Stroke[] }> = {
  1: { w: 0.25, strokes: [[0.2, 0, 0.2, 1], [0.2, 1, 0, 0.82]] }, 7: { w: 0.6, strokes: [[0, 1, 0.6, 1], [0.6, 1, 0.2, 0]] },
  3: { w: 0.62, strokes: [[0, 0.95, 0.5, 1], [0.5, 1, 0.6, 0.8], [0.6, 0.8, 0.55, 0.53], [0.55, 0.53, 0.15, 0.52], [0.55, 0.53, 0.62, 0.25], [0.62, 0.25, 0.5, 0], [0.5, 0, 0, 0.05]] },
  6: { w: 0.62, strokes: [[0.55, 0.97, 0.15, 1], [0.15, 1, 0, 0.8], [0, 0.8, 0, 0.15], [0, 0.15, 0.15, 0], [0.15, 0, 0.5, 0], [0.5, 0, 0.62, 0.15], [0.62, 0.15, 0.62, 0.42], [0.62, 0.42, 0.5, 0.55], [0.5, 0.55, 0, 0.55]] },
  9: { w: 0.62, strokes: [[0.07, 0.03, 0.47, 0], [0.47, 0, 0.62, 0.2], [0.62, 0.2, 0.62, 0.85], [0.62, 0.85, 0.47, 1], [0.47, 1, 0.12, 1], [0.12, 1, 0, 0.85], [0, 0.85, 0, 0.58], [0, 0.58, 0.12, 0.45], [0.12, 0.45, 0.62, 0.45]] },
};
const figures = (F: Face, s: number, y: number, size: number, text: string, colour: string, t: number, deep: number, bold = 0.24): RoofPart[] => {
  let u = s; const h = (bold * size) / 2;
  return [...text].flatMap((c) => {
    const g = FIGURES[c] ?? GLYPHS[c]!, at = u; u += (g.w + 0.22) * size;
    return g.strokes.map(([u0, v0, u1, v1]): RoofPart => { const x0 = at + u0 * size, y0 = y + v0 * size, x1 = at + u1 * size, y1 = y + v1 * size, l = Math.hypot(x1 - x0, y1 - y0), dx = ((x1 - x0) / l) * h, dy = ((y1 - y0) / l) * h; return F.solid([[x0 - dx - dy, y0 - dy + dx], [x1 + dx - dy, y1 + dy + dx], [x1 + dx + dy, y1 + dy - dx], [x0 - dx + dy, y0 - dy - dx]], t, t + deep, colour); });
  });
};
const upwards = (F: Face, s: number, y: number, size: number, text: string, colour: string, t: number): RoofPart[] => {
  const h = 0.085 * size, out: RoofPart[] = []; let u = 0;
  for (const c of text) {
    const g = GLYPHS[c]; if (!g) { u += 0.45 * size; continue; }
    for (const [u0, v0, u1, v1] of g.strokes as readonly Stroke[]) {
      const p = [s - v0 * size, y + u + u0 * size] as const, q = [s - v1 * size, y + u + u1 * size] as const, l = Math.hypot(q[0] - p[0], q[1] - p[1]), dx = ((q[0] - p[0]) / l) * h, dy = ((q[1] - p[1]) / l) * h;
      out.push(F.solid([[p[0] - dy, p[1] + dx], [q[0] - dy, q[1] + dx], [q[0] + dy, q[1] - dx], [p[0] + dy, p[1] - dx]], t - 0.03, t + 0.02, colour));
    }
    u += (g.w + 0.22) * size;
  }
  return out;
};

const pane = (pts: readonly AB[], i: number, firstSill: number, height: number, o: { rows?: number; floor?: number; part?: AB; add?: boolean; width?: number } = {}): FacadeRule => {
  const F = facet(pts, i);
  return {
    walls: [F.at(F.length / 2, 0)], ...(o.part ? { parts: [ab(...o.part)] } : {}), window: { shape: 'rect', width: o.width ?? Math.floor((F.length - 0.02) * 20) / 20, height, spacing: 50, margin: 0 },
    firstSill, floorHeight: o.floor ?? STOREY, rows: o.rows ?? 1, ...(o.add ? { add: true } : {}),
  };
};
const each = (pts: readonly AB[], f: (i: number) => FacadeRule[]): FacadeRule[] => range(pts.length - 1).flatMap(f);
const posts = (pts: readonly AB[], rows: readonly number[], h = RIBBON, casements = true): RoofPart[] => nearOnly(range(pts.length - 1).flatMap((i) => {
  const F = facet(pts, i), l = F.length;
  return rows.flatMap((y) => [
    bar(F, -0.055, 0.055, y, y + h, -0.01, FRAME, -0.33),
    ...(casements && l > 1.1 ? (l > 2 ? [0.62, 0.8] : i % 2 ? [0.55, 0.78] : []).map((k) => bar(F, k * l - 0.035, k * l + 0.035, y, y + h, -0.2, FRAME, -0.33)) : []),
  ]);
}));
const curtains = (pts: readonly AB[], rows: readonly number[], h = RIBBON): RoofPart[] => range(pts.length - 1).flatMap((i) => {
  const F = facet(pts, i), l = F.length;
  return rows.flatMap((y, r): RoofPart[] => {
    const q = (i * 37 + r * 53 + pts.length * 11) % 10, whole = l < 2, a = 0.12, b = whole ? l - 0.12 : 0.62 * l - 0.05, w = q < 6 ? 1 : q < 8 ? 0.55 : 0;
    if (!w || b - a < 0.5) return [];
    const s1 = a + (b - a) * w;
    return [{ type: 'stripWindows', bar: 0.03, deep: 0.02, out: 0.012, windows: [{ left: F.at(a, -0.29), right: F.at(s1, -0.29), y: +(y + 0.1).toFixed(3), height: h - 0.2, glass: CURTAIN }] }];
  });
});
const ROWS3 = [0, 1, 2].map((k) => SILL + k * STOREY), ROWS4 = [...ROWS3, SILL + 3 * STOREY], CORNERROWS = [6.25, 9.1];
const turn = (corner: AB, a: number, b: number, rows: readonly number[], h = RIBBON): RoofPart[] => rows.map((y) => block([[corner[0] + a * 0.02, corner[1] + b * 0.02], [corner[0] + a * 0.02, corner[1] - b * 0.34], [corner[0] - a * 0.34, corner[1] - b * 0.34], [corner[0] - a * 0.34, corner[1] + b * 0.02]], y, y + h, FRAME));
const ledges = (line: readonly AB[], rows: readonly number[], h = RIBBON, top = true, out = 0.11): RoofPart[] => rows.flatMap((y, i) => [
  band(line, y - 0.17, y + 0.02, -0.12, out, CONCRETE), ...(top || i < rows.length - 1 ? [band(line, y + h - 0.02, y + h + 0.16, -0.12, out, CONCRETE)] : []),
]);

const STREETFRONTS: readonly Front[] = ['slabWest', 'slab', 'slabEast', 'back', 'east'];
const STREETLINE: AB[] = [[-24.42, 27.84], [-24.42, 30], [22.93, 30], [22.93, 20.89], [57.1, 20.89], [57.1, -1.7]];
const YARDLINE: AB[] = [...FRONTS.north.slice(0, 1), ...FRONTS.court, ...FRONTS.link.slice(1), [-24.42, -39.68]];
const YARDFREE: AB[] = [...FRONTS.north.slice(0, 1), ...FRONTS.court];
type Foot = 'fins' | 'lawn' | 'wall';
const foot = (i: number): Foot => { const a = mid(FRONTS.court[i]!, FRONTS.court[i + 1]!)[0]; return a > 8.6 ? 'fins' : a > -3.8 ? 'lawn' : 'wall'; };
const buried = (i: number): boolean => foot(i) === 'fins' && mid(FRONTS.court[i]!, FRONTS.court[i + 1]!)[0] < 18.6;
const panelled = (i: number): boolean => i === 11;
const facades: FacadeRule[] = [
  ...STREETFRONTS.flatMap((f) => each(FRONTS[f], (i) => (f === 'back' && panelled(i) ? [] : [pane(FRONTS[f], i, SILL - SOFFIT, RIBBON, { rows: 3 })]))),
  ...(['north', 'court'] as const).flatMap((f) => each(FRONTS[f], (i) => [pane(FRONTS[f], i, SILL - SOFFIT, RIBBON, { rows: 4 })])),
  ...each(FRONTS.link, (i) => [pane(FRONTS.link, i, SILL, RIBBON, { rows: 4 })]), ...each(FRONTS.northWest, (i) => [pane(FRONTS.northWest, i, SILL, RIBBON, { rows: 4, width: 1.75 })]),
  ...LOWER_WEST.map((w) => pane(w, 0, 3.3, 1.6, { part: [0, 27] })),
  ...each(lower('slab'), (i) => { const a = mid(lower('slab')[i]!, lower('slab')[i + 1]!)[0]; return i < 2 ? [] : a > 19 ? [pane(lower('slab'), i, 1.0, 1.6, { part: [21.8, 29] })] : [pane(lower('slab'), i, 3.3, 1.6, { part: [0, 27] }), ...(a > -18 ? [pane(lower('slab'), i, 0.32, 1.93, { part: [0, 27], add: true })] : [])]; }),
  ...[0, 1].map((i) => pane(lower('slabEast'), i, 1.0, 1.6, { part: [21.8, 28] })), pane(lower('slabEast'), 2, 1.0, 1.6, { part: [21.8, 24] }), pane([[22.33, 23.1], [22.33, 21.3]], 0, 1.0, 1.6, { part: [21.8, 24] }),
  ...each(lower('back'), (i) => [pane(lower('back'), i, 3.78, 1.15, { part: [40, 20] })]), ...each(lower('east'), (i) => [pane(lower('east'), i, 3.78, 1.15, { part: [55, 10] })]),
  ...each(lower('north'), (i) => [pane(lower('north'), i, 3.78, 1.15, { part: [50, -12] }), pane(lower('north'), i, 0.35, 1.95, { part: [50, -12], add: true })]),
  ...each(lower('court'), (i) => { const L = lower('court'), part: AB = [40, 10], k = foot(i); return k === 'lawn' ? [pane(L, i, 2.7, 2.2, { part })] : k === 'wall' ? [pane(L, i, 3.0, 1.9, { part })] : [pane(L, i, 3.78, 1.15, { part }), ...(buried(i) ? [] : [pane(L, i, 0.35, 1.95, { part, add: true })])]; }),
  ...each(FRONTS.cornerWest, (i) => (i < 2 ? [] : [pane(FRONTS.cornerWest, i, i < 4 ? 6.25 : 6.25 - CORNER.lip, 1.1, { rows: 2 })])),
  ...each(FRONTS.cornerSouth, (i) => [pane(FRONTS.cornerSouth, i, 6.25 - CORNER.lip, 1.1, { rows: 2 }), pane(FRONTS.cornerSouth, i, 2.95 - CORNER.lip, 2.0, { add: true })]),
  { walls: [ab(HALL.w, -15)], window: { shape: 'rect', width: 3.36, height: 0.5, spacing: 3.66, margin: 0 }, firstSill: 4.02, floorHeight: 3, rows: 1 },
  { walls: [ab(HALL.w, -15)], window: { shape: 'rect', width: 3.36, height: 2.2, spacing: 3.66, margin: 0 }, firstSill: 5.25, floorHeight: 3, rows: 1, add: true },
];

const S = frame([-24.42, 30], [22.93, 30]), s = (a: number): number => a + 24.42;
const leaf = (F: Face, m: number, y: number, w: number, h: number, out = 0.06): RoofPart[] => [squareWindow(F, m, y, w, h, 1, 1, FRAME, '#27302f', { out, bar: 0.1 }), ...nearOnly([bar(F, m - w / 2, m + w / 2, y + 0.85, y + 1.0, out + 0.03, FRAME), bar(F, m - w / 2, m + w / 2, y, y + 0.22, out + 0.03, FRAME)])];
const plank = (F: Face, m: number, w: number, y0: number, y1: number, out: number, colour: string): RoofPart[] => [bar(F, m - w / 2 - 0.07, m + w / 2 + 0.07, y0, y1 + 0.07, out, FRAME), bar(F, m - w / 2, m + w / 2, y0, y1, out + 0.03, colour), ...nearOnly([...range(4).map((i) => bar(F, m - w / 2 + ((i + 1) * w) / 5 - 0.008, m - w / 2 + ((i + 1) * w) / 5 + 0.008, y0, y1, out + 0.036, '#5d3f25')), bar(F, m + w * 0.3, m + w * 0.3 + 0.04, y0 + 0.85, y0 + 1.5, out + 0.09, LETTER)])];
function slab(): RoofPart[] {
  const L = lower('slab'), G = frame([-18.75, 30 - BACK], [18.73, 30 - BACK]), g = (a: number): number => a + 18.75;
  const spandrel = (a0: number, a1: number): RoofPart => box(a0, 30 - 1.0, a1, 29.62, 2.25, 3.26, CONCRETE);
  return [
    band(STREETLINE.slice(0, 4), SOFFIT - 0.04, 5.55, -0.7, 0.06, CONCRETE), spandrel(-20, 22.55),
    ...PIERS.map((a): RoofPart => ({ type: 'crystal', colour: CONCRETE, corners: [...ring3(rect(a - 0.3, 29, a + 0.3, 29.72), 0), ...ring3(rect(a - 0.24, 29, a + 0.24, 29.6), SOFFIT)] })),
    box(-13.2, 28.95, 18.5, 29.58, 0, 0.24, WEATHERED),
    ...nearOnly(range(L.length - 1).flatMap((i) => { const F = facet(L, i), a = L[i]![0], ys: [number, number][] = [[3.26, 4.95], ...(a > -14 && a < 18 ? [[0.32, 2.25] as [number, number]] : [])]; return a > 18.5 || i < 2 ? [] : ys.flatMap(([y0, y1]) => [bar(F, -0.06, 0.06, y0, y1, 0.01, FRAME, -0.33), bar(F, F.length * (i % 2 ? 0.76 : 0.24) - 0.04, F.length * (i % 2 ? 0.76 : 0.24) + 0.04, y0, y1, -0.14, FRAME, -0.33)]); })),
    ...nearOnly(LOWER_WEST.map((w) => { const F = facet(w, 0); return bar(F, -0.06, 0.06, 3.26, 4.95, 0.01, FRAME, -0.33); })),
    ...nearOnly(PIERS.slice(1).map((a) => box(a - 1.34, 29.615, a - 1.31, 29.63, 2.27, 3.24, JOINT))),
    ...[-0.0, 10.7].flatMap((a) => bench(rect(a - 1.5, 29.95, a + 1.5, 30.6), 'a')),
    bar(G, g(-18.45), g(-13.7), 0, 2.26, 0.02, FRAME), ...[-17.6, -16.6, -15.6, -14.6].flatMap((a) => leaf(G, g(a), 0.03, 0.96, 2.16)), box(-18.45, 29.36, -13.7, 29.75, 0, 0.04, '#8d8a86'),
    ...figures(S, s(-18.05), 2.53, 0.46, '40', LETTER, -0.4, 0.05),
    ...lettering(S, s(-15.7), 2.79, 0.21, 'WILSON', LETTER, { bold: 0.24, t: -0.4, deep: 0.05 }), ...lettering(S, s(-15.38), 2.48, 0.21, 'HALL', LETTER, { bold: 0.24, t: -0.4, deep: 0.05 }),
    box(-24.38, 28.6, -20.05, 29.62, 0, 3.26, CONCRETE), box(-20.1, 28.6, -19.0, 29.42, 0, 2.3, FRAME), box(-20.16, 29.2, -20.0, 29.62, 3.26, SOFFIT, FRAME),
    ...nearOnly([
      ...lettering(S, s(-23.85), 1.95, 0.23, 'NEW COLLEGE', '#7d7566', { bold: 0.18, t: -0.4, deep: 0.03 }), ...figures(S, s(-23.85) + textWidth('NEW COLLEGE', 0.23) + 0.12, 1.95, 0.23, '1967', '#7d7566', -0.4, 0.03, 0.18), bar(S, s(-24.0), s(-20.15), 2.24, 2.26, -0.36, JOINT, -0.42), bar(S, s(-24.0), s(-20.15), 1.88, 1.9, -0.36, JOINT, -0.42),
      bar(S, s(-22.12) - 0.01, s(-22.12) + 0.01, 0, 3.24, -0.365, JOINT, -0.42),
      bar(S, s(-23.65), s(-22.95), 1.1, 1.62, -0.34, '#b3282b', -0.42), bar(S, s(-21.55), s(-20.6), 0.62, 1.8, -0.34, '#d9dde0', -0.42), bar(S, s(-21.55), s(-20.6), 1.55, 1.8, -0.33, '#2b4a78', -0.42), bar(S, s(-21.35), s(-20.85), 1.05, 1.3, -0.33, '#5a6b80', -0.42),
      box(-19.95, 29.15, -19.2, 29.45, 0.75, 1.5, '#e3e2dc'), box(-19.85, 29.44, -19.4, 29.47, 0.85, 1.4, '#6f7270'), box(-20.0, 29.1, -19.15, 29.5, 0.6, 0.68, STEEL),
    ]),
  ];
}
function number30(): RoofPart[] {
  const at: AB[] = [...NOOK], A = frame(at[0]!, at[1]!), D = frame(at[1]!, at[2]!), E = frame(at[2]!, at[3]!), Q = frame([22.55, 29.62], [22.55, 20.9]), q = 0.14;
  return [
    block([[16.9, 28.4], [22.35, 28.4], [22.35, 21.2], [23.3, 21.2], [23.3, 31.35], [16.9, 31.35]], 0, q, WEATHERED),
    box(22.0, 20.6, 22.55, 29.0, 2.25, 3.26, CONCRETE),
    ...glazing(A, { s0: 0, s1: A.length, y0: 0, y1: 2.28 }, 2, 1, FRAME, '#27302f', { out: 0.05 }), ...glazing(E, { s0: 0.05, s1: 3.6, y0: 0, y1: 2.28 }, 5, 1, FRAME, '#27302f', { out: 0.05 }),
    bar(D, 0, D.length, 0, 2.28, 0.03, FRAME), box(18.7, 28.5, 18.86, 29.45, 0, 2.3, CONCRETE), bar(E, 3.6, E.length, 0, 0.3, 0.03, FRAME), ...[-0.27, 0.27].flatMap((k) => plank(D, D.length / 2 + k, 0.5, q, 2.15, 0.04, '#33261f')),
    ...plank(E, 4.4, 0.95, q, 2.15, 0.05, '#4a4442'), bar(E, 3.62, 3.86, 0, 2.28, 0.12, CONCRETE), bar(E, 4.95, E.length, 0, 2.28, 0.12, CONCRETE), box(21.1, 20.4, 22.52, 21.35, 0, SOFFIT, CONCRETE),
    ...figures(S, s(19.45), 2.53, 0.46, '30', LETTER, -0.4, 0.05),
    ...nearOnly([...FRONTS.slabEast.slice(1, 4).map(([, b]) => bar(Q, 29.62 - b - 0.05, 29.62 - b + 0.05, 3.26, 4.96, -0.1, FRAME, -0.5)), box(22.0, 29.0, 22.55, 29.62, 3.26, 3.28, FRAME)]),
    box(22.15, 29.2, 22.35, 29.42, 3.26, SOFFIT, FRAME),
  ];
}
function garage(): RoofPart[] {
  const { w, e, s: b1, deck, top } = TERRACE, D = frame([e, 29.4], [-24.42, 29.4]), line: AB[] = [[w, CORNER.s], [w, b1], [-24.4, b1]], west: AB[] = [[CORNER.w, 14.8], [CORNER.w, CORNER.s], [CORNER.east, CORNER.s], [CORNER.east, 24]];
  return [
    box(w, 25.9, e + 0.3, b1 - 0.1, CORNER.lip, deck, WEATHERED), band(line, CORNER.lip - 0.02, top, -0.28, 0, CONCRETE), box(w, 25.4, w + 0.4, b1, 0, 2.3, CONCRETE), box(w, 19.9, w + 0.45, 26, 0, CORNER.lip, CONCRETE), box(-27, 19.9, -25.5, 26, 0, CORNER.lip, CONCRETE),
    box(e - 0.45, 25.8, e + 0.12, b1 - 0.02, 0, CORNER.lip, CONCRETE), box(w + 0.4, 19.95, -26.9, 20.1, 0, CORNER.lip, '#3d3a37'), box(e, 27.4, -24.4, 28.95, 0, 3.0, CONCRETE), bar(D, 0, 0.35, 0, 2.3, 0.18, CONCRETE), bar(D, 1.27, D.length, 0, 2.3, 0.18, CONCRETE),
    ...plank(D, 0.81, 0.82, 0, 2.18, 0.03, OAK),
    ...ledges(west, CORNERROWS, 1.1), band([[CORNER.w, 20], ...west.slice(1)], 4.93, 5.25, -0.12, 0.08, CONCRETE), ...turn([CORNER.w, CORNER.s], -1, 1, [...CORNERROWS, 2.95], 1.1), ...cap([[CORNER.w, CORNER.n], ...west.slice(1)], CORNER.top - 0.02, CORNER.top + 0.13, -0.3, 0.05, FLASHING),
    box(CORNER.w - 0.02, CORNER.s - 0.34, CORNER.w + 0.34, CORNER.s + 0.02, 2.95, 5.0, FRAME),
    ...posts(FRONTS.cornerSouth, CORNERROWS, 1.1), ...posts(FRONTS.cornerWest.slice(2), CORNERROWS, 1.1), ...posts(FRONTS.cornerSouth, [2.95], 2.0),
    ...nearOnly([[-31.6, 1.5, 0.7], [-29.3, 2.4, 1.0], [-27.2, 1.4, 0.8], [-25.5, 1.2, 0.5]].map(([a, l, h]): RoofPart => loft(rect(a! - l! / 2, 28.5, a! + l! / 2, 29.25).map(([x, y]) => ab(x, y)), deck, rect(a! - l! / 3, 28.65, a! + l! / 3, 29.1).map(([x, y]) => ab(x, y)), deck + 0.75 + h!, HEDGE))),
    ...glazing(frame([-25.65, 24.4], [-25.65, 27.84]), { s0: 0.3, s1: 3.3, y0: 3.2, y1: 4.95 }, 2, 1, FRAME, GLASS, { out: 0.05 }), ...glazing(frame([-25.65, 27.84], [-24.42, 27.84]), { s0: 0.1, s1: 1.2, y0: 3.2, y1: 4.95 }, 1, 1, FRAME, GLASS, { out: 0.05 }),
  ];
}

function fins(name: 'back' | 'east' | 'north' | 'court', use: (i: number) => boolean = () => true, skip = -1): RoofPart[] {
  const out = FRONTS[name], L = lower(name), idx = range(L.length - 1).filter(use), joints = [...new Set(idx.flatMap((i) => [i, i + 1]))].filter((i) => i !== skip);
  return [
    band(out.slice(idx[0], idx[idx.length - 1]! + 2), 2.4, 3.5, -0.75, -0.16, CONCRETE),
    ...idx.flatMap((i) => { const quad = (t0: number, t1: number): AB[] => { const p = inset(out, -t0), q = inset(out, -t1); return [p[i]!, p[i + 1]!, q[i + 1]!, q[i]!]; }; return [...nearOnly([block(((): AB[] => { const [p, q, r, t] = quad(-0.75, -0.55) as [AB, AB, AB, AB], u = i === skip ? 0.35 : 0, v = i + 1 === skip ? 0.65 : 1; return [mid(p, q, u), mid(p, q, v), mid(t, r, v), mid(t, r, u)]; })(), 3.48, 3.8, PLUM)])]; }),
    ...joints.map((i): RoofPart => {
      const k = Math.min(i, L.length - 2), F = frame(out[k]!, out[k + 1]!), at = i === k ? 0 : F.length;
      return { type: 'crystal', colour: CONCRETE, corners: [[-0.9, 3.45], [-0.18, 3.45], [-0.04, SOFFIT + 0.02], [-0.9, SOFFIT + 0.02]].flatMap(([t, y]) => [-0.09, 0.09].map((d) => F.at3(at + d, t!, y!))) };
    }),
  ];
}
const column = (F: Face, at: number, y0: number, y1: number, t = -0.36): RoofPart => loft(circle(F.at(at, t), 0.24, 8), y0, circle(F.at(at, t), 0.24, 8), y1, CONCRETE);
function back(): RoofPart[] {
  const G = frame([22.33, 20.29], [56.5, 20.29]), g = (a: number): number => a - 22.33, C = frame([22.93, 20.89], [57.1, 20.89]), P = facet(FRONTS.back, 11), E = frame([56.5, 20.29], [56.5, -1.7]);
  return [
    ...fins('back', undefined, 12), ...fins('east', undefined, 0), { type: 'crystal', colour: CONCRETE, corners: [...ring3(rect(56.1, 19.89, 56.94, 20.73), 3.45), ...ring3(rect(56.1, 19.89, 57.06, 20.85), SOFFIT + 0.02)] }, box(56.4, 20.2, 56.94, 20.73, 2.4, 3.5, CONCRETE), band(STREETLINE.slice(3), SOFFIT - 0.04, SOFFIT + 0.24, -0.7, 0.06, CONCRETE),
    ...ROWS3.map((y) => bar(P, 0, P.length, y, y + RIBBON, 0.02, CONCRETE)),
    bar(G, g(46.0), g(46.45), 0, 2.42, 0.32, CONCRETE), ...glazing(G, { s0: g(46.45), s1: g(50.6), y0: 0.35, y1: 2.42 }, 3, 1, FRAME, '#2c3634', { out: 0.06 }), bar(G, g(46.45), g(50.6), 0, 0.36, 0.1, WEATHERED), bar(G, g(50.6), g(54.95), 0, 2.42, 0.36, CONCRETE),
    ...nearOnly([...lettering(G, g(47.0), 1.75, 0.15, '20', '#e8e4da', { bold: 0.24, t: 0.1, deep: 0.03 }), ...lettering(G, g(47.0), 1.53, 0.13, 'WILLCOCKS', '#e8e4da', { bold: 0.22, t: 0.1, deep: 0.03 }), ...lettering(G, g(47.0), 1.33, 0.13, 'STREET', '#e8e4da', { bold: 0.22, t: 0.1, deep: 0.03 }), ...[51.9, 53.4].map((a) => bar(G, g(a) - 0.01, g(a) + 0.01, 0, 2.4, 0.375, JOINT)), bar(G, g(50.7), g(54.9), 1.45, 1.47, 0.375, JOINT)]),
    bar(E, 0, 3.2, 0, 2.42, 0.36, CONCRETE), prism([[56.12, 20.22], [56.86, 20.68], [56.86, 19.0], [56.12, 19.0]], 0, 2.42, CONCRETE), ...plank(G, g(55.54), 1.02, 0.02, 2.2, 0.05, OAK), bar(G, g(54.9), g(56.2), 2.26, 2.45, 0.1, CONCRETE),
    ...figures(C, 55.1 - 22.93, 2.68, 0.5, '20', LETTER, -0.18, 0.06),
    ...glazing(E, { s0: 3.3, s1: 13, y0: 1.85, y1: 2.42 }, 4, 1, FRAME, GLASS, { out: 0.05 }),
    ...[[51.0, 54.6], [33.5, 38.0]].flatMap(([a0, a1]) => bench(rect(a0!, 21.05, a1!, 21.75), 'a')),
    ...plank(G, 1.2, 0.95, 0.02, 2.15, 0.05, '#5a5350'), bar(G, 0.0, 0.62, 0, 2.42, 0.1, CONCRETE), box(24.35, 21.3, 24.7, 21.7, 0, 0.62, WEATHERED),
  ];
}
function bench(o: AB[], dir: 'a' | 'b'): RoofPart[] {
  const [[a0, b0], , [a1, b1]] = o as [AB, AB, AB, AB], n = Math.round((dir === 'a' ? a1 - a0 : b1 - b0) / 0.14);
  return [box(a0 + 0.2, b0 + 0.15, a1 - 0.2, b1 - 0.15, 0, 0.34, WEATHERED), box(a0, b0, a1, b1, 0.33, 0.43, TIMBER), ...nearOnly(range(n - 1).map((i) => { const u = (dir === 'a' ? a0 : b0) + (i + 1) * 0.14; return dir === 'a' ? box(u - 0.012, b0 + 0.01, u + 0.012, b1 - 0.01, 0.43, 0.434, '#4a2e20') : box(a0 + 0.01, u - 0.012, a1 - 0.01, u + 0.012, 0.43, 0.434, '#4a2e20'); }))];
}
function court(): RoofPart[] {
  const C = FRONTS.court, L = lower('court'), n = C.length - 1, N = lower('north');
  const quad = (i: number, t0: number, t1: number): AB[] => { const p = inset(C, -t0), q = inset(C, -t1); return [p[i]!, p[i + 1]!, q[i + 1]!, q[i]!]; };
  const at = (a: number): number => range(n).reduce((m, i) => (Math.abs(L[i]![1] - a) < Math.abs(L[m]![1] - a) && L[i]![0] < -12 ? i : m), 0);
  const d = at(2.9), D = facet(L, d), w0 = range(n).findIndex((i) => foot(i) === 'wall');
  const long = (i: number): boolean => facet(C, i).length > 2;
  let run = 0; const cols = range(n).filter((i) => { const here = Math.abs((run / (2 * MODULE)) % 1) < 0.02 || Math.abs((run / (2 * MODULE)) % 1) > 0.98; run += long(i) ? MODULE : MODULE / 2; return here && i > 0; });
  return [
    band(YARDFREE, SOFFIT - 0.04, SOFFIT + 0.24, -0.7, 0.06, CONCRETE), ...fins('north'), ...fins('court', (i) => foot(i) === 'fins'), band(YARDFREE.slice(0, 2 + range(n).filter((i) => foot(i) === 'fins' && !buried(i)).length), 0, 0.3, -0.75, -0.57, WEATHERED),
    band(C.slice(w0, d + 1), 0, 3.0, -0.75, -0.4, CONCRETE), band(C.slice(d + 1), 0, 3.0, -0.75, -0.4, CONCRETE), ...range(n).filter((i) => foot(i) === 'wall' && i !== d).flatMap((i) => nearOnly([block(quad(i, -0.42, -0.385), 1.45, 1.47, JOINT)])),
    block(quad(d, -0.75, -0.4), 2.2, 3.0, CONCRETE), ...[-0.33, 0.33].flatMap((k) => (D.length > 1.2 ? plank(D, D.length / 2 + k, 0.6, 0.02, 2.12, 0.05, '#33261f') : [])),
    ...cols.map((i) => { const F = facet(C, i), k = foot(i); return column(F, 0, k === 'fins' ? 0 : k === 'wall' ? 2.9 : 0, k === 'fins' ? 2.45 : SOFFIT); }), ...[0, 1, 2].map((i) => column(facet(FRONTS.north, i), 0.3, 0, 2.45)),
    ...nearOnly(range(n).filter((i) => foot(i) !== 'fins' || !buried(i)).flatMap((i) => { const F = facet(L, i), [y0, y1]: [number, number] = foot(i) === 'lawn' ? [2.6, 4.95] : foot(i) === 'wall' ? [3.0, 4.95] : [0.3, 2.4]; return i === d && y0 < 1 ? [] : [bar(F, -0.055, 0.055, y0, y1, 0.01, FRAME, -0.33), ...(long(i) ? [bar(F, F.length * 0.72 - 0.035, F.length * 0.72 + 0.035, y0, y1, -0.14, FRAME, -0.33)] : [])]; })),
    ...nearOnly(range(3).flatMap((i) => { const F = facet(N, i); return [bar(F, F.length / 2 - 0.04, F.length / 2 + 0.04, 0.35, 2.4, -0.1, FRAME, -0.33)]; })),
  ];
}
function lawn(): RoofPart[] {
  const h = [3.2, 3.15, 2.95, 2.55, 2.15, 1.75, 1.3, 1.12, 1.05, 1, 1, 1, 1, 1, 1.05, 1.2, 1.5, 2.15, 2.75], T = 0.2, out = inset(RETAINING, -T), inn = inset(RETAINING, T);
  const slope = (o: readonly AB[], i: readonly AB[], y0: number, up: number, k: number, colour: string): RoofPart => ({ type: 'crystal', colour, corners: [k, k + 1].flatMap((j) => [o[j]!, i[j]!].flatMap((p) => [...ring3([p], y0), ...ring3([p], h[j]! + up)])) });
  const foots = inset(FRONTS.court, 0.62), near = foots.filter((_, i) => { const a = FRONTS.court[i]![0]; return a < 18.8 && a > -4.6; });
  const edge: [AB, number][] = [...inn.map((p, i): [AB, number] => [p, h[i]! - 0.16]), ...[...near].reverse().map((p): [AB, number] => [p, 2.58])], C: AB = [4, 6.5], top = 1.75;
  return [
    ...range(RETAINING.length - 1).map((k) => slope(out, inn, 0, 0, k, WEATHERED)), ...nearOnly(range(RETAINING.length - 1).flatMap((k): RoofPart[] => { const o2 = inset(RETAINING, -T - 0.015), y = 0.55 * Math.min(h[k]!, h[k + 1]!); return [block([o2[k]!, o2[k + 1]!, inn[k + 1]!, inn[k]!], y, y + 0.025, '#7d766a')]; })),
    ...edge.map(([p, y], i): RoofPart => { const [q, z] = edge[(i + 1) % edge.length]!; return { type: 'crystal', colour: LAWN, corners: [...ring3([p, q, C], 0.3), ...ring3([p], y), ...ring3([q], z), ...ring3([C], top)] }; }),
  ];
}

function canopy(): RoofPart[] {
  const { a, b, half, deep } = CANOPY, y0 = 2.95, y1 = 3.5, y2 = 3.68;
  return a.flatMap((m): RoofPart[] => {
    const W = frame([m - 0.17, b - 0.78], [m - 0.17, b + 0.78]), E = frame([m + 0.17, b + 0.78], [m + 0.17, b - 0.78]);
    return [
      { type: 'crystal', colour: CONCRETE, corners: [...ring3(rect(m - 0.18, b - 0.82, m + 0.18, b + 0.82), 0.3), ...ring3(rect(m - 0.15, b - 0.7, m + 0.15, b + 0.7), y0 + 0.05)] },
      { type: 'crystal', colour: CONCRETE, corners: [...ring3(rect(m - 0.15, b - 0.7, m + 0.15, b + 0.7), y0), ...ring3(rect(m - half, b - deep, m + half, b + deep), y1)] },
      box(m - half, b - deep, m + half, b + deep, y1, y2, CONCRETE), box(m - half - 0.02, b - deep - 0.02, m + half + 0.02, b + deep + 0.02, y2 - 0.03, y2 + 0.03, FLASHING),
      ...bench(rect(m - BENCH.a, b - BENCH.b, m + BENCH.a, b + BENCH.b), 'b'), box(m - 0.87, b - 0.97, m + 0.87, b + 0.97, 0, 0.34, WEATHERED),
      ...nearOnly([box(m - 0.17, b - 0.77, m + 0.17, b + 0.77, 2.5, 2.52, '#5f594f'), ...upwards(W, 1.42, 0.78, 0.155, 'NEW COLLEGE', '#8b8375', -0.005), ...upwards(E, 0.36, 0.78, 0.155, 'NEW COLLEGE', '#8b8375', -0.005)]),
    ];
  });
}

function spadina(): RoofPart[] {
  const { w, n, s: b1, top } = HALL, H = frame([w, n], [w, b1]), l = H.length, line: AB[] = [[w, n], [w, b1], [-27.2, b1]], K = frame([LOBBY.w, LOBBY.n], [LOBBY.w, LOBBY.s]), k = (b: number): number => b - LOBBY.n, F6 = range(7).map((i) => l / 2 + (i - 3) * 3.66);
  return [
    band(line, 4.52, 5.27, -0.12, 0.14, CONCRETE), band(line, 7.45, top + 0.02, -0.12, 0.14, CONCRETE), ...cap(line, top, top + 0.12, -0.35, 0.18, FLASHING),
    ...F6.map((u, i) => bar(H, Math.max(0, u - 0.17), Math.min(l, u + 0.17), 5.2, 7.5, i % 2 ? 0.02 : 0.1, i % 2 ? FRAME : CONCRETE, -0.3)), ...nearOnly(F6.map((u) => bar(H, Math.max(0, u - 0.16), Math.min(l, u + 0.16), 4.0, 4.54, 0.02, FRAME, -0.3))),
    band([[BOX.w, b1], [BOX.w, BOX.s], [BOX.e, BOX.s]], 4.4, BOX.top + 0.06, -0.12, 0.06, CONCRETE), box(-31.35, BOX.s, -31.05, 6.1, 4.5, 5.12, CONCRETE), ...range(6).map((i) => box(-31.1, 0.1 + i * 1.05, -28.3, 0.3 + i * 1.05, 4.6, 5.08, CONCRETE)), box(-31.1, -1.2, -30.8, -0.85, 0, 4.6, CONCRETE),
    bar(K, k(-0.95), K.length, 0, 2.2, 0.06, CONCRETE), bar(K, k(-0.95), K.length, 4.62, 4.9, 0.08, CONCRETE), ...glazing(K, { s0: k(-0.9), s1: K.length - 0.1, y0: 2.2, y1: 4.64 }, 6, 2, FRAME, GLASS, { out: 0.05 }), ...[3.05, 3.95].flatMap((b) => plank(K, k(b), 0.86, 0.02, 1.95, 0.08, '#4b2e20')),
    box(-28.98, 5.42, -28.3, 5.9, 0, TALL + 0.05, CONCRETE), box(-27.62, -4.0, -27.1, -3.55, LOBBY.top, TALL + 0.05, CONCRETE), box(-26.0, -9.1, -25.6, -8.75, HALL.top, TALL + 0.05, CONCRETE),
    ...((): RoofPart[] => { const J = frame([CORNER.w, CORNER.n], [CORNER.w, 12.2]); return [bar(J, 0.25, 2.25, 3.55, 4.95, 0.1, CONCRETE), squareWindow(J, 1.25, 3.75, 1.66, 1.0, 2, 1, FRAME, GLASS, { out: 0.12 })]; })(),
    ...((): RoofPart[] => { const J = frame([-22.08, -26.15], [-21.99, -8.97]); return ROWS4.slice(1).flatMap((y) => [bar(J, 1.1, 2.0, y - 0.15, y + RIBBON + 0.15, 0.1, CONCRETE), squareWindow(J, 1.55, y, 0.62, RIBBON, 1, 1, FRAME, GLASS, { out: 0.12 })]); })(),
  ];
}

function storeys(): RoofPart[] {
  const NW = frame(FRONTS.northWest[0]!, FRONTS.northWest[3]!), E = frame([56.04, 1.65], [56.04, -17.46]);
  return [
    ...ledges(STREETLINE, ROWS3), ...ledges(YARDLINE, ROWS4, RIBBON, false, 0.15),
    ...turn([-24.42, 30], -1, 1, ROWS3), ...turn([22.93, 30], 1, 1, ROWS3), ...turn([57.1, 20.89], 1, 1, ROWS3), ...turn([46.85, -14], -1, -1, ROWS4),
    ...STREETFRONTS.flatMap((f) => posts(FRONTS[f], ROWS3)), ...(['north', 'court', 'link'] as const).flatMap((f) => posts(FRONTS[f], ROWS4)),
    ...STREETFRONTS.flatMap((f) => (f === 'back' ? curtains(FRONTS.back.slice(0, 12), ROWS3) : curtains(FRONTS[f], ROWS3))), ...(['north', 'court', 'link'] as const).flatMap((f) => curtains(FRONTS[f], ROWS4)), ...curtains(FRONTS.cornerWest.slice(2), CORNERROWS, 1.1), ...curtains(FRONTS.cornerSouth, CORNERROWS, 1.1),
    ...ROWS4.flatMap((y) => [0, 1, 2, 3].map((i) => { const u = (i * NW.length) / 3; return bar(NW, Math.max(0, u - 0.32), Math.min(NW.length, u + 0.32), y, y + RIBBON, 0.05, CONCRETE); })),
    band(YARDLINE, ROWS4[3]! + RIBBON - 0.02, TALL + 0.02, -0.4, 0.16, CONCRETE), ...cap(YARDLINE, TALL + 0.02, TALL + 0.12, -0.4, 0.18, FLASHING),
    ...nearOnly(range(YARDLINE.length - 1).filter((i) => i % 2 === 0).map((i) => bar(facet(YARDLINE, i), -0.012, 0.012, 17.62, TALL, 0.17, JOINT))),
    ...cap(STREETLINE, FRONT - 0.03, FRONT + 0.13, -0.4, 0.07, FLASHING), band(TALL_EDGE.slice(3), 18.62, TALL + 0.02, -0.3, 0.05, CONCRETE), ...cap(TALL_EDGE, TALL + 0.02, TALL + 0.12, -0.4, 0.08, FLASHING),
    ...[[[-24.9, -42.1], [-24.9, -39.55]], [[-24.26, -39.55], [-24.26, -42.1]]].map((w): RoofPart => ({ type: 'wallCourse', path: w.map(([a, b]) => ab(a!, b!)), y: 4.45, height: TALL - 3.95, depth: 0.3, colour: BRICK, surface: 'brick' })), prism([[-24.92, -42.2], [-24.24, -42.2], [-24.24, -42.0], [-24.92, -42.0]], 4.45, TALL + 0.55, CONCRETE), box(55.24, -17.62, 56.12, -17.4, 0, TALL + 0.15, CONCRETE),
    ...ROWS4.flatMap((y) => [bar(E, 7.0, 8.3, y - 0.17, y + RIBBON + 0.17, 0.1, CONCRETE), squareWindow(E, 7.65, y, 0.9, RIBBON, 1, 1, FRAME, GLASS, { out: 0.12 })]),
  ];
}
function roofs(): RoofPart[] {
  const t = TALL, vent = (a: number, b: number): RoofPart => loft(circle(ab(a, b), 0.16, 6), t, circle(ab(a, b), 0.2, 6), t + 0.35, STEEL);
  return [
    box(-26.6, -3.2, -18.4, 5.0, t, t + 0.5, '#7c7b77'), box(-25.6, -2.2, -19.4, 2.6, t + 1.2, t + 4.3, '#a9aba7'), ...[-23.9, -21.0].map((a) => loft(circle(ab(a, 0.2), 1.15, 12), t + 4.3, circle(ab(a, 0.2), 1.15, 12), t + 4.75, '#6b6f70')), ...nearOnly([-23.9, -21.0].map((a) => loft(circle(ab(a, 0.2), 0.95, 12), t + 4.7, circle(ab(a, 0.2), 0.95, 12), t + 4.78, '#33383a'))),
    ...[[-25.4, -2.0], [-19.6, -2.0], [-25.4, 2.4], [-19.6, 2.4]].map(([a, b]) => box(a! - 0.12, b! - 0.12, a! + 0.12, b! + 0.12, t + 0.4, t + 1.3, '#6f716f')), box(-25.9, 5.4, -19.2, 6.4, t, t + 1.1, STEEL), box(-22.8, 6.3, -21.7, 14.2, t, t + 0.9, STEEL),
    box(-27.3, 8.4, -24.6, 14.2, t, t + 2.4, BRICK), box(-27.4, 8.3, -24.5, 14.3, t + 2.4, t + 2.58, FLASHING), box(16, 17.4, 19.1, 20.8, t, t + 1.7, '#8f8d88'), box(15.9, 17.3, 19.2, 20.9, t + 1.7, t + 1.84, FLASHING),
    ...cap([[-20.5, 18.5], [-20.5, 25], [-14.5, 25], [-14.5, 18.5], [-20.5, 18.5]], t, t + 0.35, -0.3, 0, FLASHING), box(-20.2, 18.8, -14.8, 24.7, t, t + 0.05, '#2b2c2d'),
    box(2.1, 16.3, 2.5, 25.4, t, t + 0.35, FLASHING), box(2.1, 25.6, 2.5, 29.5, DECK, DECK + 0.4, FLASHING), prism([[-17.2, 7], [-16.8, 7.1], [-20.3, 18.1], [-20.7, 18]], t, t + 0.35, FLASHING), box(-18.2, -4.4, -11.9, -4.1, t, t + 0.35, FLASHING), box(-18.3, 6.9, -13.0, 7.2, t, t + 0.35, FLASHING),
    ...[15.4, 18.5].map((b) => box(39.9, b - 0.12, 43.5, b + 0.12, DECK + 2.2, DECK + 2.5, CONCRETE)), ...[40.0, 43.4].flatMap((a) => [15.4, 18.5].map((b) => box(a - 0.12, b - 0.12, a + 0.12, b + 0.12, DECK, DECK + 2.2, CONCRETE))),
    ...nearOnly([...range(9).flatMap((i) => [vent(-8 + i * 3.4, 20.5 + (i % 3)), vent(24 + i * 3.1, 9.5 + ((i * 5) % 7))]), ...range(7).flatMap((i) => [vent(-20 + (i % 3) * 3, -36 + i * 4), vent(50 + (i % 2) * 3.4, -11 + i * 3.3)])]),
  ];
}

const doors: DoorSpec[] = [
  { wall: ab(-16.9, 29.4), width: 2.0, height: 2.1, shape: 'rect' },
  { wall: ab(20.75, 28.15), width: 1.0, height: 2.1, shape: 'rect' },
  { wall: ab(55.54, 20.29), width: 1.0, height: 2.1, shape: 'rect' },
  { wall: ab(LOBBY.w, 3.5), width: 1.7, height: 1.95, shape: 'rect' },
];

export default {
  osm: 'w10336058',
  name: 'Wilson Hall',
  wall: BRICK,
  roof: ROOF,
  trim: FRAME,
  glass: GLASS,
  surface: 'brick',
  facades,
  doors,
  roofParts: [...storeys(), ...slab(), ...number30(), ...garage(), ...back(), ...court(), ...lawn(), ...canopy(), ...spadina(), ...roofs()],
} satisfies BuildingProfile;
