import type { RoofPart } from '../../appearance/profile.ts';
import type { WallSurface } from '../../wall-surface.ts';
import { crown, endWall, frontAt, mainRoof, type Slopes } from './baldwin-north-gables.ts';
import { houseKit, nearOnly, range, type Kit, type Look, type P3, type Side } from './baldwin-north-pieces.ts';
import type { AB, House } from './baldwin-north-plan.ts';
import type { Gabled } from './huron-college-plan.ts';
import { peak, verge } from './spadina-crescent-pieces.ts';
import { deck } from './spadina-willcocks-bays.ts';

export interface Skin { colour: string; kind: WallSurface; mortar: string }
export interface Tiles { tiles: string; line: string }
export interface Peak { a: number; half: number; foot: number; y: number }
export interface Crest { board: string; deep?: number; over?: number; fill: Skin; lining?: string; ledge?: string | false }

export function gabledKit(house: House, look: Look, S: Slopes) {
  const K = houseKit(house, look), { slab, hull, course } = K;
  const skin = (path: readonly AB[], y0: number, y1: number, s: Skin, out = 0.08): RoofPart => course(path, y0, y1, out, s.colour, s.kind, s.mortar);
  function slopes(p: number, q: number, wall: number, t: Tiles, trim: string, gutter: string, open?: readonly [number, number, number]): RoofPart[] {
    const [e, y] = S.front, [r, z] = S.back, eaves = open ? ([[p, open[0]], [open[1], q]] as const).filter(([u, v]) => v - u > 0.1) : ([[p, q]] as const);
    return [
      ...mainRoof(K, p, q, S, t.tiles, t.line, open), ...eaves.flatMap(([u, v]) => [slab(u, wall - 0.05, v, e - 0.04, y - 0.3, y - 0.16, trim), slab(u, e - 0.06, v, e - 0.01, y - 0.34, y - 0.02, trim), K.gutter(u, v, e, y + 0.02, gutter)]), slab(p, r + 0.02, q, r + 0.24, z - 0.3, z - 0.14, trim),
    ];
  }
  const end = (a: number, k: 1 | -1, back: number, wall: number, s: Skin): RoofPart[] => endWall(K, a, k, back, wall, Math.min(S.front[1], S.back[1]) - 0.5, S, { out: 0.085, colour: s.colour, kind: s.kind, mortar: s.mortar });
  const rake = (a: number, k: 1 | -1, trim: string, deep = 0.2): RoofPart[] => ([S.front, S.back] as const).map(([b, y]) => hull(trim, ...[a, a + k * 0.05].flatMap((v): P3[] => [[v, b, y + 0.01], [v, S.ridge[0], S.ridge[1] + 0.01], [v, b, y - deep], [v, S.ridge[0], S.ridge[1] - deep]])));
  function crest(G: Peak, b: number, t: Tiles, o: Crest): RoofPart[] {
    const e = b + (o.over ?? 0.34), c = G.a, h = G.half, foot = Math.min(b, frontAt(S, G.foot) - 0.15), rb = S.ridge[0] + 0.05, ry = Math.min(G.y, S.ridge[1] + 0.03), w = h - 0.13;
    return [
      ...([-1, 1] as const).flatMap((k) => [...K.slope([[c + k * h, e, G.foot], [c, e, G.y], [c, rb, ry]], t.tiles, t.line, 0.12), ...K.slope([[c + k * h, e, G.foot], [c, rb, ry], [c + k * h, foot, G.foot]], t.tiles, t.line, 0.12)]),
      hull(o.fill.colour, [c - w, b - 0.02, G.foot - 0.04], [c + w, b - 0.02, G.foot - 0.04], [c, b - 0.02, G.y - 0.2], [c - w, foot - 0.02, G.foot - 0.04], [c + w, foot - 0.02, G.foot - 0.04], [c, rb, ry - 0.24]),
      ...peak(K, [c - h, b], [c + h, b], { at: c, half: h, foot: G.foot, y: G.y }, G.foot + 0.02, o.fill.colour, o.fill.kind, o.fill.mortar, 0.03), ...verge(K, c, h + 0.03, G.foot, G.y, e + 0.05, b, o.board, o.deep ?? 0.26, o.lining),
      ...(o.ledge === false ? [] : [slab(c - h + 0.06, b - 0.1, c + h - 0.06, b + 0.12, G.foot - 0.1, G.foot + 0.05, o.ledge ?? o.board)]),
    ];
  }
  const pane = (F: Side, p: number, q: number, y0: number, y1: number, o: { fill: string; ring?: string | false; rise?: number; frame?: string; sill?: string | false; deep?: number; plate?: string; lights?: number; rail?: number }): RoofPart[] => {
    K.sash(F, p, q, y0, y1, { frame: o.frame, sill: o.sill, lights: o.lights, rail: o.rail });
    return [...crown(F, p, q, y1, o.rise ?? 0.14, o.fill, o.ring ?? false, { deep: o.deep ?? 0.18 }), ...(o.plate ? [K.on(F, p - 0.09, q + 0.09, y0 - 0.02, y1 + 0.02, 0.02, o.plate)] : [])];
  };
  function rear(p: number, q: number, b: number, y: number, s: Skin | undefined, o: { deck: string; rim: string; from?: number; at?: readonly number[]; rows?: readonly (readonly [number, number])[]; wide?: number; frame?: string; left?: boolean; right?: boolean }): RoofPart[] {
    const f = o.from ?? S.back[0] + 0.2, B = K.lift(K.back(p, q, b), 0.09), w = o.wide ?? 0.42;
    for (const a of o.at ?? []) for (const [y0, y1] of o.rows ?? []) K.sash(B, a - w, a + w, y0, y1, o.frame ? { frame: o.frame, sill: o.frame } : {});
    return [...deck(K, p, b, q, f, y, o.deck, o.rim, 0.1), ...(s ? [skin([...(o.right === false ? [] : [[q, f] as AB]), [q, b], [p, b], ...(o.left === false ? [] : [[p, f] as AB])], 0, y - 0.05, s)] : [])];
  }
  function shed(p: number, q: number, b0: number, b1: number, low: number, high: number, s: Skin, t: Tiles, trim: string): RoofPart[] {
    return [
      ...K.slope([[p - 0.12, b0 - 0.18, low], [q + 0.12, b0 - 0.18, low], [q + 0.12, b1 + 0.05, high], [p - 0.12, b1 + 0.05, high]], t.tiles, t.line, 0.1), hull(s.colour, [p, b0, low - 0.2], [q, b0, low - 0.2], [p, b1, low - 0.2], [q, b1, low - 0.2], [p, b1, high - 0.12], [q, b1, high - 0.12]),
      skin([[q, b1], [q, b0], [p, b0], [p, b1]], 0, low - 0.12, s), slab(p - 0.12, b0 - 0.21, q + 0.12, b0 - 0.17, low - 0.16, low + 0.01, trim),
    ];
  }
  const lights = (F: Side, list: readonly (readonly [b: number, y0: number, y1: number, w: number])[], o: { frame?: string; sill?: string | false } = {}): void => { for (const [b, y0, y1, w] of list) K.sash(F, b - w, b + w, y0, y1, o); };
  const vents = (list: readonly (readonly [a: number, b: number])[], colour = '#5c5f61'): RoofPart[] => nearOnly(list.map(([a, b]) => { const y = S.ridge[1] - ((S.ridge[0] - b) / (S.ridge[0] - S.back[0])) * (S.ridge[1] - S.back[1]); return slab(a - 0.12, b - 0.12, a + 0.12, b + 0.12, y - 0.1, y + 0.18, colour); }));
  const skylight = (p: number, q: number, b0: number, b1: number, frame = '#3c3f43'): RoofPart[] => {
    const at = (b: number): number => S.ridge[1] - ((S.ridge[0] - b) / (S.ridge[0] - S.back[0])) * (S.ridge[1] - S.back[1]), f = (g: number, t: number): P3[] => [[p + g, b0 + g, at(b0 + g) + t], [q - g, b0 + g, at(b0 + g) + t], [q - g, b1 - g, at(b1 - g) + t], [p + g, b1 - g, at(b1 - g) + t]];
    return [hull(frame, ...f(0, 0.12), ...f(0, -0.05)), hull('#2b3138', ...f(0.07, 0.14), ...f(0.07, 0.02))];
  };
  return { ...K, K, S, skin, slopes, end, rake, crest, pane, rear, shed, lights, vents, skylight };
}
export type GabledKit = ReturnType<typeof gabledKit>;
export const facade = (T: GabledKit, h: Gabled, t = 0.09): Side => T.K.lift(T.K.front(h.a0, h.a1, h.wall), t);
export const spindles = (K: Kit, a0: number, a1: number, b: number, y0: number, y1: number, colour: string): RoofPart[] => {
  const n = Math.max(3, Math.round((a1 - a0) / 0.16));
  return [K.slab(a0, b - 0.05, a1, b + 0.05, y1 - 0.08, y1, colour), K.slab(a0, b - 0.05, a1, b + 0.05, y0, y0 + 0.07, colour), ...nearOnly(range(n).map((i) => { const a = a0 + ((i + 0.5) * (a1 - a0)) / n; return K.slab(a - 0.035, b - 0.03, a + 0.035, b + 0.03, y0 + 0.05, y1 - 0.05, colour); }))];
};
