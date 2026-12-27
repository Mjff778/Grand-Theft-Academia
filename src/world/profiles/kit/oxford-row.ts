import type { RoofPart } from '../../appearance/profile.ts';
import type { WallSurface } from '../../wall-surface.ts';
import { gable, mainRoof, type Gable } from './baldwin-north-gables.ts';
import { bar, disc, houseKit, nearOnly, painted, range, stroke, type P3, type Side } from './baldwin-north-pieces.ts';
import { NO_OXFORD, OXFORD as O, OXFORD_ROOF as S } from './west-edge-plan.ts';

export interface TerracePaint {
  brick: string; mortar: string; kind?: WallSurface; frame: string; sill?: string | false; tiles: string; line: string;
  board: string; gutter: string; soffit: string; verge?: string;
}
const COAT = 0.06;
export type Lot = keyof typeof O.party;
export const X = (east: number): number => -east;
export function terraceHouse(n: Lot, C: TerracePaint) {
  const [a0, a1] = O.party[n], K = houseKit(NO_OXFORD, { brick: C.brick, mortar: C.mortar, frame: C.frame, sill: C.sill ?? false, surface: C.kind ?? 'brick' }), F = K.lift(K.front(O.party.n7[0], O.party.n17[1], 0), COAT), [e, y] = S.front, [f, z] = S.back;
  const G: Gable | undefined = n === 'n17' ? undefined : O.gable[n];
  const top = (over = 0): RoofPart[] => {
    const p = a0 - over, runs: (readonly [number, number])[] = G ? [[p, G.a - G.half], [G.a + G.half, a1]] : [[p, a1]];
    return [
      ...mainRoof(K, p, a1, S, C.tiles, C.line, G ? [G.a - G.half, G.a + G.half, 0] : undefined), { type: 'wallCourse', path: [F.F.at(F.s(a0), 0), F.F.at(F.s(a1), 0)], y: 0, height: O.wall + 0.06, depth: COAT + 0.12, colour: C.brick, surface: C.kind ?? 'brick', mortar: C.mortar, closed: true },
      ...runs.filter(([u, v]) => v - u > 0.1).flatMap(([u, v]) => [K.slab(u, -0.02, v, e - 0.03, y - 0.27, y - 0.17, C.soffit), K.slab(u, e - 0.05, v, e, y - 0.29, y, C.board), K.gutter(u, v, e, y + 0.01, C.gutter)]),
      K.slab(p, f + 0.03, a1, O.back + 0.02, z - 0.24, z - 0.14, C.soffit), K.gutter(p, a1, f, z + 0.01, C.gutter, -1),
      ...(G ? [...gable(K, G, COAT, O.wall, [a0, a1], S, C.tiles, C.line, 0.34 - COAT, 0.12), ...K.barge(G.a - G.half - 0.03, G.a + G.half + 0.03, G.foot, [G.a, G.y + 0.02], 0.39, C.verge ?? C.board, 0.26, 0.06), ...([-1, 1] as const).map((k) => K.hull(C.soffit, [G.a, 0.33, G.y - 0.16], [G.a, 0.01, G.y - 0.16], [G.a + k * G.half, 0.33, G.foot - 0.16], [G.a + k * G.half, 0.01, G.foot - 0.16], [G.a, 0.33, G.y - 0.2], [G.a, 0.01, G.y - 0.2], [G.a + k * G.half, 0.33, G.foot - 0.2], [G.a + k * G.half, 0.01, G.foot - 0.2]))] : []),
    ];
  };
  const steps = (p: number, q: number, b: number, floor: number, k: number, colour: string, worn: string, tread = 0.3): RoofPart[] => K.flight(p, q, b, floor, k, tread, colour, worn);
  const ironPost = (a: number, b: number, y0: number, y1: number, colour: string, w = 0.16): RoofPart[] => {
    const R = K.front(a - 0.5, a + 0.5, b), m = Math.max(2, Math.round((y1 - y0) / 0.26));
    return [K.slab(a - w / 2 - 0.035, b - 0.035, a - w / 2 + 0.035, b + 0.035, y0, y1, colour), K.slab(a + w / 2 - 0.035, b - 0.035, a + w / 2 + 0.035, b + 0.035, y0, y1, colour), ...nearOnly(range(m).map((i) => { const h = (y1 - y0) / m, u = y0 + h * i, s = R.s(a), k = i % 2 ? 1 : -1; return R.F.solid(stroke([s - (k * w) / 2, u, s + (k * w) / 2, u + h, 0.03, 0.03]), -0.015, 0.015, colour); }))];
  };
  return { K, F, G, a0, a1, C, top, steps, ironPost };
}
export type Terrace = ReturnType<typeof terraceHouse>;

