import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { ReliefBar } from '../../appearance/parts/relief-panels.ts';
import type { RunsFace } from '../../appearance/parts/brick-runs.ts';
import type { StripWindow } from '../../appearance/parts/strip-windows.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import type { WallSurface } from '../../wall-surface.ts';
import { ab, EAVE, RIDGE, side, WALL_TOP, WINGS, type Side, type Wing } from './devonshire-house-plan.ts';
import { nearOnly } from './near-only.ts';
import type { Face } from './stonework.ts';

export const BRICK = '#885c4d', MORTAR = '#755346', STONE = '#8d695a', JOINT = '#a18574', DRESSED = '#7a5a49', CAP = '#9a8676';
export const OAK = '#7c5836', GLASS = '#2b3239', BLIND = '#8d9290', COPPER = '#566f64', PIPE = '#33403a', SLATE = '#777b78', SLATE_LINE = '#656a68', DARK = '#2a2c2d';

export type Pt = readonly [s: number, y: number];
export const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
export const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, from = -0.05): RoofPart => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], from, out, colour);
export const at3 = (a: number, b: number, y: number): CrystalPoint => { const p = ab(a, b); return [p[0], y, p[1]]; };
export const slab = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart =>
  ({ type: 'block', outline: [ab(a0, b0), ab(a1, b0), ab(a1, b1), ab(a0, b1)], y: y0, height: y1 - y0, colour });
export const course = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, surface: WallSurface, colour: string, mortar: string, depth = out + 0.1, closed = true): RoofPart =>
  ({ type: 'wallCourse', path: [F.at(s0, out), F.at(s1, out)], y: y0, height: y1 - y0, depth, surface, mortar, colour, closed });
export const ashlar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, depth?: number): RoofPart => { mottle(F, s0, s1, y0, y1, out); return course(F, s0, s1, y0, y1, out, 'rough-stone', STONE, JOINT, depth); };
export const brick = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, depth?: number, colour = BRICK, mortar = MORTAR): RoofPart => course(F, s0, s1, y0, y1, out, 'brick', colour, mortar, depth);
const COURSE = 0.35, BLOCKS = ['#75574b', '#9c7b6c', '#7f5b4e', '#957060', '#79584e'];
const blocks = new Map<string, CrystalPoint[][]>(), runs: RunsFace[] = [];
let grain = 1;
const chance = (): number => { grain = (grain * 48271) % 2147483647; return grain / 2147483647; };
function mottle(F: Face, s0: number, s1: number, y0: number, y1: number, out: number): void {
  for (let i = Math.ceil(y0 / COURSE - 0.01); (i + 1) * COURSE <= y1 + 0.01; i++) {
    for (let s = s0 + chance() * 0.8; s < s1 - 0.3;) {
      const w = Math.min(0.28 + chance() * 0.5, s1 - s), thin = chance() < 0.45, y = i * COURSE + (thin && chance() < 0.5 ? COURSE / 2 : 0), h = thin ? COURSE / 2 : COURSE, colour = `${thin ? 't' : 'w'}${y > i * COURSE ? 'u' : 'l'}${BLOCKS[Math.floor(chance() * BLOCKS.length)]!}`;
      if (w > 0.2 && chance() < 0.55) blocks.set(colour, [...(blocks.get(colour) ?? []), [F.at3(s, out, y), F.at3(s + w - 0.02, out, y), F.at3(s + w - 0.02, out, y + h), F.at3(s, out, y + h)]]);
      s += w + (chance() < 0.4 ? 0 : chance() * 0.9);
    }
  }
}
const brickFace = (F: Face, s0: number, s1: number, y0: number, y1: number, out = 0): void => { runs.push({ left: F.at(s0, out), right: F.at(s1, out), y0, y1 }); };
export const grains = (): RoofPart[] => [
  ...[...blocks].map(([key, faces]): RoofPart => { const h = key[0] === 't' ? COURSE / 2 : COURSE, at = key[1] === 'u' ? COURSE * 0.75 : h / 2; return { type: 'scoreLines', faces, dir: 'courses', pitch: COURSE, width: h - 0.026, start: at, out: 0.012, colour: key.slice(2) }; }),
  { type: 'brickRuns', faces: runs, share: 0.13, colours: ['#73503f', '#764c3e', '#905f50', '#6b4d43'], longest: 4, out: 0.03, seed: 7 },
];
export const forward = (F: Face, t: number): Face => ({
  ...F, at: (s, u) => F.at(s, u + t), at3: (s, u, y) => F.at3(s, u + t, y), solid: (p, t0, t1, c) => F.solid(p, t0 + t, t1 + t, c),
  slab: (s0, s1, t0, t1, y, h, c) => F.slab(s0, s1, t0 + t, t1 + t, y, h, c), rect: (s0, s1, t0, t1) => F.rect(s0, s1, t0 + t, t1 + t),
});
export const strap = (p: CrystalPoint, q: CrystalPoint, w: number, h: number, colour: string): RoofPart => {
  const l = Math.hypot(q[0] - p[0], q[2] - p[2]), nx = (-(q[2] - p[2]) / l) * (w / 2), nz = ((q[0] - p[0]) / l) * (w / 2);
  return { type: 'crystal', colour, corners: [p, q].flatMap(([x, y, z]): CrystalPoint[] => [[x + nx, y - h, z + nz], [x - nx, y - h, z - nz], [x + nx, y, z + nz], [x - nx, y, z - nz]]) };
};

