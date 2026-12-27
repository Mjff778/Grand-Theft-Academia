import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { StripWindow } from '../../appearance/parts/strip-windows.ts';
import type { LocalXZ, RoofPart } from '../../appearance/profile.ts';
import type { WallSurface } from '../../wall-surface.ts';
import { GAP, GLYPHS, SPACE } from './lettering.ts';
import { nearOnly } from './near-only.ts';
import { bar, box, disc, forward, outer, piecesOn, range, type P3, type Pt } from './newman-centre-pieces.ts';
import type { Face } from './stonework.ts';
import { EAST, PLAIN, WEST, type AB, type Wing } from './windle-house-plan.ts';

export { bar, box, disc, forward, outer, range, type P3, type Pt };

export const BRICK = '#56372c', MORTAR = '#736559', DARK_BRICK = '#40302b', ORANGE_BRICK = '#70402f';
export const ROUGH = '#5f5a53', ROUGH_JOINT = '#4b4742', STONE = '#6b6459', SILL = '#8b867b';
export const WHITE = '#dcd9d0', SHUTTER = '#d6d2c8', LOUVRE = '#a6a297', GLASS = '#2b3138';
export const SHINGLE = '#3d4144', SHINGLE_LINE = '#303437', GUTTER = '#33373b', SOFFIT = '#c6bcc0', CEILING = '#b8afb3', SCALES = '#c5bfb1', SCALE_LINE = '#9b9588';
export const COPPER = '#46312b', COPPER_TOP = '#58423a', PAINT = '#6d4037', PAINT_DARK = '#542f28', OAK = '#875a34', IRON = '#1f2224', CONCRETE = '#a09b90';

type Quad = CrystalPoint[];
const quad = (F: Face, s0: number, s1: number, y0: number, y1: number): Quad => [F.at3(s0, 0, y0), F.at3(s1, 0, y0), F.at3(s1, 0, y1), F.at3(s0, 0, y1)];
function kit(w: Wing) {
  const base = piecesOn({ ab: w.ab, side: w.side }), o0 = w.ab(0, 0), da = w.ab(100, 0), db = w.ab(0, 100);
  const turn = ([a, b]: AB): LocalXZ => [(a * (da[0] - o0[0]) + b * (db[0] - o0[0])) / 100, (a * (da[1] - o0[1]) + b * (db[1] - o0[1])) / 100];
  function course(path: readonly AB[], y0: number, y1: number, out: number, colour: string, surface?: WallSurface, mortar?: string, o: { depth?: number; closed?: boolean } = {}): RoofPart {
    const off = outer(path, out);
    return { type: 'wallCourse', path: path.map((p, i): LocalXZ => { const c = w.corner(...p), d = turn([off[i]![0] - p[0], off[i]![1] - p[1]]); return [c[0] + d[0], c[1] + d[1]]; }), y: y0, height: y1 - y0, depth: o.depth ?? out + 0.12, colour, ...(surface ? { surface } : {}), ...(mortar ? { mortar } : {}), closed: o.closed ?? true };
  }
  return { ...base, ab: w.ab, side: w.side, course };
}
export const onWest = kit(WEST), onEast = kit(EAST), onPlain = kit(PLAIN);

