import type { RoofPart } from '../../appearance/profile.ts';
import type { WallSurface } from '../../wall-surface.ts';
import { endWall, mainRoof, turned, type Slopes } from './baldwin-north-gables.ts';
import { GLASS, houseKit, LINING, nearOnly, range, type Kit, type Look, type P3, type Pt, type Side } from './baldwin-north-pieces.ts';
import type { AB, House } from './baldwin-north-plan.ts';
import { TERRACE } from './cecil-south-plan.ts';
import { deck } from './spadina-willcocks-bays.ts';

export interface Tiled { tiles: string; line: string }
export interface Coat { colour: string; kind: WallSurface; mortar: string }

export function rowHouse(house: House, look: Look, span: readonly [a0: number, a1: number], rise: { eave: number; ridge: number }, roof: Tiled) {
  const K = houseKit(house, look), { slab, hull, on } = K, [a0, a1] = span, S: Slopes = { front: [TERRACE.wall + 0.3, rise.eave], back: [TERRACE.back - 0.3, rise.eave - 0.05], ridge: [TERRACE.ridge, rise.ridge] };
  const wall = K.lift(K.front(a0, a1, TERRACE.wall), 0.02);
  function slopes(o: { trim: string; gutter: string; eaves: readonly (readonly [number, number])[]; open?: readonly [number, number, number]; ends?: readonly (readonly [a: number, k: 1 | -1, coat?: Coat])[] }): RoofPart[] {
    const [e, y] = S.front, [r, z] = S.back;
    return [
      ...mainRoof(K, a0, a1, S, roof.tiles, roof.line, o.open), ...o.eaves.flatMap(([p, q]) => [slab(p, TERRACE.wall - 0.05, q, e - 0.04, y - 0.3, y - 0.16, o.trim), slab(p, e - 0.06, q, e - 0.01, y - 0.34, y - 0.02, o.trim), K.gutter(p, q, e, y + 0.02, o.gutter)]),
      slab(a0, r + 0.02, a1, TERRACE.back + 0.05, z - 0.3, z - 0.14, o.trim), ...(o.ends ?? []).flatMap(([a, k, c]) => endWall(K, a, k, TERRACE.back, TERRACE.wall, rise.eave - 0.6, S, { out: 0.02, ...(c ? { colour: c.colour, kind: c.kind, mortar: c.mortar } : {}) })),
    ];
  }
  function behind(w: { a0: number; a1: number; b: number; top: number }, o: { deck: string; rim: string; coat?: Coat; from?: number; at?: readonly number[]; rows?: readonly (readonly [number, number])[]; wide?: number; frame?: string }): RoofPart[] {
    const B = K.lift(K.back(w.a0, w.a1, w.b), 0.08), b1 = o.from ?? TERRACE.back;
    for (const a of o.at ?? []) for (const [y0, y1] of o.rows ?? []) K.sash(B, a - (o.wide ?? 0.45), a + (o.wide ?? 0.45), y0, y1, o.frame ? { frame: o.frame, sill: o.frame } : {});
    return [...deck(K, w.a0, w.b, w.a1, b1, w.top, o.deck, o.rim, 0.1), ...(o.coat ? [K.course([[w.a1, b1], [w.a1, w.b], [w.a0, w.b], [w.a0, b1]], 0, w.top - 0.05, 0.08, o.coat.colour, o.coat.kind, o.coat.mortar)] : [])];
  }
  const light = (side: 'front' | 'back', p: number, q: number, y0: number, y1: number, frame = '#3c3f43'): RoofPart[] => {
    const [b, y] = S[side], at = (v: number): number => b + ((v - y) / (S.ridge[1] - y)) * (S.ridge[0] - b), f = (g: number, t: number): P3[] => [[p + g, at(y0 + g), y0 + g + t], [q - g, at(y0 + g), y0 + g + t], [q - g, at(y1 - g), y1 - g + t], [p + g, at(y1 - g), y1 - g + t]];
    return [hull(frame, ...f(0, 0.13), ...f(0, -0.05)), hull(GLASS, ...f(0.07, 0.15), ...f(0.07, 0.03))];
  };
  return { ...K, K, S, wall, slopes, behind, light, on };
}
export type RowHouse = ReturnType<typeof rowHouse>;