type Quad = CrystalPoint[];
const quad = (F: Face, s0: number, s1: number, y0: number, y1: number, t = 0): Quad => [F.at3(s0, t, y0), F.at3(s1, t, y0), F.at3(s1, t, y1), F.at3(s0, t, y1)];
export interface Floor { sill: number; head: number }
export const GROUND: Floor = { sill: 2.16, head: 3.93 }, FIRST: Floor = { sill: 5.18, head: 6.84 }, SECOND: Floor = { sill: 8.26, head: 9.9 };
const SASH_W = 0.73, MULLION = 0.17;
const panes: StripWindow[] = [], rails: Quad[] = [], cellars: StripWindow[] = [], cellarGrid: Quad[] = [];
export function sash(F: Face, s: number, { sill, head }: Floor, n = 2, o: { w?: number; quoins?: boolean; transom?: number; bare?: boolean } = {}): RoofPart[] {
  const w = o.w ?? SASH_W, all = n * w + (n - 1) * MULLION, l = s - all / 2, r = s + all / 2, out: RoofPart[] = [];
  for (const i of range(n)) {
    const u = l + i * (w + MULLION);
    if (o.transom === undefined) {
      if (chance() < 0.24) { const m = (sill + head) / 2; panes.push({ left: F.at(u, 0), right: F.at(u + w, 0), y: sill, height: m - sill }, { left: F.at(u, 0), right: F.at(u + w, 0), y: m, height: head - m, glass: BLIND }); }
      else panes.push({ left: F.at(u, 0), right: F.at(u + w, 0), y: sill, height: head - sill });
      rails.push(quad(F, u + 0.05, u + w - 0.05, sill, head));
    } else panes.push({ left: F.at(u, 0), right: F.at(u + w, 0), y: sill, height: o.transom - sill }, { left: F.at(u, 0), right: F.at(u + w, 0), y: o.transom + 0.14, height: head - o.transom - 0.14 });
    if (i) out.push(bar(F, u - MULLION, u, sill, head, 0.15, DRESSED));
  }
  if (o.transom !== undefined) out.push(bar(F, l, r, o.transom, o.transom + 0.14, 0.15, DRESSED));
  if (!o.bare) out.push(bar(F, l - 0.24, r + 0.24, head, head + 0.24, 0.15, DRESSED), bar(F, l - 0.2, r + 0.2, sill - 0.16, sill, 0.2, DRESSED), bar(F, l - 0.15, l, sill, head, 0.14, DRESSED), bar(F, r, r + 0.15, sill, head, 0.14, DRESSED));
  if (o.quoins) for (const y of [sill + 0.34, head - 0.56]) out.push(bar(F, l - 0.36, l - 0.15, y, y + 0.3, 0.07, STONE), bar(F, r + 0.15, r + 0.36, y, y + 0.3, 0.07, STONE));
  return nearOnly(out);
}
export function cellar(F: Face, s: number, w: number, y0 = 0.1, y1 = 0.68): RoofPart[] {
  cellars.push({ left: F.at(s - w / 2, 0), right: F.at(s + w / 2, 0), y: y0, height: y1 - y0 }); cellarGrid.push(quad(F, s - w / 2, s + w / 2, y0, y1));
  return nearOnly([bar(F, s - w / 2 - 0.16, s + w / 2 + 0.16, y1, y1 + 0.2, 0.1, DRESSED)]);
}
export const joinery = (): RoofPart[] => [
  { type: 'stripWindows', windows: panes, bar: 0.075, deep: 0.105, out: 0.052, glass: GLASS, colour: OAK },
  { type: 'scoreLines', faces: rails, dir: 'courses', pitch: 60, width: 0.07, start: (GROUND.sill + GROUND.head) / 2, out: 0.09, colour: OAK },
  ...[FIRST, SECOND].map(({ sill, head }): RoofPart => ({ type: 'scoreLines', faces: rails, dir: 'courses', pitch: 60, width: 0.07, start: (sill + head) / 2, out: 0.09, colour: OAK })),
  { type: 'stripWindows', windows: cellars, bar: 0.05, deep: 0.085, out: 0.05, glass: '#59645f', colour: '#6d675a' },
  { type: 'scoreLines', faces: cellarGrid, dir: 'courses', pitch: 0.29, width: 0.03, start: 0.1, out: 0.06, colour: '#8d8a7c' }, { type: 'scoreLines', faces: cellarGrid, dir: 'ribs', pitch: 0.25, width: 0.03, out: 0.061, colour: '#8d8a7c' },
];

