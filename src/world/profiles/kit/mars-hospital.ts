import type { RoofPart } from '../../appearance/profile.ts';
import { bar, houseKit, nearOnly, painted, range, type P3, type Pt, type Side } from './baldwin-north-pieces.ts';
import { band, len, ribbon } from './elm-street-pieces.ts';
import { letters, panes, type Light } from './shop-walls.ts';
import { archOutline } from './stonework.ts';
import { MD, NO_MD } from './university-east-plan.ts';

export const BRICK = '#96806a', MORTAR = '#80705d', LIME = '#a5967f', ROOF = '#a79f93';
const FRAME = '#474039', GLASS = '#626b74', DARK = '#33312e', COPPER = '#7d877d', STEEL = '#59636a', PALE = '#8fa0a6', SOFFIT = '#8f95ab';
export const K = houseKit(NO_MD, { brick: BRICK, mortar: MORTAR, frame: FRAME, sill: false });
const { hull, slab } = K, W = MD.wing, at = (k: number, d: number): number => MD.mid + k * d;
interface North { S: Side; s: (d: number) => number }
const north = (k: 1 | -1, d0: number, d1: number, b: number): North => { const a0 = Math.min(at(k, d0), at(k, d1)), a1 = Math.max(at(k, d0), at(k, d1)); return { S: K.back(a0, a1, b), s: (d) => a1 - at(k, d) }; };
const flat = (S: Side, boxes: readonly (readonly [number, number, number, number])[], out: number, colour: string): RoofPart[] => painted(S.F, boxes.map(([p, q, y0, y1]): Pt[] => [[p, y0], [q, y0], [q, y1], [p, y1]]), colour, out);
const sashes = (S: Side, ss: readonly number[], rows: readonly (readonly [number, number])[], w = 1.15): RoofPart[] => [
  panes(S.F, rows.flatMap(([y0, y1]) => ss.map((s): Light => [s, w, y0, y1])), FRAME, GLASS, [1, 1], 0.1), ...flat(S, rows.flatMap(([y0, y1]) => ss.flatMap((s) => [[s - w / 2 - 0.16, s + w / 2 + 0.16, y0 - 0.24, y0 - 0.02], [s - w / 2 - 0.2, s + w / 2 + 0.2, y1 + 0.02, y1 + 0.4]] as const)), 0.07, LIME), ...flat(S, rows.flatMap(([y0, y1]) => ss.map((s) => [s - w / 2, s + w / 2, (y0 + y1) / 2 - 0.04, (y0 + y1) / 2 + 0.04] as const)), 0.21, FRAME),
];
const arches = (S: Side, ss: readonly number[], y0: number, h: number, w: number, rim = 0.2): RoofPart[] => ss.flatMap((s) => [S.F.solid(archOutline(s, y0 - 0.1, w + 2 * rim, y0 + h - w / 2, w / 2 + rim, 4), 0, 0.1, LIME), S.F.solid(archOutline(s, y0, w, y0 + h - w / 2, w / 2, 4), 0.05, 0.14, GLASS), ...flat(S, [[s - 0.04, s + 0.04, y0, y0 + h - 0.05], [s - w / 2, s + w / 2, y0 + h - w / 2 - 0.05, y0 + h - w / 2 + 0.05]], 0.16, FRAME)]);
const courses = (S: Side, o: { top?: number; to?: number; wrap?: number } = {}): RoofPart[] => {
  const e = o.wrap ?? 0, L = len(S), at2 = (y0: number, y1: number, out: number, colour = LIME): RoofPart => band(S, -e * out, L + e * out, y0, y1, out, colour);
  return [at2(0, 1.5, 0.16, '#8d7f6b'), at2(8.6, 9.25, 0.2), at2(18.2, 18.75, 0.14), at2(18.75, MD.cornice - 0.35, 0.3), at2(MD.cornice - 0.35, MD.cornice + 0.1, 0.7), ...(o.top ? [at2(o.top - 0.45, o.top + 0.12, 0.4)] : [at2(MD.parapet - 0.12, MD.parapet + 0.12, 0.16)])];
};
const UP = [[10.3, 13.0], [14.6, 17.4]] as const, ROWS = [[3.2, 6.2], ...UP] as const;

