import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { StripWindow } from '../../appearance/parts/strip-windows.ts';
import type { LocalXZ, RoofPart } from '../../appearance/profile.ts';
import type { WallSurface } from '../../wall-surface.ts';
import { ab, place, side, type AB } from './founders-house-plan.ts';
import { nearOnly } from './near-only.ts';
import { bar, box, disc, outer, piecesOn, range, type Pt } from './newman-centre-pieces.ts';
import type { Face } from './stonework.ts';

export const { at3, hull, prism, slab, slates, fence } = piecesOn({ ab, side });
export { bar, box, disc, range, type Pt };

export const BRICK = '#695040', MORTAR = '#524338', RED = '#6d4b3c', SHADE = '#3b2d28';
export const STONE = '#5d4d42', STONE_DARK = '#4b4038', ROCK = '#66564d', ROCK_JOINT = '#4a3f39', RUBBLE = '#8b7d6b';
export const SASH = '#dcd7c9', CREAM = '#cbc2aa', CREAM_DARK = '#a99f86', SHINGLE = '#cfcabe', SHINGLE_LINE = '#a7a298', SOFFIT = '#cdbfba', GLASS = '#2b3036', LEADED = '#c9c3b2';
export const SLATE = '#484a4b', SLATE_LINE = '#37393a', METAL = '#7f868d', GUTTER = '#2c2c2d', DECK = '#aaaeae';
export const COLUMN = '#563428', WOOD = '#6d4430', WOOD_DARK = '#4c2f22', TREAD = '#6c3f31', IRON = '#262729', ESCAPE = '#74594d', CONCRETE = '#a49c8f', LEAF = '#3f5130', YEW = '#34452c', HEDGE = '#465a33', IVY = '#4a5f34';

const T = (16.5 * Math.PI) / 180, C = Math.cos(T), S = Math.sin(T);
export function course(path: readonly AB[], y0: number, y1: number, out: number, colour: string, surface?: WallSurface, o: { depth?: number; mortar?: string; closed?: boolean } = {}): RoofPart {
  const off = outer(path, out);
  return {
    type: 'wallCourse', y: y0, height: y1 - y0, depth: o.depth ?? out + 0.12, colour, ...(surface ? { surface, mortar: o.mortar ?? MORTAR } : {}), closed: o.closed ?? true,
    path: path.map((p, i): LocalXZ => { const c = place(p), a = off[i]![0] - p[0], b = off[i]![1] - p[1]; return [c[0] + a * C + b * S, c[1] + b * C - a * S]; }),
  };
}
export const brick = (F: Face, path: readonly Pt[], y0: number, y1: number, depth: number, closed = true, colour = BRICK): RoofPart =>
  ({ type: 'wallCourse', path: path.map(([s, t]) => F.at(s, t)), y: y0, height: y1 - y0, depth, surface: 'brick', mortar: MORTAR, colour, closed });
export function teeth(path: readonly AB[], y0: number, y1: number, out: number, pitch: number, width: number, colour: string): RoofPart {
  const faces = path.slice(1).map((q, i): CrystalPoint[] => { const F = side(path[i]!, q).F, l = F.length; return [F.at3(0, 0, y0), F.at3(l, 0, y0), F.at3(l, 0, y1), F.at3(0, 0, y1)]; });
  return { type: 'scoreLines', faces, dir: 'ribs', pitch, width, out, colour };
}