const MODILLION: ReliefBar[] = [[0.18, 0, 0.16, 0.13, 0.3]];
export const eaves = (F: Face, s0: number, s1: number): RoofPart[] => [
  bar(F, s0, s1, 10.44, EAVE, 0.5, COPPER), bar(F, s0, s1, 10.3, 10.46, 0.38, CAP, -0.3),
  ...nearOnly([bar(F, s0, s1, 10.1, 10.18, 0.07, DRESSED)]), { type: 'reliefPanels', from: F.at(s0, 0), to: F.at(s1, 0), y: 10.18, width: 0.52, panels: [MODILLION], colour: '#b5ab9c' },
];
export const base = (F: Face, s0: number, s1: number, y0 = 0): RoofPart[] => [ashlar(F, s0, s1, y0, 4.95, 0.06), bar(F, s0, s1, 4.93, 5.08, 0.15, DRESSED), ...nearOnly([bar(F, s0, s1, 7.02, 7.1, 0.03, DRESSED)])];
export const pipe = (F: Face, s: number, y0 = 0.1, y1 = 10.44): RoofPart[] => nearOnly([bar(F, s - 0.055, s + 0.055, y0, y1, 0.24, PIPE, 0.1), ...[1.6, 4.4, 7.4].filter((y) => y > y0).map((y) => bar(F, s - 0.09, s + 0.09, y, y + 0.07, 0.25, PIPE))]);

