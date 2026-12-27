import type { RoofPart } from '../../appearance/profile.ts';
import { crown, frontAt, type Slopes } from './baldwin-north-gables.ts';
import { GLASS, nearOnly, painted, range, type Kit, type Look, type P3, type Pt, type Side } from './baldwin-north-pieces.ts';
import type { AB, House } from './baldwin-north-plan.ts';
import { gabledKit, type Peak, type Skin, type Tiles } from './huron-gabled.ts';
import { peak, verge } from './spadina-crescent-pieces.ts';
import { ROW, type BAY_19 } from './henry-east-south-plan.ts';

export function eastHouse(house: House, look: Look, S: Slopes) {
  const T = gabledKit(house, look, S), { K } = T;
  const face = (b: number, t = 0.1): Side => K.lift(K.front(100, 200, b), t);
  const right = (a: number, t = 0.13): Side => K.lift(K.east(a, -30, 20), t), left = (a: number, t = 0.13): Side => K.lift(K.west(a, -30, 20), t), rearFace = (b: number, t = 0.1): Side => K.lift(K.back(100, 200, b), t);
  const twin = (F: Side, p: number, q: number, y0: number, y1: number, w: number, frame: string, sill?: string | false): RoofPart[] => { const c = (p + q) / 2; K.sash(F, p, c - w / 2, y0, y1, { frame, sill: sill ?? false }); K.sash(F, c + w / 2, q, y0, y1, { frame, sill: sill ?? false }); return [K.on(F, c - w / 2, c + w / 2, y0, y1, 0.07, frame), ...(sill ? [K.on(F, p - 0.1, q + 0.1, y0 - 0.14, y0, 0.12, sill)] : [])]; };
  const frontLight = (p: number, q: number, b0: number, b1: number, frame = '#3c3f43'): RoofPart[] => {
    const at = (b: number): number => S.front[1] + ((S.front[0] - b) / (S.front[0] - S.ridge[0])) * (S.ridge[1] - S.front[1]), f = (g: number, t: number): P3[] => [[p + g, b0 + g, at(b0 + g) + t], [q - g, b0 + g, at(b0 + g) + t], [q - g, b1 - g, at(b1 - g) + t], [p + g, b1 - g, at(b1 - g) + t]];
    return [K.hull(frame, ...f(0, 0.12), ...f(0, -0.05)), K.hull(GLASS, ...f(0.07, 0.14), ...f(0.07, 0.02))];
  };
  const fanlight = (F: Side, a: number, y: number, r: number, colour: string, out = 0.095): RoofPart[] => nearOnly(painted(F.F, [range(9).map((i): Pt => [F.s(a) + r * Math.cos((i * Math.PI) / 8), y + r * 0.75 * Math.sin((i * Math.PI) / 8)])], colour, out));
  function crest(G: Peak, b: number, t: Tiles, o: { board: string; deep: number; over: number; fill: Skin; ledge: string | false }): RoofPart[] {
    const e = b + o.over, c = G.a, h = G.half, foot = Math.min(b, frontAt(S, G.foot) - 0.15), rb = S.ridge[0] + 0.05, ry = Math.min(G.y, S.ridge[1] + 0.03), d = b - 0.3, w = h - 0.13, y = G.foot - 0.04;
    return [
      ...([-1, 1] as const).flatMap((k) => [...K.slope([[c + k * h, e, G.foot], [c, e, G.y], [c, d, G.y], [c + k * h, d, G.foot]], t.tiles, t.line, 0.12), ...K.slope([[c + k * h, d, G.foot], [c, d, G.y], [c, rb, ry]], t.tiles, t.line, 0.12), ...K.slope([[c + k * h, d, G.foot], [c, rb, ry], [c + k * h, Math.min(d - 0.05, foot), G.foot]], t.tiles, t.line, 0.12)]), K.hull(o.fill.colour, ...[b - 0.02, b - 0.14].flatMap((v): P3[] => [[c - w, v, y], [c + w, v, y], [c, v, G.y - 0.26]])),
      ...peak(K, [c - h, b], [c + h, b], { at: c, half: h, foot: G.foot, y: G.y }, G.foot + 0.02, o.fill.colour, o.fill.kind, o.fill.mortar, 0.03), ...verge(K, c, h + 0.03, G.foot, G.y, e + 0.05, b, o.board, o.deep), ...(o.ledge ? [K.slab(c - h + 0.06, b - 0.1, c + h - 0.06, b + 0.12, G.foot - 0.1, G.foot + 0.05, o.ledge)] : []),
    ];
  }
  return { ...T, crest, frontLight, fanlight, face, right, left, rearFace, twin };
}
export type EastHouse = ReturnType<typeof eastHouse>;