export function rearGable(T: Terrace, a0: number, a1: number, b: number, from: number, foot: number, ridge: number, wall: string, mortar: string, trim: string, kind: WallSurface = 'brick'): RoofPart[] {
  const { K, C } = T, c = (a0 + a1) / 2, o = 0.22, m = (ridge - foot) / ((a1 - a0) / 2 + o);
  return [
    ...K.pitched('b', c, a0 - o, a1 + o, b - 0.28, from, ridge, foot, C.tiles, C.line, { thick: 0.12, pitch: 0.2 }),
    K.hull(wall, ...[b - 0.012, b + 0.16].flatMap((v): P3[] => [[a0, v, foot - 0.3], [a1, v, foot - 0.3], [a0, v, foot + 0.02], [a1, v, foot + 0.02], [c, v, ridge - 0.13]])), K.course([[a1, b], [a0, b]], 0, foot + 0.02, 0.015, wall, kind, mortar),
    ...K.rows([a1, b], [a0, b], foot, ridge - 0.25, Math.max(2, Math.round((ridge - foot) / 0.24)), (h) => { const w = Math.max(0, (ridge - 0.12 - h) / m); return [Math.max(a0, c - w), Math.min(a1, c + w)]; }, { out: 0.014, colour: wall, kind, mortar }),
    ...([[a0 - o, 1], [a1 + o, -1]] as const).map(([a]) => K.hull(trim, ...[b - 0.29, b - 0.34].flatMap((v): P3[] => [[a, v, foot + 0.02], [c, v, ridge + 0.02], [a, v, foot - 0.17], [c, v, ridge - 0.2]]))),
  ];
}
export const framed = (S: Side, p: number, q: number, y0: number, y1: number, w: number, colour: string, out = 0.035): RoofPart[] => {
  const s = Math.min(S.s(p), S.s(q)), t = Math.max(S.s(p), S.s(q));
  return [bar(S.F, s - w, s, y0, y1, out, colour), bar(S.F, t, t + w, y0, y1, out, colour), bar(S.F, s - w, t + w, y1, y1 + w, out, colour), bar(S.F, s - w * 1.4, t + w * 1.4, y0 - 0.12, y0, out + 0.07, colour)];
};
export const scrolls = (S: Side, p: number, q: number, y: number, deep: number, end: number, colour: string, out = 0.03): RoofPart[] => {
  const s0 = Math.min(S.s(p), S.s(q)), s1 = Math.max(S.s(p), S.s(q)), n = Math.max(3, Math.round((s1 - s0) / 0.2)), w = (s1 - s0) / n;
  return [bar(S.F, s0, s1, y - 0.05, y, out, colour, -out), ...nearOnly(painted(S.F, range(n).flatMap((i) => {
    const t = (i + 0.5) / n, d = deep + (end - deep) * Math.max(0, Math.abs(2 * t - 1) * 2.6 - 1.6), r = w * 0.52, m = Math.max(1, Math.round((d - 0.04) / (r * 1.5)));
    return range(m).map((j) => disc(s0 + w * (i + 0.5) + (j % 2 ? 0.25 : 0) * w * (t < 0.5 ? -1 : 1), y - 0.04 - r * (0.75 + 1.5 * j), r * (1 - 0.12 * j), 7));
  }), colour, out + 0.004))];
};
export const bricks = (K: Terrace['K'], a0: number, b0: number, a1: number, b1: number, y: number, colour: string): RoofPart[] => nearOnly(range(Math.floor((b1 - b0) / 0.24)).map((i) => K.slab(a0, b0 + 0.12 + i * 0.24, a1, b0 + 0.14 + i * 0.24, y - 0.02, y + 0.004, colour)));