export function canted(K: Kit, bay: readonly AB[], out = 0.02): { near: Side; mid: Side; far: Side } {
  const free = (l: AB, r: AB): Side => K.lift({ F: K.side(l, r).F, s: (x) => x }, out);
  return { near: free(bay[0]!, bay[1]!), mid: K.lift(K.side(bay[1]!, bay[2]!), out), far: free(bay[2]!, bay[3]!) };
}
export function pillar(K: Kit, a: number, b: number, base: number, top: number, colour: string, pier?: readonly [colour: string, mortar: string, cap: string, kind?: WallSurface], r = 0.13, w = 0.4): RoofPart[] {
  const q = w / 2;
  return [
    ...(pier ? [K.block4(a - q, b - q, a + q, b + q, 0, base - 0.1, pier[0], pier[3] ?? 'brick', pier[1]), K.slab(a - q - 0.05, b - q - 0.05, a + q + 0.05, b + q + 0.05, base - 0.1, base, pier[2])] : []),
    K.slab(a - r * 1.3, b - r * 1.3, a + r * 1.3, b + r * 1.3, base, base + 0.08, colour), ...turned(K, a, b, [[base + 0.06, r * 1.08], [base + (top - base) * 0.35, r], [top - 0.16, r * 0.8], [top - 0.12, r * 1.1], [top - 0.07, r * 1.15]], colour, 10), K.slab(a - r * 1.3, b - r * 1.3, a + r * 1.3, b + r * 1.3, top - 0.08, top, colour),
  ];
}
export const canopy = (K: Kit, a0: number, a1: number, wall: number, b: number, beam: number, y: number, colour: string, edge: string, top: string): RoofPart[] => [
  K.slab(a0, b - 0.16, a1, b, beam, y - 0.02, colour), K.slab(a0, wall, a0 + 0.14, b - 0.1, beam, y - 0.02, colour), K.slab(a1 - 0.14, wall, a1, b - 0.1, beam, y - 0.02, colour), K.slab(a0 + 0.1, wall, a1 - 0.1, b - 0.12, y - 0.1, y - 0.05, LINING), K.slab(a0 - 0.12, wall, a1 + 0.12, b + 0.16, y - 0.03, y + 0.09, edge), K.slab(a0 - 0.06, wall, a1 + 0.06, b + 0.1, y + 0.08, y + 0.12, top),
];
export function pent(K: Kit, a0: number, a1: number, wall: number, b: number, low: number, high: number, roof: Tiled, trim: string, hip: readonly [west: number, east: number] = [0, 0]): RoofPart[] {
  const e = b + 0.25, q: P3[] = [[a0, e, low], [a1, e, low], [a1 - hip[1], wall, high], [a0 + hip[0], wall, high]], cheek: P3[][] = [...(hip[0] ? [[[a0, e, low], [a0 + hip[0], wall, high], [a0, wall, low]] as P3[]] : []), ...(hip[1] ? [[[a1, e, low], [a1, wall, low], [a1 - hip[1], wall, high]] as P3[]] : [])];
  return [
    K.hull(roof.tiles, ...q, [a0, wall, low], [a1, wall, low], ...([[a0, e], [a1, e], [a0, wall], [a1, wall]] as const).map(([a, v]): P3 => [a, v, low - 0.05])), K.slates([q, ...cheek], 0.17, roof.line),
    K.slab(a0, e - 0.06, a1, e + 0.01, low - 0.18, low - 0.03, trim), K.slab(a0, wall, a0 + 0.06, e - 0.04, low - 0.18, low - 0.03, trim), K.slab(a1 - 0.06, wall, a1, e - 0.04, low - 0.18, low - 0.03, trim), K.slab(a0 + 0.04, wall, a1 - 0.04, e - 0.04, low - 0.14, low - 0.1, LINING), K.slab(a0 + 0.12, b - 0.16, a1 - 0.12, b, low - 0.34, low - 0.12, trim),
  ];
}
export const balusters = (K: Kit, a0: number, a1: number, b: number, y0: number, y1: number, colour: string, rail: string): RoofPart[] => {
  const n = Math.max(3, Math.round((a1 - a0) / 0.15)), S = K.front(a0, a1, b);
  return [K.slab(a0, b - 0.05, a1, b + 0.05, y1 - 0.08, y1, rail), K.slab(a0, b - 0.05, a1, b + 0.05, y0, y0 + 0.07, rail), K.hull('#8a8b88', [a0, b - 0.012, y0 + 0.05], [a1, b - 0.012, y0 + 0.05], [a1, b - 0.012, y1 - 0.05], [a0, b - 0.012, y1 - 0.05], [a0, b - 0.05, y0 + 0.05], [a1, b - 0.05, y0 + 0.05], [a1, b - 0.05, y1 - 0.05], [a0, b - 0.05, y1 - 0.05]), ...nearOnly(range(n).map((i) => { const a = a0 + ((i + 0.5) * (a1 - a0)) / n; return K.on(S, a - 0.035, a + 0.035, y0 + 0.05, y1 - 0.05, 0.03, colour); }))];
};
export function outhouse(K: Kit, a0: number, b0: number, a1: number, b1: number, top: number, ridge: number, roof: Tiled, wall: string, trim: string, o: { along?: 'a' | 'b'; pent?: 'a' | 'b' } = {}): RoofPart[] {
  const over = 0.2;
  if (o.pent) { const q: P3[] = o.pent === 'b' ? [[a0 - over, b0 - over, top + 0.04], [a1 + over, b0 - over, top + 0.04], [a1 + over, b1 + over, ridge], [a0 - over, b1 + over, ridge]] : [[a0 - over, b0 - over, top + 0.04], [a0 - over, b1 + over, top + 0.04], [a1 + over, b1 + over, ridge], [a1 + over, b0 - over, ridge]]; return [...K.slope(q, roof.tiles, roof.line, 0.1), o.pent === 'b' ? K.hull(wall, [a0, b0, top - 0.05], [a1, b0, top - 0.05], [a0, b1, top - 0.05], [a1, b1, top - 0.05], [a0, b1, ridge - 0.12], [a1, b1, ridge - 0.12]) : K.hull(wall, [a0, b0, top - 0.05], [a1, b0, top - 0.05], [a0, b1, top - 0.05], [a1, b1, top - 0.05], [a1, b0, ridge - 0.12], [a1, b1, ridge - 0.12])]; }
  const along = o.along ?? 'b', c = along === 'b' ? (a0 + a1) / 2 : (b0 + b1) / 2, [u0, u1, d0, d1] = along === 'b' ? [a0, a1, b0, b1] : [b0, b1, a0, a1], P = (u: number, d: number, y: number): P3 => (along === 'b' ? [u, d, y] : [d, u, y]);
  return [
    ...K.pitched(along, c, u0 - over, u1 + over, d0 - over, d1 + over, ridge, top + 0.02, roof.tiles, roof.line, { thick: 0.1 }), ...[d0, d1].map((d) => { const k = d === d0 ? 1 : -1; return K.hull(wall, ...[d, d + k * 0.15].flatMap((v): P3[] => [P(u0, v, top - 0.05), P(u1, v, top - 0.05), P(c, v, ridge - 0.12)])); }),
    ...[d0 - over - 0.02, d1 + over + 0.02].flatMap((d) => [u0 - over, u1 + over].map((u) => K.hull(trim, ...[d - 0.03, d + 0.03].flatMap((v): P3[] => [P(u, v, top + 0.03), P(c, v, ridge + 0.01), P(u, v, top - 0.12), P(c, v, ridge - 0.14)])))),
  ];
}
export const timbers = (S: Side, list: readonly (readonly [number, number, number, number, number])[], out: number, colour: string): RoofPart[] => nearOnly(list.map(([p, y0, q, y1, w]) => {
  const s = S.s(p), t = S.s(q), l = Math.hypot(t - s, y1 - y0), u = (-(y1 - y0) / l) * (w / 2), v = ((t - s) / l) * (w / 2), c: Pt[] = [[s + u, y0 + v], [t + u, y1 + v], [t - u, y1 - v], [s - u, y0 - v]]; return S.F.solid(c, 0, out, colour);
}));
export function sharedGable(K: Kit, k: 1 | -1, G: { a: number; half: number; y: number; foot: number; clip: number; b: number }, roof: Tiled, face: string, trim: string): { parts: RoofPart[]; S: Side } {
  const m = (G.y - G.foot) / G.half, X = (d: number): number => G.a + k * d, c = (G.y - G.clip) / m, e = G.b + 0.26, tip = 0.85, back = -3, h = G.half - 0.14, w = (G.y - 0.16 - G.clip) / m;
  const shape = (b: number, t = 0): P3[] => [[X(0), b, G.foot], [X(h), b, G.foot], [X(w), b, G.clip - t], [X(0), b, G.clip - t]];
  return {
    S: K.front(G.a - G.half, G.a + G.half, G.b),
    parts: [
      ...K.slope([[X(G.half), e, G.foot], [X(c), e, G.clip], [X(0), tip, G.y], [X(0), back, G.y]], roof.tiles, roof.line, 0.14), ...K.slope([[X(G.half), e, G.foot], [X(0), back, G.y], [X(0.4), back - 1.2, G.y - 1.0], [X(G.half), 1.1, G.foot]], roof.tiles, roof.line, 0.14), ...K.slope([[X(c), e, G.clip], [X(0), e, G.clip], [X(0), tip, G.y]], roof.tiles, roof.line, 0.14),
      K.hull(face, ...shape(G.b), ...shape(0.6)), K.hull(roof.tiles, [X(0), back, G.y - 0.1], [X(0), tip, G.y - 0.2], [X(0), G.b - 0.05, G.clip - 0.1], [X(w), G.b - 0.05, G.clip - 0.1], [X(h), 0, G.foot], [X(0), 0, G.foot], [X(0), back, 9.2], [X(0.5), back, 9.6]),
      K.hull(trim, ...[e + 0.01, e + 0.06].flatMap((b): P3[] => [[X(G.half + 0.03), b, G.foot], [X(c), b, G.clip + 0.03], [X(G.half + 0.03), b, G.foot - 0.2], [X(c), b, G.clip - 0.2]])), K.slab(Math.min(X(0), X(c)), e, Math.max(X(0), X(c)), e + 0.06, G.clip - 0.2, G.clip + 0.02, trim), K.slab(Math.min(X(0), X(G.half)), G.b - 0.3, Math.max(X(0), X(G.half)), e, G.foot - 0.22, G.foot - 0.02, trim),
    ],
  };
}
export function bayEaves(K: Kit, bay: readonly AB[], y: number, back: number, high: number, trim: string, tiles: string, out = 0.28): RoofPart[] {
  const [p, q, r, s] = bay as readonly [AB, AB, AB, AB], edge: AB[] = [[p[0] - out * 0.9, p[1]], [q[0] - out * 0.5, q[1] + out], [r[0] + out * 0.5, r[1] + out], [s[0] + out * 0.9, s[1]]], low = edge.map(([a, b]): P3 => [a, b, y - 0.2]), up = edge.map(([a, b]): P3 => [a, b, y]);
  return [K.hull(trim, ...low, ...up), K.hull(LINING, ...low.map(([a, b]): P3 => [a, b - 0.03, y - 0.23]), ...low.map(([a, b]): P3 => [a, b - 0.03, y - 0.19])), K.hull(tiles, ...up.map(([a, b]): P3 => [a, b - 0.02, y - 0.01]), [q[0], back, high], [r[0], back, high])];
}
