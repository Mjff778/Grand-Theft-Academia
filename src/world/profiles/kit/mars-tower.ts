import type { RoofPart } from '../../appearance/profile.ts';
import { bar, houseKit, nearOnly, painted, range, type Pt, type Side } from './baldwin-north-pieces.ts';
import { band, len, ribbon, sheet } from './elm-street-pieces.ts';
import { letters, panes, type Light } from './shop-walls.ts';
import { BR, MT, NO_BR, NO_MT } from './university-east-plan.ts';

export const SILVER = '#a9b7c0', GREEN = '#929f9a', ROOF = '#b5b2aa', STONE = '#b7a78f';
const PALE = '#b0bdb8', SLOT = '#2d363d', DARK = '#33393c', TAN = '#9a8468', GLASS = '#7b8c8d', SOFFIT = '#8a93ab', BLUE = '#93a6b1', WHITE = '#d3d4d1', METAL = '#9aa2a5';
const K = houseKit(NO_MT, { brick: STONE, mortar: '#93866f', frame: DARK, sill: false, surface: 'panel' }), { slab } = K;
const { skin: SK, east: EA, glass: GL, frame: FR } = MT;
const curtain = (S: Side, y0: number, y1: number, colour: string, tall: number, o: { start?: number; out?: number; s0?: number; s1?: number; w?: number } = {}): RoofPart =>
  sheet(S, o.s0 ?? 0, o.s1 ?? len(S), y0, y1, { w: o.w ?? 1.54, h: tall, every: 1.65, floor: SK.floor, sill: o.start ?? (SK.floor - tall) / 2, out: o.out ?? 0.12 }, colour);

