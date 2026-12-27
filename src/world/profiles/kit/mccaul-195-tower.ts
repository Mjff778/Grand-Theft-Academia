import type { RoofPart } from '../../appearance/profile.ts';
import { bar, houseKit, range, type P3, type Side } from './baldwin-north-pieces.ts';
import { band, len, ribbon, sheet } from './elm-street-pieces.ts';
import { BC, NO_195 } from './orde-murray-plan.ts';
import { letters, numerals, patch } from './shop-walls.ts';

export const METAL = '#42464b', LIP = '#565b61', CONCRETE = '#a9a69d', GLASS = '#7f93a3';
const DARK = '#1f2326', FRAME = '#2f3438', PALE = '#83888e', SMOKE = '#3d4a50', POSTER = '#d9d8d3', INK = '#2c3033', WARM = '#a7803f', TAN = '#a08659';
const K = houseKit(NO_195, { brick: METAL, mortar: '#383c40', frame: FRAME, sill: false, surface: 'panel' }), { slab, hull } = K, { tower: T, floor: H, first: Y } = BC;

const strips = (S: Side, p: number, q: number, y: number, n: number, floor: number, tall = 2.3, every = 1.28): RoofPart => { const [s0, s1] = [Math.min(S.s(p), S.s(q)), Math.max(S.s(p), S.s(q))], m = Math.round((s1 - s0) / every), w = (s1 - s0) / m; return sheet(S, s0, s1, y, y + n * floor - 0.05, { w: w - 0.09, h: tall - 0.08, every: w, floor, sill: 0.04, start: w / 2 }, FRAME); };
const blank = (S: Side, p: number, q: number, y: number): RoofPart => bar(S.F, Math.min(S.s(p), S.s(q)), Math.max(S.s(p), S.s(q)), y - 0.04, y + 2.5, 0.2, METAL, 0.05);
const lips = (S: Side, y: number, out = 0.3): RoofPart[] => [band(S, -out, len(S) + out, y - 0.52, y - 0.03, out, LIP)];