function wing(k: 1 | -1): RoofPart[] {
  const [c0, c1] = W.bay, ends = [[W.a, W.a + W.tower], [W.end - W.tower, W.end]] as const, walls = [[W.a + W.tower, c0], [c1, W.end - W.tower]] as const, B = north(k, c0, c1, -1), p = 2.35, g0 = B.s(k > 0 ? c1 : c0) + p, g1 = len(B.S) - p;
  const cheeks = [K.west(Math.min(at(k, c0), at(k, c1)), -1, 2.2), K.east(Math.max(at(k, c0), at(k, c1)), -1, 2.2)], inner = k > 0 ? K.west(at(k, W.a), 1, 8) : K.east(at(k, W.a), 1, 8);
  return [
    ...ends.flatMap(([d0, d1]) => { const { S } = north(k, d0, d1, 1), L = len(S); return [...courses(S, { top: 24.4, wrap: 1 }), ...sashes(S, [L / 2], ROWS), ...sashes(S, [L / 2], [[21.3, 22.9]], 0.85), ...flat(S, [0, L - 0.55].flatMap((s) => range(8).map((i) => [s, s + 0.55, 1.8 + i * 0.86, 2.3 + i * 0.86] as const)), 0.06, LIME)]; }),
    ...walls.flatMap(([d0, d1]) => { const { S } = north(k, d0, d1, 2.2), L = len(S), ss = range(4).map((i) => (L * (i + 0.5)) / 4); return [...courses(S), ...sashes(S, ss, ROWS), ...flat(S, ss.map((s) => [s - 0.55, s + 0.55, 0.45, 1.1] as const), 0.2, DARK)]; }),
    ...courses(B.S, { top: 22.8, wrap: 1 }), ...cheeks.flatMap((S) => sashes(S, [1.6], UP, 0.95)), bar(B.S.F, g0, g1, 1.4, 18.6, 0.24, STEEL), panes(B.S.F, [[2, 7.4], [9, 13], [14.2, 18.4]].map(([y0, y1]): Light => [(g0 + g1) / 2, g1 - g0 - 0.2, y0!, y1!]), STEEL, PALE, [1, 2, 1], 0.27), ...nearOnly([9.9, 15.1].map((y) => bar(B.S.F, g0, g1, y, y + 0.08, 0.5, DARK, 0.4))),
    ...sashes(inner, [2.2, 5], [[10.3, 13], [14.6, 17.4]], 0.95), band(inner, 0, len(inner), 18.75, MD.cornice + 0.1, 0.5, LIME),
  ];
}
function terrace(k: 1 | -1): RoofPart[] {
  const F = north(k, MD.pavilion, MD.link, MD.base).S, B = north(k, MD.pavilion, MD.link, 8.4).S, L = len(F), ss = range(3).map((i) => (L * (i + 0.5)) / 3), a0 = Math.min(at(k, MD.pavilion), at(k, MD.link)), a1 = a0 + L;
  return [
    band(F, 0, L, 0, 1.5, 0.16, '#8d7f6b'), band(F, 0, L, 7.9, 8.65, 0.2, LIME), ...sashes(F, ss, [[3.2, 6.2]]), bar(F.F, 0, L, 9.4, 9.62, 0.12, LIME, -0.25), ...range(4).map((i) => bar(F.F, (i * (L - 0.5)) / 3, (i * (L - 0.5)) / 3 + 0.5, 8.6, 9.75, 0.14, LIME, -0.3)), bar(F.F, 0, L, 8.6, 9.4, 0.0, LIME, -0.16), ...flat(F, range(26).map((i) => [0.62 + i * 0.35, 0.82 + i * 0.35, 8.75, 9.35] as const), 0.03, '#6b5f4f'),
    ...arches(B, ss, 9.6, 2.5, 1.5, 0.22), ...sashes(B, ss, [[13.4, 15]], 1.3), band(B, 0, L, 16.1, 17.1, 0.45, LIME), ...flat(B, range(24).map((i) => [0.2 + i * 0.41, 0.4 + i * 0.41, 15.8, 16.1] as const), 0.06, LIME),
    hull(PALE, ...[a0 + 0.1, a1 - 0.1].flatMap((a): P3[] => [[a, 9.6, 17], [a, 17.8, 17], [a, 11.4, 21.2], [a, 17.8, 21.2]])), ...range(6).map((i) => { const a = a0 + 0.2 + (i * (L - 0.4)) / 5; return hull(STEEL, ...[a - 0.05, a + 0.05].flatMap((q): P3[] => [[q, 9.52, 17], [q, 9.7, 17], [q, 11.32, 21.25], [q, 11.5, 21.25]])); }),
  ];
}
function middle(): RoofPart[] {
  const M = MD.mid, P = K.back(M - 4.2, M + 4.2, 0.2), ds = [6.6, 9.9, 13.2, 16.5], c = 4.5, ring = (r: number, y: number, n = 8): P3[] => range(n).map((i): P3 => { const t = ((i + 0.5) * 2 * Math.PI) / n; return [M + r * Math.cos(t), c + r * Math.sin(t), y]; });
  return [
    ...([1, -1] as const).flatMap((k) => {
      const { S, s } = north(k, 4.2, MD.pavilion, MD.base), ss = ds.map(s), E = k > 0 ? K.east(at(k, MD.pavilion), MD.base, 8.4) : K.west(at(k, MD.pavilion), MD.base, 8.4);
      return [
        ...courses(S, { top: MD.attic }), ...arches(S, ss, 3.6, 3.5, 1.35), ...sashes(S, ss, UP), ...arches(S, ss, 20.7, 1.9, 1.15, 0.24), ...sashes(E, [2.2, 4.8], [[14.6, 17.4]], 0.95), band(E, 0, len(E), MD.cornice - 0.35, MD.cornice + 0.1, 0.7, LIME), band(E, 0, len(E), MD.attic - 0.45, MD.attic + 0.12, 0.4, LIME),
        hull(BRICK, ...[-1.1, 0.5].flatMap((b): P3[] => [[at(k, 4.2), b, 0], [at(k, 19), b, 0], [at(k, 4.2), b, 1.4], [at(k, 19), b, 0.06]])), ...nearOnly([0.95, 0.5].map((h) => hull('#8f9698', ...[-1.08, -1.03].flatMap((b): P3[] => [[at(k, 4.2), b, 1.4 + h], [at(k, 19), b, h], [at(k, 4.2), b, 1.45 + h], [at(k, 19), b, h + 0.05]])))), ...nearOnly(range(9).map((i) => { const d = 4.4 + i * 1.8, y = 1.4 - ((d - 4.2) / 14.8) * 1.4; return slab(at(k, d) - 0.03, -1.09, at(k, d) + 0.03, -1.02, y, y + 0.97, '#8f9698'); })),
      ];
    }),
    band(P, 0, 8.4, 9, 9.4, 0.25, LIME), ...[0.1, 2.05, 5.35, 7.3].map((s) => bar(P.F, s, s + 1, 9.4, 18.2, 0.22, s < 1 || s > 7 ? LIME : '#94846d')), bar(P.F, 3.05, 5.35, 9.5, 17.8, 0.1, STEEL), panes(P.F, [[4.2, 2.2, 9.6, 13.1], [4.2, 2.2, 13.9, 17.6]], STEEL, PALE, [1, 1], 0.14), ...nearOnly([bar(P.F, 3, 5.4, 14.7, 14.8, 0.45, DARK, 0.36)]),
    band(P, -0.2, 8.6, 18.2, MD.cornice - 0.3, 0.35, LIME), band(P, -0.6, 9, MD.cornice - 0.3, MD.cornice + 0.15, 0.8, LIME), panes(P.F, [[2.6, 1, 20.9, 22.6], [5.8, 1, 20.9, 22.6]], FRAME, GLASS, [1, 1], 0.1), band(P, -0.3, 8.7, 23.2, 23.8, 0.45, LIME), hull(LIME, ...[-0.3, 0.6].flatMap((b): P3[] => [[M - 4.9, b, 23.8], [M + 4.9, b, 23.8], [M, b, 26.3]])), hull(BRICK, ...[-0.36, 0.3].flatMap((b): P3[] => [[M - 3.6, b, 24.05], [M + 3.6, b, 24.05], [M, b, 25.8]])),
    slab(M - 4.3, -3.3, M + 4.3, 0.2, 0, 1.4, '#9d917f'), ...range(7).map((i) => slab(M - 2.3, -3.25 - 0.3 * (i + 1), M + 2.3, -3.2, 0, 1.4 - 0.175 * (i + 1), '#a89d8b')), ...[-1, 1].map((q) => slab(M + q * 3.1 - 0.8, -4.9, M + q * 3.1 + 0.8, -3.2, 0, 1.4, '#9d917f')),
    ...[-3.75, -2.7, 2.7, 3.75].flatMap((d) => [hull(LIME, ...[1.7, 6.9].flatMap((y) => range(8).map((i): P3 => [M + d + 0.34 * Math.cos(i * 0.785), -2.65 + 0.34 * Math.sin(i * 0.785), y]))), ...[[1.4, 1.75], [6.85, 7.2]].map(([y0, y1]) => slab(M + d - 0.46, -3.11, M + d + 0.46, -2.19, y0!, y1!, LIME))]),
    slab(M - 4.5, -3.4, M + 4.5, 0.2, 7.2, 8.5, LIME), slab(M - 4.8, -3.7, M + 4.8, 0.2, 8.5, 8.95, LIME), slab(M - 4.4, -3.3, M + 4.4, 0.2, 7.1, 7.18, SOFFIT), ...letters(K.back(M - 4.5, M + 4.5, -3.4).F, 4.5, 7.62, 0.42, 'DISCOVERY DISTRICT', '#5d5140', 0.03, 7),
    bar(P.F, 2.3, 6.1, 1.4, 6.6, 0.12, DARK), panes(P.F, [[4.2, 2.6, 1.45, 4.3], [4.2, 2.6, 4.45, 6.4]], STEEL, '#4d5a60', [1, 1], 0.16), ...[0.6, 7.8].map((s) => bar(P.F, s - 0.45, s + 0.45, 1.4, 7.2, 0.25, LIME)), ...sashes(P, [1.65, 6.75], [[3, 5.6]], 0.75),
    slab(M - 4, c - 4, M + 4, c + 4, 24.8, 27.2, LIME), hull(BRICK, ...ring(3.75, 27.2), ...ring(3.65, 32)), ...range(8).map((i) => { const t = (i * Math.PI) / 4, r = 3.75 * Math.cos(Math.PI / 8), u = -Math.sin(t), v = Math.cos(t); return hull('#3d4246', ...[[-0.6, 28.3], [0.6, 28.3], [0.6, 30.6], [0, 31.2], [-0.6, 30.6]].flatMap(([q, y]) => [r - 0.25, r + 0.06].map((d): P3 => [M + d * Math.cos(t) + q! * u, c + d * Math.sin(t) + q! * v, y!]))); }),
    ...range(8).map((i) => { const t = ((i + 0.5) * Math.PI) / 4; return hull(LIME, ...[27.2, 31.9].flatMap((y) => range(4).map((j): P3 => [M + 3.72 * Math.cos(t) + 0.42 * Math.cos(t + j * 1.571), c + 3.72 * Math.sin(t) + 0.42 * Math.sin(t + j * 1.571), y]))); }),
    hull(LIME, ...ring(4.1, 31.9), ...ring(4.35, 32.6)), { type: 'dome', at: K.ab(M, c), radius: 3.7, height: 4.1, y: 32.6, lantern: { radius: 0.7, height: 1.3 }, colour: COPPER } as RoofPart,
  ];
}
function rest(): RoofPart[] {
  const S = K.west(at(-1, W.end), 1, MD.b1);
  return [
    ...courses(S), ...sashes(S, [3, 7, 11, 15], ROWS), band(K.west(at(-1, W.end), 1, 8), 0, 7, 23.95, 24.5, 0.4, LIME), ...([1, -1] as const).map((k) => slab(at(k, 40) - 2, 9, at(k, 40) + 2, 13, MD.parapet, 22.6, '#9b9184')), slab(MD.mid - 16, 9, MD.mid - 11, 14, MD.attic, 25.8, '#9b9184'), slab(MD.mid + 9, 10, MD.mid + 14, 15, MD.attic, 25.4, '#9b9184'),
    ribbon(K.front(36.4, 68.5, 32.9), 0.5, 31.6, 1, 15.6, 14, STEEL, PALE),
  ];
}
export const oldFront = (): RoofPart[] => [...middle(), ...([1, -1] as const).flatMap((k) => [...wing(k), ...terrace(k)]), ...rest()];