const FRAME = 0.1, ONE = 60;
export type Panes = readonly [cols: number, rows: number];
function joinery() {
  const windows: StripWindow[] = [], upright: Quad[] = [], posts: Quad[] = [], level = new Map<string, Quad[]>(), louvres: Quad[] = [], solid: RoofPart[] = [], fine: RoofPart[] = [];
  const across = (kind: 'rail' | 'bar', y: number, q: Quad): void => { const k = `${kind} ${y.toFixed(3)}`; level.set(k, [...(level.get(k) ?? []), q]); };
  const grid = (F: Face, s0: number, s1: number, y0: number, y1: number, [cols, rows]: Panes): void => {
    for (const i of range(cols - 1)) { const m = s0 + ((i + 1) * (s1 - s0)) / cols; upright.push(quad(F, m - 0.03, m + 0.03, y0, y1)); }
    for (const i of range(rows - 1)) across('bar', y0 + ((i + 1) * (y1 - y0)) / rows, quad(F, s0, s1, y0, y1));
  };
  return {
    add(F: Face, s0: number, s1: number, y0: number, y1: number, o: { rail?: number; up?: Panes; low?: Panes; lights?: number; sill?: string | false; frame?: number } = {}): void {
      const n = o.lights ?? 1, g = o.frame ?? FRAME, w = (s1 - s0) / n;
      windows.push({ left: F.at(s0, 0), right: F.at(s1, 0), y: y0, height: y1 - y0, ...(n > 1 ? { lights: range(n).map(() => 1) } : {}) });
      for (const i of range(n)) {
        const l = s0 + i * w + g * 0.8, r = s0 + (i + 1) * w - g * 0.8;
        if (o.rail) { across('rail', o.rail, quad(F, l, r, y0, y1)); grid(F, l, r, o.rail, y1 - g, o.up ?? [4, 3]); grid(F, l, r, y0 + g, o.rail, o.low ?? [2, 2]); } else grid(F, l, r, y0 + g, y1 - g, o.up ?? [2, 2]);
      }
      if (o.sill !== false) fine.push(bar(F, s0 - 0.06, s1 + 0.06, y0 - 0.1, y0, 0.15, o.sill ?? WHITE));
    },
    shutter(F: Face, s0: number, s1: number, y0: number, y1: number, panels = 2): void {
      solid.push({ type: 'wallCourse', path: [F.at(s0, 0.055), F.at(s1, 0.055)], y: y0, height: y1 - y0, depth: 0.09, colour: SHUTTER });
      const h = (y1 - y0 - 0.05) / panels;
      for (const i of range(panels)) louvres.push(quad(F, s0 + 0.06, s1 - 0.06, y0 + 0.05 + i * h + 0.03, y0 + 0.05 + (i + 1) * h - 0.05));
    },
    parts(): RoofPart[] {
      const line = (faces: Quad[], dir: 'ribs' | 'courses', width: number, out: number, colour: string, start = 0, pitch = ONE): RoofPart => ({ type: 'scoreLines', faces, dir, pitch, width, out, colour, ...(dir === 'courses' ? { start } : {}) });
      return [
        { type: 'stripWindows', windows, bar: FRAME, deep: 0.1, out: 0.045, glass: GLASS, colour: WHITE },
        line(upright, 'ribs', 0.022, 0.06, WHITE), ...(posts.length ? [line(posts, 'ribs', 0.1, 0.1, WHITE)] : []),
        ...[...level].map(([k, faces]) => { const [kind, y] = k.split(' ') as [string, string]; return kind === 'rail' ? line(faces, 'courses', 0.065, 0.075, WHITE, +y) : line(faces, 'courses', 0.022, 0.061, WHITE, +y); }),
        ...solid, line(louvres, 'courses', 0.024, 0.06, LOUVRE, 0, 0.066), ...nearOnly(fine),
      ];
    },
  };
}
export const SASHES = joinery();
export function shuttered(F: Face, s0: number, s1: number, y0: number, y1: number, w: number, o: Parameters<typeof SASHES.add>[5] & { left?: boolean; right?: boolean; panels?: number } = {}): void {
  const l = o.left === false ? s0 : s0 + w, r = o.right === false ? s1 : s1 - w;
  SASHES.add(F, l + 0.01, r - 0.01, y0 + 0.04, y1 + 0.02, o);
  if (o.left !== false) SASHES.shutter(F, s0, l, y0, y1, o.panels);
  if (o.right !== false) SASHES.shutter(F, r, s1, y0, y1, o.panels);
}
export const pipe = (F: Face, s: number, y0: number, y1: number): RoofPart[] => nearOnly([bar(F, s - 0.045, s + 0.045, y0, y1, 0.13, GUTTER, 0.04), ...range(Math.floor((y1 - y0) / 2.2)).map((i) => bar(F, s - 0.07, s + 0.07, y0 + 0.9 + i * 2.2, y0 + 0.96 + i * 2.2, 0.14, GUTTER, 0))]);
export const course4 = (K: { block4: typeof onWest.block4 }, a0: number, b0: number, a1: number, b1: number, y0: number, y1: number): RoofPart => K.block4(a0, b0, a1, b1, y0, y1, BRICK, 'brick', MORTAR);
export function painted(F: Face, s: number, y: number, size: number, text: string, colour: string, t: number, bold = 0.17): RoofPart[] {
  const wide = new Map<number, Quad[]>(), h = (bold * size) / 2; let u = s;
  for (const c of text) {
    const g = GLYPHS[c]; if (!g) { u += SPACE * size; continue; }
    for (const [u0, v0, u1, v1] of g.strokes) {
      const x0 = u + u0 * size, y0 = y + v0 * size, x1 = u + u1 * size, y1 = y + v1 * size, l = Math.hypot(x1 - x0, y1 - y0), p = ((x1 - x0) / l) * h, q = ((y1 - y0) / l) * h;
      const ring: Pt[] = [[x0 + q, y0 - p], [x1 + q, y1 - p], [x1 - q, y1 + p], [x0 - q, y0 + p]], xs = ring.map((r) => r[0]), k = Math.floor((Math.max(...xs) - Math.min(...xs)) * 0.98 * 1e4) / 1e4;
      wide.set(k, [...(wide.get(k) ?? []), ring.map(([a, b]) => F.at3(a, 0, b))]);
    }
    u += (g.w + GAP) * size;
  }
  return [...wide].map(([width, faces]): RoofPart => ({ type: 'scoreLines', faces, dir: 'ribs', pitch: 9, width, out: t, colour }));
}
