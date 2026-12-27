import type { RoofPart } from '../../appearance/profile.ts';
import { endWall, gable, mainRoof } from './baldwin-north-gables.ts';
import { DARK, houseKit, nearOnly, range, type Look, type P3, type Pt, type Side } from './baldwin-north-pieces.ts';
import type { AB, House } from './baldwin-north-plan.ts';
import { lit, peak, verge } from './spadina-crescent-pieces.ts';
import { bayPath, FACE, WALL, type BayHouse } from './spadina-willcocks-plan.ts';

export interface BayLook extends Look { tiles: string; line: string;  trim: string; lintel: string; base: string; panel: string; soffit?: string; slats?: string }
export interface Openings {
  low: readonly [y0: number, y1: number, transom?: number]; high: readonly [y0: number, y1: number, transom?: number];
  over: readonly [a0: number, a1: number, y0: number, y1: number, transom?: number]; attic: readonly [a0: number, a1: number, y0: number, y1: number];
  rail: number; collar: number; collarFill: string; stained?: boolean;
}
export function bayKit(house: House, h: BayHouse, look: BayLook, o: Openings) {
  const K = houseKit(house, look), { hull, slab, on } = K, G = h.gable, S = h.roof, m = (G.y - G.foot) / G.half, [j0, f0, f1, j1] = h.bay, path = bayPath(h), F = K.front(f0, f1, FACE), W = K.front(h.a0, h.a1, WALL);
  const canted = ([[path[0]!, path[1]!], [path[2]!, path[3]!]] as const).map(([l, r]): Side => ({ F: K.side(l, r).F, s: (x) => x })), whole: AB[] = [[h.a0, WALL], ...path, [h.a1, WALL]], mid = canted[0]!.F.length / 2;
  const pane = (T: Side, p: number, q: number, [y0, y1, t]: readonly [number, number, number?]): RoofPart[] => {
    if (t) return [...lit(K, T, p, q, y0, y1, t, look.frame, { sill: look.sill, stained: o.stained, rail: y0 + (t - y0) * 0.5 }), on(T, p - 0.12, q + 0.12, y1 + 0.03, y1 + 0.33, 0.05, look.lintel)];
    K.sash(T, p, q, y0, y1); return [on(T, p - 0.12, q + 0.12, y1 + 0.03, y1 + 0.33, 0.05, look.lintel)];
  };
  const sunk = (T: Side, p: number, q: number, y: number, t = 0.26): RoofPart[] => nearOnly([on(T, p, q, y, y + t, 0.012, look.shade ?? DARK), on(T, p + 0.05, q - 0.05, y + 0.05, y + t - 0.04, 0.025, look.panel)]);

  function walls(): RoofPart[] {
    const c = (f0 + f1) / 2, [p, q, ...over] = o.over, [u, v, y0, y1] = o.attic;
    K.sash(F, u, v, y0, y1);
    return [
      ...pane(F, c - 0.42, c + 0.42, o.low), ...pane(F, c - 0.42, c + 0.42, o.high), ...canted.flatMap((T) => [...pane(T, mid - 0.27, mid + 0.27, o.low), ...pane(T, mid - 0.27, mid + 0.27, o.high), ...sunk(T, mid - 0.3, mid + 0.3, o.high[0] - 0.5)]), ...pane(W, p, q, over as [number, number, number?]),
      ...sunk(F, c - 0.46, c + 0.46, o.high[0] - 0.5), ...sunk(F, c - 0.46, c + 0.46, o.low[0] - 0.5), ...sunk(F, c - 0.3, c + 0.3, y0 - 0.44, 0.22), K.course(whole, 0, 0.55, 0.05, look.base), ...nearOnly([K.course(whole, o.low[1] + 0.42, o.low[1] + 0.49, 0.035, look.panel)]),
    ];
  }
  function front(): RoofPart[] {
    const { trim } = look, y = o.rail, T = K.front(f0, f1, FACE + 0.14), X = (a: number): number => T.s(a), top = (d: number): number => G.y - 0.42 - m * d, dark = look.soffit ?? '#4a4540', slats = look.slats ?? trim;
    return [
      ...gable(K, G, FACE, h.eave - 0.1, [f0, f1], S, look.tiles, look.line, 0.6), ...verge(K, G.a, G.half + 0.04, G.foot, G.y, FACE + 0.64, FACE, trim, 0.3, dark), hull(K.brick, ...path.flatMap(([a, b]): P3[] => [[a, b, h.eave - 0.12], [a, b, y]])), K.course(path, h.eave - 0.12, y, 0.015, look.brick, look.surface ?? 'brick', look.mortar),
      ...([[f0, -1], [f1, 1]] as const).flatMap(([a, k]): RoofPart[] => {
        const d0 = Math.abs(a - G.a), d1 = (G.y - 0.42 - y - 0.2) / m, at = (d: number): number => X(G.a + k * d), n = Math.max(2, Math.round((d1 - d0) / 0.13)), arc = (r: number): Pt[] => range(6).map((i) => { const t = (i * Math.PI) / 10; return [at(d0 + 0.62 - r * Math.sin(t)), y - 0.62 + r * Math.cos(t)]; }), outer = arc(0.62), inner = arc(0.52);
        return d1 < d0 + 0.12 ? [] : [
          hull(dark, ...[FACE - 0.02, FACE - 0.5].flatMap((b): P3[] => [[a, b, y], [a, b, top(d0) + 0.1], [G.a + k * (d1 + 0.12), b, y]])), T.F.solid([[at(d0), y], [at(d1 + 0.09), y], [at(d1), y + 0.2], [at(d0), y + 0.2]], -0.05, 0.05, trim), T.F.solid([[at(d0) - 0.05, y - 0.7], [at(d0) + 0.05, y - 0.7], [at(d0) + 0.05, top(d0)], [at(d0) - 0.05, top(d0)]], -0.1, 0.06, trim),
          ...nearOnly([...range(n - 1).map((i) => { const d = d0 + ((i + 1) * (d1 - d0)) / n, s = at(d); return T.F.solid([[s - 0.028, y + 0.18], [s + 0.028, y + 0.18], [s + 0.028, top(d) + 0.06], [s - 0.028, top(d) + 0.06]], -0.02, 0.035, slats); }), ...range(4).map((i) => { const s = at(d0 + ((i + 0.6) * (d1 - d0)) / 4.2); return T.F.solid([[s - 0.045, y + 0.06], [s + 0.045, y + 0.06], [s + 0.045, y + 0.15], [s - 0.045, y + 0.15]], 0, 0.056, dark); })]),
          ...range(5).map((i) => T.F.solid([outer[i]!, outer[i + 1]!, inner[i + 1]!, inner[i]!], -0.045, 0.045, trim)),
        ];
      }),
      F.F.solid([[F.s(G.a) - (G.y - 0.45 - o.collar) / m, o.collar], [F.s(G.a) + (G.y - 0.45 - o.collar) / m, o.collar], [F.s(G.a), G.y - 0.45]], 0, 0.12, o.collarFill), on(F, G.a - (G.y - 0.3 - o.collar) / m, G.a + (G.y - 0.3 - o.collar) / m, o.collar - 0.09, o.collar + 0.03, 0.2, trim),
    ];
  }
  function roof(): RoofPart[] {
    const over = 0.16, g0 = G.a - G.half, g1 = G.a + G.half, [b, y] = S.front;
    return [
      ...mainRoof(K, h.a0 - over, h.a1 + over, S, look.tiles, look.line, [g0, g1, WALL + 0.05]), ...endWall(K, h.a0, -1, S.back[0] + 0.3, WALL, h.eave - 0.15, S), ...endWall(K, h.a1, 1, S.back[0] + 0.3, WALL, h.eave - 0.15, S),
      ...([[h.a0 - over, g0], [g1, h.a1 + over]] as const).flatMap(([p, q]) => (q - p < 0.1 ? [] : [slab(p, WALL - 0.05, q, b - 0.04, y - 0.32, y - 0.17, look.trim), K.gutter(p, q, b, y + 0.01, look.trim)])),
      ...([[h.a0, -1], [h.a1, 1]] as const).flatMap(([a, k]): RoofPart[] => [S.front, S.back].map(([e, z]) => hull(look.trim, ...[a + k * (over + 0.03), a + k * (over - 0.03)].flatMap((v): P3[] => [[v, e, z + 0.02], [v, S.ridge[0], S.ridge[1] + 0.03], [v, e, z - 0.2], [v, S.ridge[0], S.ridge[1] - 0.22]])))),
    ];
  }
  function wing(a0: number, a1: number, b0: number, b1: number, eave: number, ridge: number, more: { pots?: number } = {}): RoofPart[] {
    const c = (a0 + a1) / 2, half = (a1 - a0) / 2 + 0.18, V = { at: c, half, foot: eave, y: ridge };
    return [
      ...K.pitched('b', c, c - half, c + half, b0 - 0.22, b1, ridge, eave, look.tiles, look.line, { thick: 0.16, pitch: 0.2 }), ...peak(K, [a1, b0], [a0, b0], V, eave - 0.1, look.brick, look.surface ?? 'brick', look.mortar),
      ...([-1, 1] as const).map((j) => hull(look.trim, ...[b0 - 0.26, b0 - 0.2].flatMap((b): P3[] => [[c + j * half, b, eave + 0.02], [c, b, ridge + 0.02], [c + j * half, b, eave - 0.18], [c, b, ridge - 0.2]]))), ...(more.pots ? K.stack(a0 + 0.35, b0 + 0.6, 0.45, 0.6, eave - 0.1, ridge + 0.9, look.brick, look.mortar, look.base, more.pots) : []),
    ];
  }
  const rear = (): RoofPart[] => { const w = h.wing!, meet = S.back[0] + ((w.ridge - S.back[1]) / (S.ridge[1] - S.back[1])) * (S.ridge[0] - S.back[0]) + 0.15; return wing(h.a0, h.a1, w.b, meet, w.eave, w.ridge); };
  const chimney = (a: number, y = 13.4, pots = 2, b = S.ridge[0]): RoofPart[] => K.stack(a, b, 0.5, 0.85, 11.0, y, look.brick, look.mortar, look.panel, pots);
  const behind = (a0: number, a1: number, b: number, at: readonly number[], rows: readonly (readonly [number, number])[]): void => { const B = K.back(a0, a1, b); for (const a of at) for (const [y0, y1] of rows) K.sash(B, a - 0.42, a + 0.42, y0, y1); };
  return { ...K, K, F, W, G, S, whole, canted, walls, front, roof, wing, rear, chimney, behind, sunk, pane };
}
export type BayKit = ReturnType<typeof bayKit>;
export function stoop(K: BayKit['K'], a0: number, a1: number, floor: number, deep: number, n: number, colour: string, worn: string, tread = 0.28): RoofPart[] {
  return [K.slab(a0, WALL - 0.02, a1, WALL + deep, 0, floor, colour), ...K.flight(a0, a1, WALL + deep, floor, n, tread, colour, worn)];
}
export function stoopRails(K: BayKit['K'], sides: readonly number[], floor: number, deep: number, n: number, colour: string, tread = 0.28, h = 0.9): RoofPart[] {
  const b0 = WALL + deep, b1 = b0 + tread * (n - 1) - 0.05, foot = floor / n;
  return sides.flatMap((a) => [...K.fence([[a, WALL + 0.05, floor], [a, b0, floor], [a, b1, foot]], h, colour, { pitch: 0.13 })]);
}
export function pickets(K: BayKit['K'], path: readonly AB[], h: number, colour: string, o: { kerb?: string; pitch?: number; width?: number } = {}): RoofPart[] {
  return [
    ...K.fence(path.map(([a, b]): P3 => [a, b, o.kerb ? 0.16 : 0.02]), h, colour, { pitch: o.pitch ?? 0.13, width: o.width ?? 0.02 }),
    ...(o.kerb ? path.slice(1).map((q, i) => { const p = path[i]!, w = 0.1; return K.slab(Math.min(p[0], q[0]) - w, Math.min(p[1], q[1]) - w, Math.max(p[0], q[0]) + w, Math.max(p[1], q[1]) + w, 0, 0.17, o.kerb!); }) : []),
  ];
}
export const deck = (K: BayKit['K'], a0: number, b0: number, a1: number, b1: number, y: number, top: string, rim: string, up = 0.16): RoofPart[] => [
  K.slab(a0 + 0.1, b0 + 0.1, a1 - 0.1, b1 - 0.1, y - 0.02, y + 0.04, top), ...([[a0 - 0.04, b0 - 0.04, a1 + 0.04, b0 + 0.14], [a0 - 0.04, b1 - 0.14, a1 + 0.04, b1 + 0.04], [a0 - 0.04, b0, a0 + 0.14, b1], [a1 - 0.14, b0, a1 + 0.04, b1]] as const).map(([p, q, r, t]) => K.slab(p, q, r, t, y - 0.12, y + up, rim)),
];