function skin(): RoofPart[] {
  const { a, b0, b1, foot, top } = SK, A = MT.a0, y = (k: number): number => foot + SK.floor * k, low = y(4), cut = y(9), over = y(13) + 3, east = 25;
  const west: [number, number, number, number][] = [[b0, 38.8, low, top], [38.8, 44, foot, top], [44, b1, foot, cut], [44, b1, over, top]];
  const north: [number, number, number, number][] = [[A, 15, low, top], [15, MT.a1, over, top]], south: [number, number, number, number][] = [[A, east, foot, cut], [A, MT.a1, over, top]];
  const block = (a0: number, c0: number, a1: number, c1: number, y0: number, y1: number): RoofPart[] => [slab(a0, c0, a1, c1, y0, y1, SILVER), slab(a0 + 0.05, c0 + 0.05, a1, c1 - 0.05, y0 - 0.14, y0 - 0.02, SOFFIT)];
  let q = 17; const rnd = (): number => { q = (q * 48271) % 2147483647; return q / 2147483647; };
  const slots = (S: Side, s1: number, y0: number, y1: number): RoofPart[] => nearOnly(painted(S.F, range(Math.round((s1 * (y1 - y0)) / 62)).map((): Pt[] => { const s = 0.825 + 1.65 * Math.floor(rnd() * (s1 / 1.65 - 1)), v = y0 + 0.4 + rnd() * (y1 - y0 - 3.2), h = 1.5 + rnd() * 1.2; return [[s, v], [s + 0.26, v], [s + 0.26, v + h], [s, v + h]]; }), SLOT, 0.1));
  const face = (S: Side, y0: number, y1: number, dots: boolean): RoofPart[] => [
    sheet(S, 0, len(S), y0, y1, { w: 0.07, h: SK.floor - 0.02, every: 1.65, floor: SK.floor, sill: 0, out: 0.05 }, SILVER), ...nearOnly(painted(S.F, range(Math.ceil((y1 - y0) / SK.floor) - 1).map((k): Pt[] => [[0, y0 + SK.floor * (k + 1)], [len(S), y0 + SK.floor * (k + 1)], [len(S), y0 + SK.floor * (k + 1) + 0.09], [0, y0 + SK.floor * (k + 1) + 0.09]]), '#75858f', 0.09)), ...(dots ? slots(S, len(S), y0, y1) : []),
  ];
  return [
    ...west.flatMap(([p, r, y0, y1]) => [...block(a, p, A, r, y0, y1), ...face(K.west(a, p, r), y0, y1, true)]),
    ...north.flatMap(([p, r, y0, y1]) => [...block(p, b0, r, MT.b0, y0, y1), ...face(K.back(p === A ? a : p, r, b0), y0, y1, false)]),
    ...south.flatMap(([p, r, y0, y1]) => [...block(p, MT.b1, r, b1, y0, y1), ...face(K.front(p === A ? a : p, r, b1), y0, y1, true)]), ...face(K.east(MT.a1, b0, EA.b0), over, top, false), slab(MT.a1 - 0.3, MT.b0, MT.a1, EA.b0, MT.roof, top, SILVER),
    curtain(K.back(A, MT.a1, MT.b0), GL.top, over, GREEN, 3.1, { start: 0.6 }), curtain(K.west(A, MT.b0, 39), foot, low, GREEN, 3.1), curtain(K.west(A, 43.8, MT.b1), cut, over, GREEN, 3.1), curtain(K.front(A, MT.a1, MT.b1), foot, over, GREEN, 3.1),
    curtain(K.east(MT.a1, MT.b0, EA.b0), 0, over, GREEN, 3.1),
  ];
}
function east(): RoofPart[] {
  const sides = [K.back(MT.a1, EA.a1, EA.b0), K.east(EA.a1, EA.b0, EA.b1), K.front(EA.jog, EA.a1, EA.b1), K.front(MT.a1, EA.jog, MT.b1), K.west(EA.jog, MT.b1, EA.b1)], C = MT.core;
  return [
    ...sides.map((S) => curtain(S, 0, 97.4, BLUE, 1.35, { start: 1.6, w: 1.65 })), ...sides.map((S) => band(S, 0, len(S), 97.4, EA.top + 0.8, 0.2, WHITE, { surface: 'metal' })),
    ...[K.west(C.a0, C.b0, MT.b1), K.back(C.a0, MT.a1, C.b0), K.front(C.a0, MT.a1, MT.b1)].map((S) => band(S, 0, len(S), MT.roof, C.top + 0.3, 0.12, METAL, { surface: 'metal' })), ...range(4).map((i) => slab(17 + i * 7.4, 44, 20.5 + i * 7.4, 52, 105, 106.4, '#8f9494')),
  ];
}
function corner(): RoofPart[] {
  const N = K.back(GL.a0, GL.a1, GL.b0), S = K.west(GL.a0, GL.b0, GL.b1), T = K.east(GL.a1, GL.b0, MT.b0), foot = K.back(MT.a0, 27.5, 4), side = K.west(MT.a0, 4, GL.b1), slot = K.west(MT.a0, GL.b1, FR.b0), end = K.east(27.5, 4, MT.b0), y = [GL.open, 11.1, 15, GL.top];
  const lights = (F: Side, y0: number, y1: number, n: number, colour = GLASS): RoofPart => ribbon(F, 0.05, len(F) - 0.05, y0, y1, n, PALE, colour);
  return [
    ...[N, S, T].flatMap((F) => [sheet(F, 0, len(F), GL.open, GL.top, { w: 1.54, h: 3.35, every: 1.65, floor: 3.93, sill: 0.45 }, PALE), ...y.map((v, i) => bar(F.F, 0, len(F), v - 0.08, v + (i === 3 ? 0.3 : 0.08), 0.18, '#a9b5b2'))]),
    slab(GL.a0 + 0.05, GL.b0 + 0.05, GL.a1 - 0.05, MT.b0, GL.open - 0.14, GL.open - 0.03, SOFFIT), slab(GL.a0 + 0.05, MT.b0, MT.a0, GL.b1 - 0.05, GL.open - 0.14, GL.open - 0.03, SOFFIT),
    slab(MT.a0, 4, 27.5, MT.b0, 0, GL.open - 0.14, '#4b5557'), lights(foot, 0.25, 4.3, 16), lights(foot, 4.45, 7, 8), lights(side, 0.25, 4.3, 9), lights(side, 4.45, 7, 5), lights(end, 0.25, 7, 2), ...[foot, side].map((F) => bar(F.F, 0, len(F), 0, 0.25, 0.2, '#8e8f8b')),
    ...[[0.2, 2.6], [10, 2.6], [20, 2.6], [29, 2.6], [0.2, 11], [0.2, 18.4]].map(([a, b]) => K.hull('#c9ccca', ...[0, GL.open - 0.1].flatMap((h) => range(8).map((i): [number, number, number] => [a! + 0.28 * Math.cos(i * 0.785), b! + 0.28 * Math.sin(i * 0.785), h])))),
    ribbon(slot, 0.05, len(slot) - 0.05, 5.7, 12.2, 4, DARK, '#5d6b6d'), ribbon(slot, 0.05, len(slot) - 0.05, 12.3, SK.foot, 4, DARK, '#5d6b6d'), panes(slot.F, range(3).map((k): Light => [1.1 + k * 1.55, 1.4, 0.05, 2.7]), METAL, '#647375', [1, 1], 0.14), ribbon(slot, 0.05, len(slot) - 0.05, 2.8, 4.75, 4, DARK, '#647375'),
    slab(-2.3, GL.b1 - 0.4, MT.a0, FR.b0 + 0.1, 4.85, 5.5, WHITE), ...letters(K.west(-2.3, GL.b1 - 0.4, FR.b0).F, 2.9, 4.98, 0.4, 'MARS CENTRE', '#4a5052', 0.03, 4.6),
    slab(-2.9, 23, -2.5, 24.2, 0, 1.4, DARK), slab(-2.9, 23, -2.5, 24.2, 1.4, 6.2, '#dcdedd'), ...(() => { const F = K.west(-2.9, 23, 24.2).F; return [...'MARS'].flatMap((c, i) => letters(F, 0.65, 5.2 - i * 0.95, 0.7, c, '#6a7073', 0.03, 0.8)); })(),
  ];
}
function louvres(): RoofPart[] {
  const S = K.west(FR.a, FR.b0, FR.b1), F = K.front(FR.a, FR.a1, FR.b1), shop = K.west(MT.a0, 26.5, FR.in), low = K.front(MT.a0, FR.a1, FR.in), G = K.front(FR.a1, MT.wing.a1, MT.wing.b1), H = K.east(MT.wing.a1, MT.b1, MT.wing.b1), L = len(shop), LINK = [K.back(EA.a1, MT.link.a1, MT.link.b0), K.front(EA.a1, MT.link.a1, MT.link.b1)];
  const signs: [number, string, string, string][] = [[6.4, 'MAPLE LEAF BANK', '#2f6a45', 'l'], [17.5, 'SECOND SHIFT COFFEE', '#d9d5c8', 'm'], [33.5, 'THE PETRI DISH', '#c96a3a', 'm'], [46.5, 'SALAD METHOD', '#8fb04a', 'r']];
  return [
    ...[S, F].flatMap((W, i) => { const p = i ? 0 : 2, q = len(W) - (i ? 1.6 : 0); return [
      sheet(W, p, q, 10, FR.top, { w: 1.5, h: 3.7, every: 1.65, floor: 4.2, sill: 0.25, out: 0.06 }, '#59605e'), band(W, 0, len(W) + (i ? 0 : 0.2), FR.open - 0.1, 10.05, 0.3, STONE, { surface: 'panel', mortar: '#9c8d76' }),
      ...range(17).map((k) => band(W, p, q, 10.35 + k * 0.49, 10.53 + k * 0.49, 0.42, k % 4 === 1 ? '#857259' : TAN, { closed: false })), bar(W.F, p, q, FR.top - 0.05, FR.top + 0.4, 0.45, '#8c8f8d'), ...nearOnly(range(Math.floor((q - p) / 6.6)).map((k) => bar(W.F, p + 3.3 + k * 6.6, p + 3.4 + k * 6.6, 10, FR.top, 0.3, DARK)))];
    }),
    slab(FR.a - 0.35, FR.b0, MT.a0, 26.5, 0, 19.9, STONE), slab(FR.a1 - 1.7, FR.in - 0.2, FR.a1 + 0.2, FR.b1 + 0.35, 0, 19.1, STONE), slab(FR.a, 26.5, MT.a0, FR.in, FR.open - 0.24, FR.open - 0.1, SOFFIT), slab(FR.a, FR.in, FR.a1 - 1.7, FR.b1, FR.open - 0.24, FR.open - 0.1, SOFFIT),
    ribbon(shop, 0.05, L - 0.05, 0.45, 4.9, 34, DARK, GLASS), ribbon(shop, 0.05, L - 0.05, 5.1, 8.3, 17, DARK, GLASS), bar(shop.F, 0, L, 0, 0.45, 0.22, '#77756f'), ribbon(low, 0.05, 26.5, 0.45, 4.9, 15, DARK, GLASS), ribbon(low, 0.05, 26.5, 5.1, 8.3, 8, DARK, GLASS), bar(low.F, 0, 26.9, 0, 0.45, 0.22, '#77756f'),
    ...[3.4, 14.3, 27, 42.4, 52.3].map((s) => panes(shop.F, [[s, 1.95, 0.05, 2.95]], '#b9bcba', '#66757a', [1, 1], 0.2)), ...signs.flatMap(([s, t, c]) => letters(shop.F, s, 5.35, 0.52, t, c, 0.28, 7.6)), bar(shop.F, 20.3, 25.4, 0.7, 4.7, 0.19, '#a8948a'), bar(shop.F, 20.9, 24.8, 1.2, 4.2, 0.21, '#8a5a52'),
    band(G, 0, len(G), 0, MT.wing.top + 0.3, 0.12, '#a19d95', { surface: 'panel', mortar: '#87837b' }), band(H, 0, len(H), 0, MT.wing.top + 0.3, 0.12, '#a19d95', { surface: 'panel', mortar: '#87837b' }), bar(G.F, 1, 9.6, 0.05, 5, 0.2, '#6c7173'), ...nearOnly(range(5).map((k) => bar(G.F, 1, 9.6, 0.9 + k * 0.85, 0.96 + k * 0.85, 0.23, '#565b5d'))), panes(G.F, [6.8, 9.9, 13].flatMap((v) => [2.6, 5.6, 8.6].map((s): Light => [s, 1.3, v, v + 1.6])), DARK, GLASS, [1], 0.18),
    ...LINK.map((W) => sheet(W, 0, len(W), 0.3, MT.link.top, { w: 1.5, h: 3.2, every: 1.65, floor: 3.95, sill: 0.4 }, GREEN)),
  ];
}
export const westTower = (): RoofPart[] => [...skin(), ...east(), ...corner(), ...louvres()];

export function bridge(): RoofPart[] {
  const Q = houseKit(NO_BR, { brick: WHITE, mortar: METAL, frame: DARK, sill: false }), sides = [Q.west(BR.a0, BR.b0, BR.b1), Q.east(BR.a1, BR.b0, BR.b1)], up = BR.y0;
  return [
    ...sides.flatMap((S) => [sheet(S, 0, len(S), up + 0.4, BR.y1 - 0.4, { w: 1.4, h: 2.8, every: 1.5, floor: 3.1, sill: 0.15, out: 0.1 }, '#6f7f86'), ...[up, up + 3.4, BR.y1 - 0.45].map((y) => bar(S.F, 0, len(S), y - 0.05, y + 0.45, 0.2, WHITE)), ...letters(S.F, len(S) / 2, up + 3.45, 0.38, 'MARS - GENERAL HOSPITAL', '#4d5558', 0.23, 11)]),
    Q.slab(BR.a0 - 0.1, BR.b0, BR.a1 + 0.1, BR.b1, up - 0.12, up - 0.02, SOFFIT),
  ];
}