function podium(): RoofPart[] {
  const W = K.west(BC.a0, BC.b0, BC.b1), N = K.back(BC.a0, BC.a1, BC.b0), S = K.front(BC.a0, BC.a1, BC.b1), E = K.east(BC.a1, BC.b0, BC.b1), sides = [W, N, S, E], unit = 3.42;
  return range(6).flatMap((k) => {
    const y = Y + k * H, even = k % 2 === 0, b0 = even ? BC.b0 + 0.1 : BC.b0 + 1.6, b1 = even ? BC.b1 - 1.7 : BC.b1 - 0.5, s0 = W.s(b0), s1 = W.s(b1), n = Math.round((b1 - b0) / unit);
    return [
      ...(k < 4 ? [{ type: 'stripWindows', colour: FRAME, glass: GLASS, windows: range(n).map((i) => ({ left: W.F.at(s0 + (i * (s1 - s0)) / n, 0.08), right: W.F.at(s0 + ((i + 1) * (s1 - s0)) / n, 0.08), y, height: 2.35, lights: [1.5, 0.66, 1.26] })) } as RoofPart] : [blank(W, even ? BC.b1 - 1.7 : BC.b0, even ? BC.b1 : BC.b0 + 1.6, y)]),
      ...(k < 2 ? range(n).map((i): RoofPart => { const s = s0 + ((i + 0.53) * (s1 - s0)) / n; return bar(W.F, s - 0.31, s + 0.31, y + 0.34, y + 0.44, 0.14, FRAME); }) : []),
      blank(N, even ? 24.4 : BC.a0, even ? BC.a1 : 13.2, y), blank(S, even ? BC.a0 : 21.5, even ? 12.5 : BC.a1, y), ...(k ? sides.flatMap((F) => lips(F, y)) : []),
    ];
  }).concat(strips(N, BC.a0 + 0.2, BC.a1 - 0.3, Y, 6, H), strips(S, BC.a0 + 0.3, BC.a1 - 0.3, Y, 6, H), strips(E, BC.b0 + 0.3, BC.b1 - 0.3, Y, 6, H), strips(W, BC.b0 + 0.2, BC.b1 - 0.2, Y + 4 * H, 2, H, 2.35, 1.14), sides.flatMap((F) => [band(F, -0.3, len(F) + 0.3, BC.open, Y - 0.03, 0.3, METAL), band(F, -0.3, len(F) + 0.3, BC.top - 0.55, BC.top + 0.12, 0.3, LIP), bar(F.F, 0.2, len(F) - 0.2, BC.top + 0.1, BC.top + 0.95, 0.04, '#9aa9b0', 0)]));
}
function ground(): RoofPart[] {
  const F = K.west(BC.set, BC.b0, BC.b1), N = K.back(BC.set, BC.a1, BC.b0), S = K.front(BC.set, BC.a1, BC.b1), P = K.west(BC.pocket.a1, BC.pocket.b0, BC.pocket.b1), top = BC.open, on = (p: number, q: number, y0: number, y1: number, out: number, c: string): RoofPart => bar(F.F, F.s(p), F.s(q), y0, y1, out, c), shop = (p: number, q: number, n: number, y0 = 0.14): RoofPart => ribbon(F, F.s(p), F.s(q), y0, 5.55, n, FRAME, SMOKE, 0.05), poster = (p: number, q: number): RoofPart[] => patch(F.F, [[F.s(p), F.s(q), 0.3, 3.6]], POSTER, 0.17), mid = (p: number, q: number): number => (F.s(p) + F.s(q)) / 2;
  return [
    ...[[BC.b0, 2.7], [10.7, 11.1], [14.2, 17.7], [23.1, 25.6], [34.2, BC.pocket.b0], [BC.pocket.b1, BC.b1]].map(([p, q]) => on(p!, q!, 0, top, 0.14, CONCRETE)), shop(2.75, 10.65, 6), shop(17.75, 23.05, 4), shop(25.65, 33.1, 6), on(33.1, 34.2, 0, top, 0.05, DARK), on(2.7, 34.2, 5.55, top, 0.06, DARK),
    on(11.1, 14.2, 0, top, 0.05, DARK), ...range(13).map((i) => on(11.14, 14.16, 0.35 + i * 0.44, 0.5 + i * 0.44, 0.11, '#33383b')),
    ...[[5.0, 6.05], [28.6, 29.65], [19.3, 20.35], [20.4, 21.45]].flatMap(([p, q]) => [on(p!, q!, 0.02, 2.5, 0.12, FRAME), on(p! + 0.12, q! - 0.12, 0.14, 2.38, 0.135, '#55656c'), on(q! - 0.22, q! - 0.18, 0.8, 1.6, 0.19, '#b6babb')]), ...numerals(F.F, F.s(19.6), 2.85, 0.62, '195', '#c9ced0', 0.17), ...patch(F.F, [[F.s(18.0), F.s(22.8), 5.2, 5.32]], '#d8b878', 0.16),
    ...poster(8.0, 10.4), ...letters(F.F, mid(8.0, 10.4), 2.1, 0.32, 'RETAIL', INK, 0.18, 1.9), ...letters(F.F, mid(8.0, 10.4), 1.62, 0.32, 'FOR LEASE', INK, 0.18, 1.9), ...poster(30.2, 32.9), ...letters(F.F, mid(30.2, 32.9), 2.5, 0.34, 'RETAIL', INK, 0.18, 2.1), ...letters(F.F, mid(30.2, 32.9), 2.0, 0.34, 'FOR LEASE', INK, 0.18, 2.1), ...poster(25.8, 28.2), ...letters(F.F, mid(25.8, 28.2), 2.3, 0.26, 'MOVE IN NOW', INK, 0.18, 1.9),
    on(24.0, 24.6, 1.05, 1.9, 0.18, '#6b6d6b'),
    bar(P.F, 0, len(P), 0, 3.4, 0.05, WARM), bar(P.F, 0, len(P), 3.4, top, 0.3, DARK), ...range(3).map((i) => bar(P.F, 0.7 + i * 1.2, 0.86 + i * 1.2, 1.9, 2.15, 0.12, '#f0d9a0')), slab(BC.set, BC.pocket.b0 - 0.06, BC.pocket.a1, BC.pocket.b0 + 0.04, 0, 3.4, '#96753f'), slab(BC.set, BC.pocket.b1 - 0.04, BC.pocket.a1, BC.pocket.b1 + 0.02, 0, 3.4, '#96753f'),
    band(N, 0, len(N), 0, 5.75, 0.08, CONCRETE, { surface: 'panel', mortar: '#8f8c84' }), band(N, 0, len(N), 5.75, top, 0.04, DARK), band(S, 0, len(S), 0, top, 0.08, CONCRETE, { surface: 'panel', mortar: '#8f8c84' }), slab(BC.a1 - 0.1, 37.55, 35.25, BC.b1 + 0.05, 4.7, 5.12, PALE),
  ];
}
function tower(): RoofPart[] {
  const W = K.west(T.a0, T.b0, T.b1), N = K.back(T.a0, T.a1, T.b0), S = K.front(T.a0, T.a1, T.b1), E = K.east(T.a1, T.b0, T.b1), first = T.first + 2.4, end = T.b1;
  const folds = [[[T.b0, 20.5], [23.6, 30.6], [35.6, end]], [[T.b0, 11], [16, 24.3], [27.5, 34.4], [39.4, end]]] as const;
  return [
    ...range(12).flatMap((j) => {
      const y = first + j * T.floor, even = j % 2 === 0, face = j < 8 ? T.out : j < 10 ? 2.9 : 4.6;
      return [
        blank(N, even ? T.a0 : 16.5, even ? 8.9 : T.a1, y), blank(S, even ? 18.5 : T.a0, even ? T.a1 : 10.6, y), ...[N, E, S].flatMap((F) => lips(F, y, 0.26)),
        ...(even ? [bar(S.F, S.s(18.7), S.s(20.4), y, y + 2.35, 0.24, TAN)] : []),
        ...folds[j % 2]!.flatMap(([p, q]) => { const l = p === T.b0 ? 0 : 1.7, r = q === end ? 0 : 1.7, ring = (y0: number, y1: number, d = 0): P3[] => [y0, y1].flatMap((v): P3[] => [[face + d, p, v], [face + d, q, v], [T.a0 + 0.1, q + r, v], [T.a0 + 0.1, p - l, v]]); return [hull(LIP, ...ring(y - 0.45, y + 0.28)), hull('#24282b', ...ring(y - 0.55, y - 0.44, 0.06))]; }),
        ...(even ? [slab(face, T.b0 - 0.02, T.a0, T.b0 + 0.28, y - 0.45, y + T.floor - 0.4, METAL), slab(face, end - 0.28, T.a0, end + 0.02, y - 0.45, y + T.floor - 0.4, METAL)] : [slab(face + 0.1, T.b0, T.a0, T.b0 + 0.06, y + 0.28, y + 1.0, '#9fb0b6'), slab(face + 0.1, end - 0.06, T.a0, end, y + 0.28, y + 1.0, '#9fb0b6')]),
      ];
    }),
    strips(W, T.b0 + 0.3, end - 0.3, first - 0.1, 12, T.floor, 2.5, 1.5), strips(E, T.b0 + 0.4, end - 0.4, first, 12, T.floor), strips(N, T.a0 + 0.1, T.a1 - 0.3, first, 12, T.floor), strips(S, T.a0 + 0.1, T.a1 - 0.3, first, 12, T.floor),
    ...[W, N, S, E].flatMap((F) => [band(F, 0, len(F), T.top - 0.7, T.top + 0.2, 0.3, LIP)]), ...[K.back(10.4, 23.6, 14), K.west(10.4, 14, 41), K.east(23.6, 14, 41), K.front(10.4, 23.6, 41)].map((F) => band(F, 0, len(F), BC.plant - 0.5, BC.plant + 0.1, 0.15, METAL)), slab(12, 18, 15, 25, BC.plant, BC.plant + 0.5, '#5e6f4b'), slab(17, 28, 21.5, 36, BC.plant, BC.plant + 0.9, PALE),
  ];
}
export const parts195 = (): RoofPart[] => [...podium(), ...ground(), ...tower()];
