import type { RoofPart } from '../../appearance/profile.ts';
import type { AB, House } from './baldwin-north-plan.ts';
import { bar, nearOnly, range, type P3, type Side } from './baldwin-north-pieces.ts';
import { henryHouse, type HenryLook } from './henry-west-bays.ts';
import { buffArch, groundBay, slanted } from './henry-west-ground.ts';
import type { Front } from './henry-west-plan.ts';
import { groundLine, type GroundBay } from './henry-west-south-plan.ts';

export interface TerraceLook extends HenryLook { buff?: string; head?: string }
export function terraceHouse(house: House, h: Front, q: GroundBay, look: TerraceLook) {
  const T = henryHouse(house, h, look), { K, X, H, c } = T, W = h.wall, bay = groundBay(T.T, q, W), wall = K.lift(T.frontOf(0, h.end, W), 0.06), m = (q.f0 + q.f1) / 2;
  function front(o: { up: readonly (readonly [d: number, w: number])[]; sill: number; y0: number; y1: number; wide: number; slim: number }): RoofPart[] {
    const head = (F: Side, p: number, r: number, y: number): RoofPart[] => (look.buff ? buffArch(F, p, r, y, 0.02, look.frame, look.head ?? look.relief, look.buff) : T.bricks(F, p, r, y + 0.03, y + 0.24));
    const [n0, n1] = slanted(bay.near, o.slim), [f0, f1] = slanted(bay.far, o.slim), high = 6.36;
    for (const [d, w] of o.up) K.sash(wall, X(d - w / 2), X(d + w / 2), o.sill, high);
    K.sash(bay.mid, X(m - o.wide / 2), X(m + o.wide / 2), o.y0, o.y1); K.sash(bay.near, n0, n1, o.y0, o.y1); K.sash(bay.far, f0, f1, o.y0, o.y1);
    const flat = T.line([0, W], [h.end, W]);
    return [K.course(flat, 0.4, h.eave - 0.08, 0.06, look.brick, look.kind ?? 'brick', look.mortar), K.course(flat, 0, 0.45, 0.09, look.base ?? look.sill, look.kind ?? 'stone', look.mortar), K.course(bay.path, 0.4, q.top, 0.06, look.brick, look.kind ?? 'brick', look.mortar), K.course(bay.path, 0, 0.45, 0.09, look.base ?? look.sill, look.kind ?? 'stone', look.mortar), ...o.up.flatMap(([d, w]) => head(wall, X(d - w / 2), X(d + w / 2), high)), ...head(bay.mid, X(m - o.wide / 2), X(m + o.wide / 2), o.y1), ...head(bay.near, n0, n1, o.y1), ...head(bay.far, f0, f1, o.y1)];
  }
  function skirt(o: { y0: number; y1: number; low: number; high: number; colour: string; lip: string; cap: string; line?: string; run?: number }): RoofPart[] {
    const ring = (g: number): AB[] => [[q.in - g * 0.9, W], [q.f0 - g * 0.45, q.b + g], [q.f1 + g * 0.45, q.b + g], [Math.min(h.end + 0.02, q.out + g * 0.9), W]], at = (g: number, y: number): P3[] => ring(g).map(([d, b]): P3 => [d, b, y]), lo = at(o.low, o.y0), hi = at(o.high, o.y1), r = o.run, e = q.in + 0.25;
    const faces: P3[][] = [...range(3).map((i) => [lo[i]!, lo[i + 1]!, hi[i + 1]!, hi[i]!]), ...(r ? [[[0, W + r, o.y0], [e, W + r, o.y0], [e, W + r * 0.55, o.y1], [0, W + r * 0.55, o.y1]] as P3[]] : [])];
    return [
      H(o.colour, ...lo, ...hi), H(o.lip, ...at(o.low + 0.05, o.y0 - 0.09), ...at(o.low + 0.05, o.y0 + 0.02)), H(o.cap, ...at(o.high + 0.03, o.y1 - 0.02), ...at(o.high + 0.03, o.y1 + 0.05)),
      ...(r ? [H(o.colour, ...faces[3]!, [0, W, o.y0], [e, W, o.y0], [0, W, o.y1], [e, W, o.y1]), T.slab(0, W, e, W + r + 0.05, o.y0 - 0.09, o.y0 + 0.02, o.lip), T.slab(0, W, e, W + r * 0.55 + 0.03, o.y1 - 0.02, o.y1 + 0.05, o.cap)] : []),
      ...(o.line ? [K.slates(faces.map((f) => f.map(([d, b, y]): P3 => [X(d), b, y])), 0.2, o.line)] : []),
    ];
  }
  const awning = (d0: number, d1: number, b: number, y0: number, y1: number, high: number, colour: string, groove: string, top: string): RoofPart[] => {
    const F = T.frontOf(d0, d1, b), L = F.F.length, n = Math.round(L / 0.16);
    return [T.slab(d0, b - 0.06, d1, b, y0, y1, colour), T.slab(d0, W, d0 + 0.06, b, y0, y1, colour), T.slab(d1 - 0.06, q.b, d1, b, y0, y1, colour), T.slab(d0, W, d1, b - 0.04, y1 - 0.2, y1 - 0.14, '#a9aeb8'), H(top, [d0 - 0.06, b + 0.1, y1 - 0.02], [d1 + 0.06, b + 0.1, y1 - 0.02], [d0 - 0.06, b + 0.1, y1 + 0.05], [d1 + 0.06, b + 0.1, y1 + 0.05], [d0 - 0.06, W, y1 - 0.02], [d1 + 0.06, W, y1 - 0.02], [d0 - 0.06, W, high], [d1 + 0.06, W, high]), ...nearOnly(range(n - 1).map((i) => bar(F.F, ((i + 1) * L) / n - 0.008, ((i + 1) * L) / n + 0.008, y0 + 0.02, y1 - 0.03, 0.006, groove)))];
  };
  return { ...T, c, q, bay, wall, front, skirt, awning };
}
export type TerraceHouse = ReturnType<typeof terraceHouse>;