export function buttress(F: Face, s0: number, s1: number, y0: number, o: { top?: number; out?: number } = {}): RoofPart[] {
  const { top = 11.45, out = 0.15 } = o, c = (s0 + s1) / 2, wedge = (y: number, t0: number, t1: number): RoofPart => ({ type: 'crystal', colour: DRESSED, corners: [s0 - 0.03, s1 + 0.03].flatMap((s) => [F.at3(s, -0.05, y - 0.08), F.at3(s, t0 + 0.05, y - 0.08), F.at3(s, t0 + 0.05, y), F.at3(s, t1, y + 0.24), F.at3(s, -0.05, y + 0.24)]) });
  return [
    ...(y0 < 1.8 ? [ashlar(F, s0, s1, y0, 1.8, out + 0.2)] : []), ashlar(F, s0, s1, Math.max(1.8, y0), 5.2, out + 0.1), brick(F, s0, s1, 5.2, top, out, 0.7),
    ...nearOnly([...(y0 < 1.8 ? [wedge(1.8, out + 0.2, out + 0.1)] : []), wedge(5.2, out + 0.1, out), bar(F, s0 - 0.02, s1 + 0.02, 7, 7.12, out + 0.05, DRESSED)]),
    bar(F, s0 - 0.06, s1 + 0.06, top, top + 0.16, out + 0.08, CAP, -0.55), ...nearOnly([F.solid([[c - 0.03, 7.5], [c + 0.03, 7.5], [c + 0.03, 9.6], [c - 0.03, 9.6]], out, out + 0.012, MORTAR)]),
  ];
}
export function gable(F: Face, s0: number, s1: number, o: { steps: readonly Pt[]; apex: number; out: number }): RoofPart[] {
  const { steps, apex, out } = o, mid = (s0 + s1) / 2, back = 0.5, last = steps.at(-1)!, half = mid - s0 - last[0], n = 7;
  const rake = (k: 1 | -1): RoofPart => {
    const l = Math.hypot(half, apex - last[1]), ny = half / l, ns = (apex - last[1]) / l, s = (d: number): number => mid - k * d;
    return F.solid([[s(half + 0.12), last[1] - 0.06], [s(half + 0.12 + 0.2 * ns), last[1] - 0.06 + 0.2 * ny], [s(0), apex + 0.24], [s(0), apex]], -back - 0.06, out + 0.1, CAP);
  };
  const levels = [WALL_TOP - 0.1, ...steps.map(([, y]) => y)];
  return [
    ...steps.flatMap(([d], i): RoofPart[] => {
      const y0 = levels[i]!, y1 = levels[i + 1]!, l = s0 + d, r = s1 - d, stone = Math.min(y1, 11.45);
      return [
        ...(y0 < stone ? [ashlar(F, l, r, y0, stone, out + 0.04, back)] : []), ...(stone < y1 ? [brick(F, l, r, Math.max(y0, stone), y1, out, back)] : []),
        ...(i + 1 < steps.length ? [bar(F, l - 0.05, (steps[i + 1]?.[0] ?? d) + s0 + 0.05, y1, y1 + 0.13, out + 0.09, CAP, -back - 0.05), bar(F, s1 - (steps[i + 1]?.[0] ?? d) - 0.05, r + 0.05, y1, y1 + 0.13, out + 0.09, CAP, -back - 0.05)] : []),
      ];
    }),
    ...range(n).map((i) => { const h = (apex - last[1]) / n, w = half * (1 - (i + 0.5) / n); return brick(F, mid - w, mid + w, last[1] + i * h, last[1] + (i + 1) * h, out, back); }),
    rake(1), rake(-1), ...nearOnly([F.solid([[mid - 0.2, apex + 0.02], [mid + 0.2, apex + 0.02], [mid, apex + 0.34]], -back - 0.08, out + 0.12, CAP), bar(F, mid - 0.8, mid + 0.8, 11.4, 11.62, out + 0.07, STONE)]),
    ...slit(forward(F, out), mid),
  ];
}
const slit = (F: Face, s: number): RoofPart[] => { panes.push({ left: F.at(s - 0.17, 0), right: F.at(s + 0.17, 0), y: 11.5, height: 0.78 }); return nearOnly([bar(F, s - 0.34, s + 0.34, 12.28, 12.46, 0.06, DRESSED), bar(F, s - 0.3, s + 0.3, 11.38, 11.5, 0.08, DRESSED), ...[-1, 1].map((k) => bar(F, s + k * 0.235 - 0.065, s + k * 0.235 + 0.065, 11.5, 12.28, 0.05, DRESSED))]); };