export function ribbed(K: Kit, a0: number, a1: number, wall: number, b: number, y0: number, y1: number, colour: string, groove: string, edge: string, high = y1 + 0.12): RoofPart[] {
  const F = K.front(a0, a1, b), n = Math.round((a1 - a0) / 0.17);
  return [
    K.slab(a0, b - 0.07, a1, b, y0, y1, colour), K.slab(a0, wall, a0 + 0.07, b, y0, y1, colour), K.slab(a1 - 0.07, wall, a1, b, y0, y1, colour), K.slab(a0 + 0.05, wall, a1 - 0.05, b - 0.05, y1 - 0.2, y1 - 0.14, '#a9aeb8'),
    K.hull(edge, ...[a0 - 0.07, a1 + 0.07].flatMap((a): P3[] => [[a, b + 0.1, y1 - 0.03], [a, b + 0.1, y1 + 0.05], [a, wall, y1 - 0.03], [a, wall, high]])), ...nearOnly(range(n - 1).map((i) => { const a = a0 + ((i + 1) * (a1 - a0)) / n; return K.on(F, a - 0.008, a + 0.008, y0 + 0.02, y1 - 0.04, 0.008, groove, 0); })),
  ];
}
export const low = (K: Kit, F: Side, p: number, q: number, y0: number, y1: number, o: { frame: string; ring: string | false; sill: string | false; fill?: string; rise?: number }): RoofPart[] => { K.sash(F, p, q, y0, y1, { frame: o.frame, sill: o.sill }); return crown(F, p, q, y1, o.rise ?? 0.14, o.fill ?? o.frame, o.ring, { deep: 0.2 }); };

export interface RowLook { brick: Skin; trim: string; gutter: string; tiles: Tiles; frame: string; sill: string }
export function terrace(T: EastHouse, i: 0 | 1 | 2, L: RowLook, up: readonly (readonly [number, number])[], o: { open?: readonly [number, number, number]; ends?: readonly [boolean, boolean] } = {}): RoofPart[] {
  const { K } = T, a0 = ROW.a[i], a1 = ROW.a[i + 1]!, F = T.face(ROW.wall, 0.13);
  return [
    T.skin([[a0, ROW.wall], [a1, ROW.wall]], 0, 6.65, L.brick), ...up.flatMap(([p, q]) => low(K, F, p, q, 4.45, 6.12, { frame: L.frame, ring: L.brick.mortar, sill: L.sill })), ...T.slopes(a0, a1, ROW.wall, L.tiles, L.trim, L.gutter, o.open),
    ...(o.ends?.[0] ? [T.skin([[a0, ROW.back], [a0, ROW.wall]], 0, 6.65, L.brick), ...T.end(a0, -1, ROW.back, ROW.wall, L.brick), ...T.rake(a0, -1, L.trim)] : []), ...(o.ends?.[1] ? [T.skin([[a1, ROW.wall], [a1, ROW.back]], 0, 6.65, L.brick), ...T.end(a1, 1, ROW.back, ROW.wall, L.brick), ...T.rake(a1, 1, L.trim)] : []),
  ];
}
export function metalBay(T: EastHouse, path: typeof BAY_19, brick: Skin, trim: string, metal: string, y: { sill: number; head: number; eave: number; top: number }): RoofPart[] {
  const [p, q, r, s] = path as readonly [AB, AB, AB, AB], w = p[1], ring = (g: number, h: number): P3[] => [[p[0] - g * 0.6, w, h], [q[0] - g * 0.4, q[1] + g, h], [r[0] + g * 0.4, r[1] + g, h], [s[0] + g * 0.6, w, h]], m = (q[0] + r[0]) / 2;
  return [
    T.skin(path, 0, y.eave - 0.2, brick), T.course(path, y.sill - 0.12, y.sill, 0.14, trim), T.course(path, y.head + 0.04, y.eave - 0.02, 0.12, trim), T.hull(metal, ...ring(0.26, y.eave - 0.05), ...ring(0.26, y.eave + 0.04), ...ring(0.14, y.eave + (y.top - y.eave) * 0.55)), T.hull(metal, ...ring(0.14, y.eave + (y.top - y.eave) * 0.5), [q[0] + 0.05, w, y.top], [r[0] - 0.05, w, y.top], [m, q[1] - 0.25, y.top - 0.03]),
  ];
}
export function backGable(T: EastHouse, a0: number, a1: number, from: number, b: number, eave: number, ridge: number, coat: Skin, tiles: Tiles, trim: string): RoofPart[] {
  const { K } = T, c = (a0 + a1) / 2;
  return [
    ...K.pitched('b', c, a0 - 0.25, a1 + 0.25, b - 0.25, from + 1.6, ridge, eave - 0.03, tiles.tiles, tiles.line, { thick: 0.13 }), T.skin([[a1, from], [a1, b], [a0, b], [a0, from]], 0, eave, coat), K.hull(coat.colour, ...[b - 0.03, b + 0.3].flatMap((v): P3[] => [[a0, v, eave - 0.1], [a1, v, eave - 0.1], [c, v, ridge - 0.18]])),
    ...K.barge(a0 - 0.25, a1 + 0.25, eave - 0.03, [c, ridge], b - 0.24, trim, 0.18),
  ];
}