type Quad = CrystalPoint[];
const quad = (F: Face, s0: number, s1: number, y0: number, y1: number): Quad => [F.at3(s0, 0, y0), F.at3(s1, 0, y0), F.at3(s1, 0, y1), F.at3(s0, 0, y1)];
export interface Look { rail?: number; cols?: number; rows?: number; from?: number; post?: boolean; leaded?: boolean; sill?: number; tint?: string }
function joinery() {
  const FRAME = 0.075, windows: StripWindow[] = [], sills: RoofPart[] = [], posts: Quad[] = [], muntins: Quad[] = [], rails = new Map<string, Quad[]>();
  const level = (kind: string, y: number, q: Quad): void => { const k = `${kind} ${y.toFixed(3)}`; rails.set(k, [...(rails.get(k) ?? []), q]); };
  return {
    add(F: Face, sa: number, sb: number, y0: number, y1: number, o: Look = {}): void {
      const [s0, s1] = [Math.min(sa, sb), Math.max(sa, sb)], across = quad(F, s0 + 0.03, s1 - 0.03, y0, y1), top = o.from ?? y1 - FRAME, w = s1 - s0 - 2 * FRAME;
      windows.push({ left: F.at(s0, 0), right: F.at(s1, 0), y: y0, height: y1 - y0, ...(o.tint ? { glass: o.tint } : {}) });
      if (o.rail) level('rail', o.rail, across);
      if (o.post) { const m = (s0 + s1) / 2; posts.push(quad(F, m - 0.15, m + 0.15, y0 + 0.05, top)); }
      for (const i of range((o.cols ?? 1) - 1)) { const m = s0 + FRAME + ((i + 1) * w) / o.cols!; if (!(o.post && Math.abs(m - (s0 + s1) / 2) < 0.02)) muntins.push(quad(F, m - 0.1, m + 0.1, y0 + 0.06, top)); }
      for (const i of range((o.rows ?? 1) - 1)) level('muntin', y0 + FRAME + ((i + 1) * (top - y0 - FRAME)) / o.rows!, across);
      if (o.leaded) {
        const lo = o.rail! + 0.05, hi = y1 - FRAME, c = (s0 + s1) / 2, m = (lo + hi) / 2, h = w * 0.33, v = (hi - lo) * 0.38, l = (p: Pt, q: Pt): RoofPart => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]), x = (0.011 * (q[1] - p[1])) / d, y = (0.011 * (q[0] - p[0])) / d; return F.solid([[p[0] - x, p[1] + y], [q[0] - x, q[1] + y], [q[0] + x, q[1] - y], [p[0] + x, p[1] - y]], 0.02, 0.085, LEADED); };
        const ring: Pt[] = [[c - h, m], [c, m + v], [c + h, m], [c, m - v]];
        sills.push(...ring.map((p, i) => l(p, ring[(i + 1) % 4]!)), ...[-1, 1].flatMap((k) => [l([c + k * w * 0.36, lo], [c + k * w * 0.36, hi]), l([s0 + FRAME, m + k * v], [s1 - FRAME, m + k * v])]));
      }
      if (o.sill) sills.push(bar(F, s0 - 0.09, s1 + 0.09, y0 - 0.13, y0, o.sill, STONE));
    },
    parts(): RoofPart[] {
      const line = (faces: Quad[], dir: 'ribs' | 'courses', width: number, out: number, start = 0): RoofPart => ({ type: 'scoreLines', faces, dir, pitch: 60, width, out, colour: SASH, ...(dir === 'courses' ? { start } : {}) });
      return [
        { type: 'stripWindows', windows, bar: FRAME, deep: 0.1, out: 0.05, glass: GLASS, colour: SASH }, line(muntins, 'ribs', 0.028, 0.072), line(posts, 'ribs', 0.1, 0.102),
        ...[...rails].map(([k, faces]) => { const [kind, y] = k.split(' ') as ['rail' | 'muntin', string]; return line(faces, 'courses', kind === 'rail' ? 0.075 : 0.028, kind === 'rail' ? 0.1 : 0.072, +y); }),
        ...nearOnly(sills),
      ];
    },
  };
}
export const SASHES = joinery();
export const pipe = (F: Face, s: number, y0: number, y1: number): RoofPart[] => nearOnly([bar(F, s - 0.05, s + 0.05, y0, y1, 0.17, GUTTER, 0.06), F.solid([[s - 0.06, y1 - 0.1], [s + 0.06, y1 - 0.1], [s + 0.06, y1 + 0.5], [s - 0.06, y1 + 0.5]], 0.06, 0.6, GUTTER)]);
export function shrub(a: number, b: number, ra: number, rb: number, h: number, colour: string, k = 0): RoofPart & { type: 'crystal' } {
  const ring = (f: number, y: number, n = 7, turn = 0): (readonly [number, number, number])[] => range(n).map((i) => { const q = (2 * Math.PI * (i + k + turn)) / n, g = f * (0.92 + 0.16 * Math.abs(Math.sin(i * 2.4 + k * 9))); return [a + ra * g * Math.cos(q), b + rb * g * Math.sin(q), y] as const; });
  return hull(colour, ...ring(0.78, 0), ...ring(1, h * 0.4, 7, 0.4), ...ring(0.8, h * 0.78), ...ring(0.36, h, 5));
}