export type Which = 'lo' | 'hi';
export const front = (w: Wing, which: Which, y: number, x0: number, x1: number): Side => {
  const p = (x: number): [number, number] => (w.along === 'a' ? [x, y] : [y, x]), flip = (w.along === 'a') === (which === 'lo');
  return flip ? side(p(x1), p(x0)) : side(p(x0), p(x1));
};
export const endWall = (w: Wing, x: 'x0' | 'x1'): Side => {
  const p = (y: number): [number, number] => (w.along === 'a' ? [w[x], y] : [y, w[x]]), flip = (w.along === 'a') === (x === 'x1');
  return flip ? side(p(w.hi.cross), p(w.lo.cross)) : side(p(w.lo.cross), p(w.hi.cross));
};
export interface FrontSpec {
  pairs: readonly number[]; singles?: readonly number[];
  ground?: { range?: (x: number) => boolean; cross0?: boolean; cross1?: boolean };
  hidden?: number; hiddenBay?: number;
  bay: 'court' | 'street'; bayGround?: boolean; bayDoor?: boolean;
  cross?: readonly number[];
  crossCellars?: readonly [boolean, boolean]; cellars?: readonly (readonly [x: number, w: number])[]; pipes?: readonly number[];
}
export function wingFront(w: Wing, which: Which, o: FrontSpec): RoofPart[] {
  const y = w[which], M = front(w, which, y.main, w.x0, w.x1), out: RoofPart[] = [], off = [-1.72, 1.72];
  const G = o.ground ?? {}, shown = G.range ?? ((): boolean => true), low = o.hidden ?? 4.9;
  const span = (S: Side, x0: number, x1: number): [number, number] => { const p = S.s(x0), q = S.s(x1); return p < q ? [p, q] : [q, p]; };
  for (const [x0, x1] of [[w.cross0, w.bay[0]], [w.bay[1], w.cross1]] as const) {
    const [s0, s1] = span(M, x0, x1), some = shown((x0 + x1) / 2);
    out.push(...base(M.F, s0, s1, some ? 0 : low), ...eaves(M.F, s0, s1)); brickFace(M.F, s0, s1, 5.1, 10.1);
  }
  const upper = [FIRST, SECOND], F0 = forward(M.F, 0.07);
  for (const [list, n] of [[o.pairs, 2], [o.singles ?? [], 1]] as const) for (const x of list) {
    out.push(...upper.flatMap((f) => sash(M.F, M.s(x), f, n, { quoins: n > 1 })));
    if (shown(x)) out.push(...sash(F0, M.s(x), GROUND, n));
  }
  for (const [x, cw] of o.cellars ?? []) out.push(...cellar(F0, M.s(x), cw));
  for (const x of o.pipes ?? []) out.push(...pipe(M.F, M.s(x), shown(x) ? 0.1 : low));
  for (const [x0, x1, open, below] of [[w.x0, w.cross0, G.cross0 ?? true, o.crossCellars?.[0]], [w.cross1, w.x1, G.cross1 ?? true, o.crossCellars?.[1]]] as const) {
    const C = front(w, which, y.cross, x0, x1), L = C.F.length, y0 = open ? 0 : low, c = L / 2, flip = C.s(x0) > C.s(x1) ? -1 : 1, P = 0.98;
    out.push(...base(C.F, P, L - P, y0), ...buttress(C.F, 0, P, y0), ...buttress(C.F, L - P, L, y0), ashlar(C.F, P, L - P, 10.05, 10.3, 0.05));
    out.push(...gable(C.F, 0, L, { steps: [[P - 0.1, 12], [1.55, 12.46]], apex: 14.05, out: 0.05 }));
    brickFace(C.F, P, L - P, 5.1, 10);
    if (below) for (const d of [-1.6, 1.6]) out.push(...cellar(forward(C.F, 0.07), c + d, 0.62, 0.1, 0.8));
    for (const d of o.cross ?? off) { const s = c + flip * d; out.push(...upper.flatMap((f) => sash(C.F, s, f, 2, { quoins: true }))); if (open) out.push(...sash(forward(C.F, 0.07), s, GROUND, 2)); }
  }
  const B = front(w, which, y.bay, w.bay[0], w.bay[1]), L = B.F.length, m = L / 2, P = 0.82, by = o.bayGround === false ? o.hiddenBay ?? low : 0;
  out.push(...base(B.F, P, L - P, by), ...buttress(B.F, 0, P, by, { out: 0.12, top: 11.4 }), ...buttress(B.F, L - P, L, by, { out: 0.12, top: 11.4 }));
  out.push(...gable(B.F, 0, L, { steps: [[P - 0.05, 11.95], [1.22, 12.1]], apex: 13.35, out: 0.04 }));
  brickFace(B.F, P, L - P, 5.1, 10.1);
  if (o.bay === 'court') out.push(...sash(B.F, m, { sill: 7.12, head: 9.95 }, 3, { w: 0.75, transom: 8.92, quoins: true }), ...sash(B.F, m, { sill: 4.42, head: 5.86 }, 3, { w: 0.75}));
  else {
    out.push(...upper.flatMap((f) => sash(B.F, m, f, 4, { w: 0.72, quoins: true })));
    if (o.bayGround !== false && !o.bayDoor) out.push(...sash(forward(B.F, 0.07), m, GROUND, 4, { w: 0.72 }));
  }
  return out;
}

