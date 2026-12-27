import type { RoofPart } from '../../appearance/profile.ts';
import type { WallSurface } from '../../wall-surface.ts';
import { crown } from './baldwin-north-gables.ts';
import { GLASS, houseKit, LINING, nearOnly, range, roundWindow, type Look, type P3, type Pt, type Side } from './baldwin-north-pieces.ts';
import type { AB, House } from './baldwin-north-plan.ts';
import { TERRACE as T, type Terraced } from './beverley-east-south-plan.ts';
import { canted } from './cecil-south-row.ts';
import { shoulder, steep } from './darcy-mansards.ts';
import { verge } from './spadina-crescent-pieces.ts';
import { deck } from './spadina-willcocks-bays.ts';

export interface TerraceLook extends Look { tiles: string; line: string; trim: string; cap: string;  eave: number; flat: string; rim: string }
export interface Tier { a0: number; a1: number; y0: number; y1: number }
export function terraceKit(house: House, h: Terraced, look: TerraceLook) {
  const K = houseKit(house, look), { slab, hull } = K, { a0, a1 } = h, F = K.lift(K.front(a0, a1, T.wall), 0.1), bay = h.bay ? canted(K, h.bay, 0.08) : undefined;

  const mansard = (at: readonly number[], o: { tall?: number; string?: number } = {}): RoofPart[] => [
    ...steep(K, { a0, a1, b: T.wall, y0: look.eave, y1: 10.9, set: 0.9, back: T.attic }, { tiles: look.tiles, line: look.line }, look.trim, { out: 0.34, box: 0.2, cap: look.cap }),
    ...nearOnly(at.map((a) => { const y = look.eave - 0.2, d = o.tall ?? 0.55, b = T.wall + 0.05; return hull(look.trim, ...[a - 0.06, a + 0.06].flatMap((v): P3[] => [[v, b, y], [v, b + 0.26, y], [v, b + 0.26, y - 0.1], [v, b + 0.1, y - d * 0.6], [v, b + 0.06, y - d], [v, b, y - d]])); })),
    ...(o.string ? [slab(a0, T.wall, a1, T.wall + 0.13, o.string, o.string + 0.08, look.trim)] : []),
  ];
  function round(a: number, w: number, y0: number, y1: number, top: number, o: { trim?: string; square?: boolean; pane?: number; frame?: string; roof?: string } = {}): RoofPart[] {
    const trim = o.trim ?? look.trim, S = K.front(a - w, a + w, -5.18), N = S.F, k = 9, arc = (g: number, d = 0): Pt[] => range(k + 1).map((i) => { const t = Math.PI - (i * Math.PI) / k; return [w + (w + g) * Math.cos(t), y1 + d + (top - y1 + g) * Math.sin(t)]; }), low = arc(-0.02), high = arc(0.13), p = o.pane ?? w * 0.62;
    const hood = (inner: Pt[], outer: Pt[], t0: number, t1: number, c: string): RoofPart[] => range(k).map((i) => N.solid([inner[i]!, inner[i + 1]!, outer[i + 1]!, outer[i]!], t0, t1, c));
    if (o.square) K.sash(K.lift(S, 0.02), a - p, a + p, y0 + 0.16, y1 + 0.02, { frame: o.frame ?? trim, sill: trim });
    return [
      N.solid([[0, y0], [2 * w, y0], ...[...low].reverse()], -1, 0, trim), ...hood(low, high, -0.95, 0.2, trim), ...hood(high, arc(0.17), -0.95, 0.23, o.roof ?? look.tiles),
      ...[-1, 1].map((j) => N.solid([[w + j * (w - 0.04), y1 - 0.1], [w + j * (w + 0.26), y1 - 0.1], [w + j * (w + 0.26), y1 + 0.05], [w + j * (w - 0.04), y1 + 0.05]], -0.5, 0.2, trim)),
      ...(o.square ? [] : roundWindow(N, w, y0 + 0.16, p * 2, top - 0.14 - y0 - 0.16, o.frame ?? trim, GLASS, { out: 0.05, bar: 0.07, k: 6 })), ...nearOnly([-1, 1].map((j) => N.solid([[w + j * (w - 0.07) - 0.05, y0 + 0.05], [w + j * (w - 0.07) + 0.05, y0 + 0.05], [w + j * (w - 0.07) + 0.05, y1 - 0.1], [w + j * (w - 0.07) - 0.05, y1 - 0.1]], 0, 0.05, look.shade ?? trim))),
    ];
  }
  function tall(S: Side, p: number, q: number, y0: number, y1: number, o: { ring?: string | false; rise?: number; sill?: string; frame?: string; fill?: string; rail?: number; deep?: number } = {}): RoofPart[] {
    K.sash(S, p, q, y0, y1, { sill: o.sill, frame: o.frame, rail: o.rail });
    return crown(S, p, q, y1, o.rise ?? 0.09, o.fill ?? o.frame ?? look.frame, o.ring ?? false, { out: 0.06, deep: o.deep ?? 0.2 });
  }
  function porch(o: { a0?: number; a1?: number; b: number; y: number; high: number; beam: number; at: number; trim: string; roof: string; line: string; floor?: readonly [y: number, colour: string, skirt: string]; lining?: string; edge?: number }): RoofPart[] {
    const p = o.a0 ?? a0, q = o.a1 ?? a1, w = T.wall - 0.02, d = o.edge ?? 0.18;
    return [
      ...K.slope([[p, o.b, o.y], [q, o.b, o.y], [q, w, o.high], [p, w, o.high]], o.roof, o.line, 0.1), slab(p, o.b - 0.05, q, o.b + 0.015, o.y - d, o.y + 0.01, o.trim), K.gutter(p, q, o.b, o.y + 0.02, o.trim),
      slab(p + 0.02, w, q - 0.02, o.b - 0.05, o.y - d - 0.03, o.y - d + 0.03, o.lining ?? LINING), slab(p + 0.03, o.at - 0.1, q - 0.03, o.at + 0.1, o.beam, o.y - d, o.trim), ...[p + 0.03, q - 0.15].map((a) => slab(a, w, a + 0.12, o.at, o.beam, o.y - d, o.trim)),
      ...(o.floor ? [slab(a0 + 0.02, w, a1 - 0.02, o.at + 0.3, 0, o.floor[0], o.floor[2]), slab(a0, w, a1, o.at + 0.34, o.floor[0] - 0.05, o.floor[0] + 0.01, o.floor[1])] : []),
    ];
  }
  function pediment(c: number, c0: number, c1: number, foot: number, y: number, b: number, o: { tiles: string; line: string; face: string; seam: string; trim: string }): RoofPart[] {
    const half = (c1 - c0) / 2, V = K.front(c - half, c + half, b - 0.1), m = (y - foot) / half;
    return [
      ...K.pitched('b', c, c - half, c + half, T.wall + 0.05, b, y, foot, o.tiles, o.line, { thick: 0.08, pitch: 0.18 }), ...verge(K, c, half + 0.02, foot, y + 0.01, b + 0.03, b - 0.12, o.trim, 0.12), slab(c - half, b - 0.14, c + half, b + 0.02, foot - 0.16, foot - 0.02, o.trim),
      V.F.solid([[0.08, foot - 0.04], [2 * half - 0.08, foot - 0.04], [half, y - 0.12]], -0.05, 0, o.face), ...nearOnly(range(Math.round(half * 6)).flatMap((i) => { const x = (i + 0.5) / 6, t = y - 0.16 - m * x; return t - foot < 0.08 ? [] : [-1, 1].map((j) => K.on(V, c + j * x - 0.009, c + j * x + 0.009, foot, t, 0.006, o.seam, -0.01)); })),
    ];
  }
  const pier = (p: number, q: number, b: number, top: number, colour: string, cap: string, kind: WallSurface = 'stucco', mortar?: string): RoofPart[] => { const d = (q - p) / 2; return [K.block4(p, b - d, q, b + d, 0, top - 0.09, colour, kind, mortar ?? colour), slab(p - 0.05, b - d - 0.05, q + 0.05, b + d + 0.05, top - 0.09, top, cap)]; };
  const coat = (y0: number, y1: number, out: number, colour: string, kind?: WallSurface, mortar?: string): RoofPart => K.course([[a0, T.wall], [a1, T.wall]], y0, y1, out, colour, kind, mortar);
  const bayCoat = (y0: number, y1: number, out: number, colour: string, kind?: WallSurface, mortar?: string): RoofPart => K.course(h.bay!, y0, y1, out, colour, kind, mortar);
  const flat = (): RoofPart[] => deck(K, a0, T.back, a1, T.attic, T.top, look.flat, look.rim, 0.1);
  const wing = (p: number, q: number, b: number, from: number, y: number, o: { flat?: string; rim?: string; coat?: readonly [string, WallSurface, string?]; at?: readonly number[]; rows?: readonly (readonly [number, number])[]; wide?: number; frame?: string; bare?: boolean } = {}): RoofPart[] => {
    const B = K.lift(K.back(p, q, b), 0.1), w = (o.wide ?? 0.9) / 2;
    for (const a of o.at ?? []) for (const [y0, y1] of o.rows ?? []) K.sash(B, a - w, a + w, y0, y1, o.frame ? { frame: o.frame, sill: o.frame } : {});
    return [...(o.bare ? [] : deck(K, p, b, q, from, y, o.flat ?? look.flat, o.rim ?? look.rim, 0.1)), ...(o.coat ? [K.course([[q, from], [q, b], [p, b], [p, from]], 0, y - 0.04, 0.07, ...o.coat)] : [])];
  };
  const skylight = (p: number, b: number, q: number, d: number, y: number): RoofPart[] => [slab(p - 0.07, b - 0.07, q + 0.07, d + 0.07, y, y + 0.16, '#8f918f'), slab(p, b, q, d, y + 0.1, y + 0.18, GLASS)];
  const fire = (k: 1 | -1, colour: string, cap: string, top = 11.35, thick = 0.24): RoofPart[] => shoulder(K, k > 0 ? a1 : a0, k, [[T.wall + 0.36, look.eave + 0.2], [-5.65, 9.6], [-6.0, top], [-7.2, top]] as AB[], look.eave - 0.2, thick, colour, cap);
  return { ...K, K, F, bay, mansard, round, tall, porch, pediment, pier, coat, bayCoat, flat, wing, skylight, fire };
}
export type TerraceKit = ReturnType<typeof terraceKit>;
