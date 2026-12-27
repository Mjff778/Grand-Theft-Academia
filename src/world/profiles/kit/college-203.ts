import type { RoofPart } from '../../appearance/profile.ts';
import { bar, disc, houseKit, letters, painted, range, type P3, type Side } from './baldwin-north-pieces.ts';
import type { AB } from './baldwin-north-plan.ts';
import { C203 as C, NO_203 } from './college-beverley-plan.ts';
import { band, len, sheet } from './elm-street-pieces.ts';
import { patch } from './shop-walls.ts';
import { number } from './spadina-bloor-signs.ts';

export const CLAD = '#4a5056', SEAM = '#3a3f44', DECK = '#9a9b99';
const BLACK = '#2b2f33', PANE = '#8d9ca6', SHOP = '#5a6971', FRAME = '#b3b6b7', ORANGE = '#a4472f', WOOD = '#8b4a42', BLINDS = ['#8f9ca6', '#9ba6ac', '#82919c'], K = houseKit(NO_203, { brick: CLAD, mortar: SEAM, frame: BLACK, sill: false }), { slab, hull, course } = K, T = C.tower;
type Group = readonly [from: number, to: number, panes: number];
const glazing = (S: Side, s0: number, s1: number, y0: number, y1: number, out: number, pitch = 1.02, glass = PANE, frame = BLACK, gap = 0.1): RoofPart => {
  const n = Math.max(1, Math.round((s1 - s0) / pitch)), w = (s1 - s0) / n;
  return { ...bar(S.F, s0, s1, y0, y1, out, frame), glass, bands: range(n).map((i) => { const s = s0 + (i + 0.5) * w; return { from: S.F.at3(s, out, y0 + 0.07), to: S.F.at3(s, out, y1 - 0.07), width: w - gap }; }) };
};
function groups(S: Side, list: readonly Group[], y0: number, floors: number, seed: number): RoofPart[] {
  let q = seed * 7919 + 11; const rnd = (): number => { q = (q * 48271) % 2147483647; return q / 2147483647; };
  return list.flatMap(([s0, s1, n]) => {
    const w = (s1 - s0) / n, blinds = range(floors).flatMap((i): RoofPart[] => {
      if (rnd() < 0.34) return [];
      const u = Math.floor(rnd() * 2.2), v = n - Math.floor(rnd() * 2.2), y = y0 + i * C.floor + 0.5;
      return v - u < 2 ? [] : painted(S.F, [[[s0 + u * w + 0.04, y], [s0 + v * w - 0.04, y], [s0 + v * w - 0.04, y + 2.1], [s0 + u * w + 0.04, y + 2.1]]], BLINDS[Math.floor(rnd() * 3)]!, 0.16);
    });
    return [
      sheet(S, s0, s1, y0, y0 + floors * C.floor, { w: w - 0.12, h: 2.1, every: w, floor: C.floor, sill: 0.5, start: w / 2 }, CLAD), ...blinds,
      { type: 'scoreLines', dir: 'ribs', pitch: w, width: 0.1, out: 0.2, colour: BLACK, faces: [[S.F.at3(s0 + w / 2, 0, y0), S.F.at3(s1 - w / 2, 0, y0), S.F.at3(s1 - w / 2, 0, y0 + floors * C.floor), S.F.at3(s0 + w / 2, 0, y0 + floors * C.floor)]] } as RoofPart,
    ];
  });
}
const N = K.front(T.a0, C.a1, C.b1), W = K.east(C.a1, T.b0, C.b1), S = K.back(T.a0, C.a1, T.b0), E = K.west(T.a0, T.b0, C.b1);
const tower = (): RoofPart[] => {
  const y = C.first, n = C.floors, over = Math.ceil((C.terrace - y) / C.floor), e: Group[] = [[0.5, 9.2, 5], [11.2, 18.6, 5], [20.1, 25.1, 4]], F = C.plant;
  return [
    ...groups(N, [[1, 9.8, 6], [12.2, 17.6, 4], [19, 28, 6]], y, n, 1), ...groups(W, [[0.7, 7.9, 5], [9.6, 16.8, 5], [18.4, 24.9, 5]], y, n, 2), ...groups(S, [[0.5, 7, 5], [8.3, 14.5, 5], [16, 21.6, 4], [23.4, 29, 4]], y, n, 3), ...groups(E, e, y + over * C.floor, n - over, 4),
    ...groups(K.front(C.a0, T.a0, C.b1), [[0.7, 7, 5]], y, 2, 5), ...groups(K.west(C.a0, T.b0, C.b1), [[0.6, 7.4, 5], [9, 13.6, 3], [15, 18.4, 3], [19.6, 25, 5]], y, 2, 6), ...groups(K.back(C.a0, T.a0, T.b0), [[1, 7, 5]], y, 2, 7),
    course([[T.a0, T.b0], [T.a0, C.b1], [C.a1, C.b1], [C.a1, T.b0], [T.a0, T.b0]], C.tower.top - 0.6, C.tower.top + 1.2, 0.05, CLAD, 'panel', SEAM, { depth: 0.3 }), slab(T.a0 + 0.3, T.b0 + 0.3, C.a1 - 0.3, -0.3, C.tower.top, C.tower.top + 0.08, DECK),
    course([[F.a0, F.b0], [F.a0, F.b1], [F.a1, F.b1], [F.a1, F.b0], [F.a0, F.b0]], C.tower.top, F.top + 0.3, 0.08, '#5b6167', 'metal'), slab(58, -23, 66, -17, C.tower.top, C.tower.top + 2.2, '#8b8e90'),
  ];
};
const offices = (): RoofPart[] => {
  const n = K.front(C.a0, C.a1, C.b1), w = K.east(C.a1, C.b0, C.b1), s = K.back(C.a0, C.a1, C.b0), e = K.west(C.a0, C.b0, C.b1), lo = [7.55, 9.95] as const, hi = [10.95, 13.35] as const, L = len(n), row = (S: Side, y: readonly [number, number], list: readonly (readonly [number, number])[]): RoofPart[] => list.map(([p, q]) => glazing(S, p, q, y[0], y[1], 0.14));
  return [
    ...row(n, lo, [[0.7, 20.8]]), ...row(n, hi, [[1, 13.6], [14.8, 20.8]]), ...row(w, lo, [[8.1, 30.4]]), ...row(w, hi, [[8.1, 10.4], [11.7, 18.2], [19.6, 25.6], [26.6, 30.4]]), ...row(s, lo, [[0.6, 21], [21.6, L - 0.6]]), ...row(s, hi, [[0.6, 8], [9.2, 18], [19, 28.2], [29.4, L - 0.6]]), ...row(e, lo, [[0.6, 30.4]]), ...row(e, hi, [[0.6, 9], [10.2, 21], [22.4, 30.4]]),
    course([[C.a1, C.b0], [C.a0, C.b0], [C.a0, C.b1], [C.a1, C.b1], [C.a1, C.b0]].reverse().map(([a, b]): AB => [a!, b!]).reverse(), C.open - 0.05, C.open + 0.75, 0.06, '#565c61', 'panel', SEAM),
    slab(C.a0 - 0.02, C.b0 - 0.02, C.a1 + 0.02, C.b1 + 0.02, C.open - 0.14, C.open - 0.02, WOOD),
    slab(C.a0 + 0.1, C.b0 + 0.1, C.a1 - 0.1, T.b0 - 0.05, C.low, C.low + 0.1, '#c5c6c3'), slab(C.a0 + 1, C.b0 + 0.9, C.a1 - 1, C.b0 + 3.2, C.low, C.low + 0.4, '#64503f'), slab(C.a0, C.b0, C.a1, C.b0 + 0.3, C.low, C.low + 0.75, '#c5c6c3'), ...[0, 1].map((i) => slab(i ? C.a1 - 0.3 : C.a0, C.b0, i ? C.a1 : C.a0 + 0.3, T.b0, C.low, C.low + 0.75, '#c5c6c3')),
    slab(C.a0 + 0.1, T.b0 + 0.1, T.a0, C.b1 - 0.1, C.terrace, C.terrace + 0.08, '#a79a87'), slab(C.a0 + 0.3, T.b0 + 0.3, C.a0 + 1.6, -0.4, C.terrace, C.terrace + 0.6, '#4d5a38'), slab(C.a0 + 1.6, -1.6, T.a0 - 0.2, -0.4, C.terrace, C.terrace + 0.6, '#4d5a38'), course([[T.a0, T.b0], [C.a0, T.b0], [C.a0, C.b1], [T.a0, C.b1]], C.terrace - 0.7, C.terrace + 0.9, 0.04, CLAD, 'panel', SEAM, { depth: 0.25 }),
  ];
};
const box = (): RoofPart[] => {
  const { a0, a1, b0, b1, y0, y1 } = C.frame, t = 0.55, n = K.front(a0 + t, a1 - 0.3, 0.12), w = K.east(C.a1 + 0.12, b0 + t, b1 - 0.3), m = 11.35;
  return [
    ...[[y0, y0 + 0.6], [y1 - 0.45, y1]].flatMap(([p, q]) => [slab(a0, -0.3, a1, b1, p!, q!, FRAME), slab(C.a1 - 0.3, b0, a1, -0.3, p!, q!, FRAME)]), slab(a0, -0.3, a0 + t, b1, y0 + 0.6, y1 - 0.45, FRAME), slab(C.a1 - 0.3, b0, a1, b0 + t, y0 + 0.6, y1 - 0.45, FRAME),
    slab(a0 + t, 0, a0 + t + 0.35, b1 - 0.06, y0 + 0.6, y1 - 0.45, ORANGE), slab(C.a1, b0 + t, a1 - 0.06, b0 + t + 0.35, y0 + 0.6, y1 - 0.45, ORANGE), slab(a0 + t, 0, a1 - 0.06, b1 - 0.06, y1 - 0.8, y1 - 0.45, ORANGE), slab(C.a1, b0 + t, a1 - 0.06, 0, y1 - 0.8, y1 - 0.45, ORANGE),
    ...[[y0 + 0.62, m], [m, y1 - 0.82]].flatMap(([p, q]) => [glazing(n, 0.35, len(n) - 0.1, p!, q!, 0.06, 1.38, '#8b9397', '#5d6266', 0.06), glazing(w, 0.1, len(w) - 0.35, p!, q!, 0.06, 1.38, '#8b9397', '#5d6266', 0.06)]),
  ];
};
const ground = (): RoofPart[] => {
  const { a0, a1, b1 } = C.core, n = K.front(a0, a1, b1), w = K.east(a1, C.b0, b1), e = K.west(a0, C.b0, b1), s = (a: number): number => a - a0, end = 17, F = n.F, up = (S: Side, p: number, q: number): RoofPart[] => [glazing(S, p, q, 0.12, 3.45, 0.12, 1.5, SHOP, BLACK, 0.08), glazing(S, p, q, 4.35, C.open - 0.2, 0.12, 1.5, SHOP, BLACK, 0.08), band(S, p, q, 3.45, 4.35, 0.2, '#62686d', { surface: 'panel', mortar: SEAM })];
  const pier = (a: number, b: number, da: number, r: number): RoofPart => hull('#53585d', ...([[0, 0], [C.open - 0.1, 1]] as const).flatMap(([y, k]) => range(8).map((i): P3 => [a + da * k + r * Math.cos(i * 0.785), b + r * Math.sin(i * 0.785), y])));
  const brick = (S: Side, p: number, q: number): RoofPart => ({ type: 'wallCourse', path: [S.F.at(p, 0.05), S.F.at(q, 0.05)], y: 0, height: C.open - 0.15, depth: 0.15, colour: '#474a4d', surface: 'brick', mortar: '#3a3c3f' });
  return [
    ...up(n, 0, len(n)), ...up(w, 0, end), ...up(e, len(e) - 6, len(e)), brick(w, end, len(w)), brick(e, 0, len(e) - 6), brick(K.back(a0, a1, C.b0), 0, a1 - a0),
    bar(F, 0.2, 2.2, 0.05, 2.7, 0.18, '#3a4046'), glazing(n, 0.35, 2.05, 0.1, 2.55, 0.22, 0.85, '#66747c', BLACK), ...number(F, 0.45, 3.7, 0.42, '203', '#d8d9d6', 0.22),
    bar(F, s(49.8), s(56.4), 2.6, 3.45, 0.17, '#a9322d'), ...patch(F, [[s(49.9), s(51.6), 0.3, 2.45], [s(51.8), s(53.4), 0.3, 2.45], [s(53.6), s(55.2), 0.3, 2.45]], '#b8403a', 0.22), ...painted(F, [50.75, 52.6, 54.4].map((a) => disc(s(a), 1.45, 0.45, 8)), '#d3b9a4', 0.24), ...letters(F, s(53.1), 2.82, 0.42, 'NIBS MARKET', '#e6e2da', 0.19, 5.4, 0.2),
    ...letters(F, s(61), 3.68, 0.44, 'STARBOARD', '#e2e2df', 0.22, 5, 0.22), bar(F, s(60.1), s(62), 0.05, 2.7, 0.16, BLACK), glazing(n, s(60.2), s(61.9), 0.1, 2.6, 0.2, 0.85, '#66747c', BLACK), ...letters(w.F, 2.6, 3.68, 0.44, 'STARBOARD', '#e2e2df', 0.22, 4, 0.22), ...painted(w.F, [disc(0.6, 2.5, 0.38, 12)], '#2c5a44', 0.24),
    ...number(w.F, 9.6, 2.35, 0.6, '255', '#d8d9d6', 0.24), bar(w.F, 13.6, 15.8, 0.05, 2.7, 0.16, '#6a7075'),
    bar(w.F, end + 2.4, end + 5.4, 0.05, 2.9, 0.1, '#9b9d9c'), bar(w.F, end + 6.2, end + 8.6, 3.6, 4.3, 0.1, '#6a6d70'), ...[0.5, 0.85, 1.2].map((h) => bar(w.F, end + 0.3, end + 1.6, h, h + 0.1, 0.35, '#a98b35', 0.2)),
    pier(45.4, -1.3, -0.7, 0.42), pier(79.6, -18.2, 0, 0.5), pier(45.3, -14, -0.4, 0.42),
    ...((): RoofPart[] => { const R = C.rear, ring: AB[] = [[R.a0, C.b0], [R.a0, R.b0], [R.a1, R.b0], [R.a1, C.b0]], B = K.back(R.a0, R.a1, R.b0), Q = K.east(R.a1, R.b0, C.b0); return [course([...ring].reverse(), 0, R.top + 0.3, 0.05, '#8d908f', 'stone', '#7c7f7e'), slab(R.a0 + 0.1, R.b0 + 0.1, R.a1 - 0.1, C.b0, R.top, R.top + 0.08, '#c8c8c4'), bar(B.F, 2, 6.2, 0.05, 3.6, 0.12, '#707477'), bar(B.F, 8, 11, 0.05, 3, 0.12, '#707477'), bar(Q.F, 1.4, 4, 0.05, 3, 0.12, '#707477')]; })(),
  ];
};
export const residence = (): RoofPart[] => [...tower(), ...offices(), ...box(), ...ground()];