export function wingEnd(w: Wing, x: 'x0' | 'x1', o: { pairs: readonly number[]; ground?: Floor | null; first?: boolean; gablet: number; door?: number; cellars?: readonly number[]; pipes?: readonly number[]; low?: number }): RoofPart[] {
  const { F, s } = endWall(w, x), L = F.length, low = o.low ?? 0, F0 = forward(F, 0.07), out: RoofPart[] = [];
  if (low < 4.9) out.push(...base(F, 0, L, low));
  brickFace(F, 0, L, Math.max(5.1, low), 10.1);
  out.push(...eaves(F, 0, s(o.gablet) - 1.3), ...eaves(F, s(o.gablet) + 1.3, L), ...gablet(F, s(o.gablet)));
  for (const b of o.pairs) out.push(...[...(o.first === false ? [] : [FIRST]), SECOND].flatMap((f) => sash(F, s(b), f, 2, { quoins: true })), ...(o.ground === null ? [] : sash(F0, s(b), o.ground ?? GROUND, 2)));
  for (const b of o.cellars ?? []) out.push(...cellar(F0, s(b), 0.8));
  for (const b of o.pipes ?? []) out.push(...pipe(F, s(b), Math.max(0.1, low)));
  if (o.door !== undefined) { const d = s(o.door); out.push(bar(F, d - 0.47, d + 0.47, 0.03, 2.18, 0.12, '#8c8f90'), ...nearOnly([bar(F, d - 0.62, d + 0.62, 2.18, 2.42, 0.13, DRESSED), bar(F, d - 0.55, d - 0.47, 0, 2.18, 0.15, '#6f7273'), bar(F, d + 0.47, d + 0.55, 0, 2.18, 0.15, '#6f7273'), bar(F, d + 0.3, d + 0.38, 1, 1.08, 0.19, DARK)])); }
  return out;
}

type P3 = readonly [x: number, y: number, h: number];
export function wingRoof(w: Wing): RoofPart[] {
  const P = ([x, y, h]: P3): CrystalPoint => (w.along === 'a' ? at3(x, y, h) : at3(y, x, h)), out: RoofPart[] = [], faces: Quad[] = [], over = 0.42;
  const cn = (w.lo.main + w.hi.main) / 2, x0 = (w.x0 + w.cross0) / 2, x1 = (w.cross1 + w.x1) / 2;
  const prism = (e0: number, e1: number, l0: number, l1: number, foot: number, top: number, turn = false): void => {
    const q = (across: number, along: number, h: number): P3 => (turn ? [across, along, h] : [along, across, h]), c = (e0 + e1) / 2;
    out.push({ type: 'crystal', colour: SLATE, corners: [q(e0, l0, foot), q(e0, l1, foot), q(e1, l0, foot), q(e1, l1, foot), q(c, l0, top), q(c, l1, top)].map(P) });
    for (const e of [e0, e1]) {
      const f = [q(e, l0, foot), q(e, l1, foot), q(c, l1, top), q(c, l0, top)].map(P), [o, u, v] = f as [CrystalPoint, CrystalPoint, CrystalPoint];
      faces.push((u[2] - o[2]) * (v[0] - o[0]) - (u[0] - o[0]) * (v[2] - o[2]) > 0 ? f : f.reverse());
    }
  };
  prism(w.lo.main - over, w.hi.main + over, x0, x1, EAVE - 0.06, RIDGE);
  prism(w.x0 - over, w.cross0 + over, w.lo.cross + 0.44, w.hi.cross - 0.44, EAVE - 0.06, RIDGE, true);
  prism(w.cross1 - over, w.x1 + over, w.lo.cross + 0.44, w.hi.cross - 0.44, EAVE - 0.06, RIDGE, true);
  prism(w.bay[0] + 0.02, w.bay[1] - 0.02, w.lo.bay + 0.44, w.hi.bay - 0.44, 11.1, 12.95, true);
  const roll = (p: P3, q: P3, ww = 0.28): void => { out.push(strap(P(p), P(q), ww, 0.12, COPPER)); };
  const h = RIDGE + 0.07;
  roll([x0, cn, h], [x1, cn, h]); roll([x0, w.lo.cross + 0.5, h], [x0, w.hi.cross - 0.5, h]); roll([x1, w.lo.cross + 0.5, h], [x1, w.hi.cross - 0.5, h]);
  const bc = (w.bay[0] + w.bay[1]) / 2; roll([bc, w.lo.bay + 0.5, 13.02], [bc, w.hi.bay - 0.5, 13.02]);
  for (const [xc, xe] of [[x0, w.cross0 + over], [x1, w.cross1 - over]] as const) for (const ye of [w.lo.main - over, w.hi.main + over]) roll([xe, ye, EAVE + 0.02], [xc, cn, RIDGE + 0.06], 0.3);
  out.push({ type: 'scoreLines', faces, dir: 'courses', pitch: 0.24, width: 0.03, out: 0.012, colour: SLATE_LINE });
  return out;
}
export function gablet(F: Face, s: number): RoofPart[] {
  const x = 1.3, y1 = 11.55, top = 12.55;
  return [
    ashlar(F, s - x, s + x, 10.05, y1, 0.08, 0.5), F.solid([[s - x, y1], [s + x, y1], [s, top]], -0.4, 0.07, STONE),
    ...[-1, 1].map((k) => F.solid([[s + k * (x + 0.12), y1 - 0.1], [s + k * (x + 0.12), y1 + 0.08], [s, top + 0.2], [s, top]], -0.45, 0.16, CAP)),
    ...nearOnly([-1, 1].map((k) => bar(F, s + k * (x - 0.05) - 0.17, s + k * (x - 0.05) + 0.17, y1 - 0.22, y1 + 0.02, 0.2, CAP, -0.45))),
    { type: 'crystal', colour: COPPER, corners: [F.at3(s - x, -0.4, 10.7), F.at3(s + x, -0.4, 10.7), F.at3(s - x, -0.4, y1), F.at3(s + x, -0.4, y1), F.at3(s, -0.4, top), F.at3(s - x, -1.5, 11.4), F.at3(s + x, -1.5, 11.4), F.at3(s, -2.7, top)] },
  ];
}
export const NORTH: Wing = WINGS.north, EAST: Wing = WINGS.east, SOUTH: Wing = WINGS.south;
