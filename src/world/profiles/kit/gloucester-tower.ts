import type { RoofPart } from '../../appearance/profile.ts';
import { bar, houseKit, letters, range, type P3, type Side } from './baldwin-north-pieces.ts';
import { band, plate, sheet, type Rows } from './elm-street-pieces.ts';
import { panes, patch, type Box, type Light } from './shop-walls.ts';
import { number } from './spadina-bloor-signs.ts';
import { lit, plant, rowlock, spot, bush } from './yonge-isabella-pieces.ts';
import { glassDoor } from './yonge-wellesley-pieces.ts';
import { BAYS_8G, N8G, NO_8G } from './yonge-gloucester-plan.ts';

export const PODIUM = '#8b6450', PODIUM_SEAM = '#745342';
const BUFF = '#8f7f62', BUFF_SEAM = '#786a53', GLAZE = '#87929a', RIB = '#b4b3ae', METAL = '#3a3f49', DARK = '#1f2226', FRAME = '#33373c', PANE = '#55616a', YELLOW = '#a08f6c', YELLOW_SEAM = '#877959', MAROON = '#4c2b2b', SLATE = '#54585f', WHITE = '#c9c9c4', STONE = '#a59c88';
const H = N8G, K = houseKit(NO_8G, { brick: PODIUM, mortar: PODIUM_SEAM, frame: FRAME, sill: false }), { slab, hull } = K;
const brick = (S: Side, s0: number, s1: number, y0: number, y1: number, colour: string, mortar: string, out = 0.05): RoofPart => band(S, s0, s1, y0, y1, out, colour, { surface: 'brick', mortar });
const roof = ([a0, b0, a1, b1]: readonly number[], y: number, colour: string, rim: string): RoofPart[] => [slab(a0!, b0!, a1!, b1!, y, y + 0.08, colour), slab(a0!, b0!, a1!, b0! + 0.25, y, y + 0.4, rim), slab(a0!, b1! - 0.25, a1!, b1!, y, y + 0.4, rim), slab(a0!, b0!, a0! + 0.25, b1!, y, y + 0.4, rim), slab(a1! - 0.25, b0!, a1!, b1!, y, y + 0.4, rim)];

function tower(): RoofPart[] {
  const [, , , , top] = H.main, [e0, eb0, e1, eb1, low] = H.east, [a0, b0, a1, b1] = H.main, foot = H.front[4], glass = (n: number, w = 0.86): Rows => ({ w: +(n * w).toFixed(2), h: 2.35, every: n, floor: H.floor, sill: 0.32 });
  const S = K.front(a0, a1, b1), W = K.west(a0, b0, b1), E = K.east(a1, eb1, b1), E2 = K.east(e1, eb0, eb1), S2 = K.front(e0, e1, eb1), N = K.back(a0, e1, eb0), rows = Math.floor((low - foot) / H.floor);
  const all = (T: Side, y0: number, y1: number, n: number): RoofPart => sheet(T, 0, T.F.length, y0, y1, glass(T.F.length / Math.round(T.F.length / n)), GLAZE);
  return [
    all(S, foot, top, 1.5), all(W, H.lane[4], top, 1.5), all(E, foot, top, 1.5), all(E2, H.lane[4], low, 1.5), all(S2, H.lane[4], low, 1.5), all(N, H.lane[4], low, 2.9), sheet(K.east(a1, b0, eb1), 0, eb1 - b0, low, top, glass(2.9), GLAZE), sheet(K.back(a0, a1, b0), 0, a1 - a0, low, top, glass(2.9), GLAZE),
    ...[[2.1, 2.75], [0, 0.22], [S.F.length - 0.22, S.F.length]].map(([p, q]) => bar(S.F, p!, q!, foot, top + 0.6, 0.26, RIB, 0)), bar(W.F, W.F.length * 0.45, W.F.length * 0.45 + 0.7, H.lane[4], top + 0.6, 0.26, RIB, 0), ...[0, S2.F.length - 0.25].map((p) => bar(S2.F, p, p + 0.25, H.lane[4], low + 0.4, 0.24, RIB, 0)), bar(E2.F, 6.2, 6.9, H.lane[4], low + 0.4, 0.24, RIB, 0),
    ...range(rows).map((i) => slab(20, eb0 - 1.45, 43, eb0, foot + 0.9 + i * H.floor, foot + 1.12 + i * H.floor, '#a7aaa8')), ...[20, 27.6, 35.2, 42.85].map((a) => slab(a, eb0 - 1.4, a + 0.15, eb0, H.lane[4], low, '#9a9e9e')),
    ...roof([a0, b0, a1, b1], top, '#6d6f70', RIB), ...roof([e0, eb0, e1, eb1], low, '#6d6f70', RIB), slab(H.crown[0] - 0.05, H.crown[1] - 0.05, H.crown[2] + 0.05, H.crown[3] + 0.05, top, H.crown[4] - 0.4, '#7c848a'), ...range(5).map((i) => slab(H.crown[0] - 0.12, H.crown[1] - 0.12, H.crown[2] + 0.12, H.crown[3] + 0.12, top + 0.5 + i * 0.75, top + 0.72 + i * 0.75, '#5b6268')), slab(H.crown[0] - 0.2, H.crown[1] - 0.2, H.crown[2] + 0.2, H.crown[3] + 0.2, H.crown[4] - 0.35, H.crown[4] + 0.1, RIB),
  ];
}

function podium(): RoofPart[] {
  const [a0, , a1, b1, top] = H.front, S = K.front(a0, a1, b1), F = S.F, slots = [1.74, 3.0, 4.4, 5.8, 7.2, 8.5, 9.8], wide = [0.55, 0.52, 0.72, 0.72, 0.55, 0.6, 0.72], L = F.length;
  const E = K.east(H.lane[2], H.lane[1], H.lane[3]), G = E.F, st = K.front(H.stair[0], H.stair[2], H.stair[3]), sf = st.F, sw = K.west(H.stair[0], H.stair[1], H.stair[3]), li = K.front(H.link[0], H.link[2], H.link[3]);
  const slot = (T: typeof F, s: number, w: number, y0: number, y1: number, g: string): RoofPart[] => [bar(T, s - w / 2 - 0.04, s + w / 2 + 0.04, y0 - 0.04, y1 + 0.04, 0.03, FRAME, 0), ...patch(T, [[s - w / 2 + 0.07, s + w / 2, y0 + 0.05, y1 - 0.28]], g, 0.04)];
  return [
    ...slots.flatMap((s, i) => [...slot(F, s, wide[i]!, 9.3, 12.4, i % 3 ? '#8d979b' : PANE), ...slot(F, s, wide[i]!, 4.6, 8.0, i > 4 ? '#7d8a8c' : '#434d53')]), ...slots.slice(0, 2).flatMap((s) => slot(F, s, 0.56, 0.35, 3.6, '#5f686d')), bar(F, 0, L, 9.0, 9.08, 0.02, '#5f4437', 0), bar(F, 0, L, top - 0.02, top + 0.16, 0.08, '#8f8c85', -0.4), ...[2.8, 6.6].map((s) => bar(F, s, s + 0.14, 13.5, 13.62, 0.3, DARK)),
    ...patch(F, [[4.0, L - 0.12, 0.02, 3.75]], '#26292c', 0.02), panes(F, [[5.6, 2.9, 0.05, 2.75]], '#8b9093', '#4d555a', [1, 1, 1, 1], 0.05), panes(F, [[5.6, 2.9, 2.85, 3.65]], '#8b9093', '#3d4448', [1], 0.05), ...letters(F, 5.6, 3.05, 0.18, 'EIGHT GLOUCESTER', '#a78d5c', 0.075, 2.2), panes(F, [[8.9, 3.2, 0.05, 3.65]], FRAME, '#59605f', [1, 1, 1], 0.05), ...patch(F, [[0.35, 0.95, 1.3, 1.6]], '#9f3a3c', 0.02), ...spot(F, 3.62, 1.55, 0.24, '#39463a', 0.03, 8), ...roof(H.front, top - 0.1, '#6e6b66', PODIUM),
    panes(sf, range(9).map((i): Light => [sf.length / 2, sf.length - 0.3, 0.15 + i * 2.13, 2.2 + i * 2.13]), METAL, '#5b6776', [1], 0.05), ...[4.35, 8.6, 12.9, 17.15].map((y) => bar(sf, 0, sf.length, y, y + 0.28, 0.14, METAL)), bar(sf, 0, 0.16, 0, H.stair[4], 0.16, METAL), bar(sf, sf.length - 0.16, sf.length, 0, H.stair[4], 0.16, METAL), panes(sw.F, range(4).map((i): Light => [sw.F.length / 2, sw.F.length - 0.2, 0.3 + i * 4.3, 4.2 + i * 4.3]), METAL, '#3c444e', [1], 0.05), panes(K.east(H.stair[2], H.stair[1], H.stair[3]).F, range(4).map((i): Light => [1.05, 1.7, 0.3 + i * 4.3, 4.2 + i * 4.3]), METAL, '#3c444e', [1], 0.05), slab(H.stair[0] - 0.08, H.stair[1] - 0.05, H.stair[2] + 0.08, H.stair[3] + 0.12, H.stair[4], H.stair[4] + 0.25, METAL),
    ...[[0.05, 1.2], [3.7, 4.9]].flatMap(([p, q]) => panes(li.F, range(4).map((i): Light => [(p! + q!) / 2, q! - p!, 0.4 + i * 3.4, 3.1 + i * 3.4]), METAL, PANE, [1], 0.05)), ...roof(H.link, H.link[4], '#5e5f60', METAL),
    ...((): RoofPart[] => { const arc: P3[] = range(7).map((i): P3 => { const t = (Math.PI * i) / 6; return [16.9 - 0.98 * Math.cos(t), 0, 3.55 + 0.65 * Math.sin(t)]; }), ring = (b: number): P3[] => [[15.92, b, 2.75], [17.88, b, 2.75], ...arc.map(([a, , y]): P3 => [a, b, y])], C = plate(K, 15.92, 17.88, 44.34); return [hull('#24262a', ...ring(H.link[3]), ...ring(44.3)), ...number(C, 0.86, 3.68, 0.36, '2', WHITE, 0.02), ...letters(C, 0.98, 3.35, 0.19, 'GLOUCESTER', WHITE, 0.02, 1.5), ...letters(C, 0.98, 3.05, 0.19, 'STREET', WHITE, 0.02, 0.95)]; })(),
    ...patch(G, [[3.4, 7.6, 0.05, 5.2]], '#202224', 0.02), ...patch(G, [[9.0, 14.6, 0.05, 2.9]], '#2a2c2e', 0.02), ...patch(G, [[10.6, 13.0, 2.62, 2.8]], '#a08c3a', 0.035), ...patch(G, [[16, 17, 0.05, 2.4]], '#2c2f33', 0.02), panes(G, [[10.4, 2.4, 4.0, 6.6]], FRAME, PANE, [1, 1], 0.04), ...range(6).flatMap((i) => [...slot(G, 1.2 + i * 3.7, 0.6, 9.3, 12.4, PANE), ...(i ? [] : slot(G, 1.2, 0.6, 4.6, 8.0, '#434d53'))]), ...roof(H.lane, H.lane[4] - 0.1, '#6e6b66', PODIUM), panes(K.front(H.pair[0], H.lane[2], H.lane[3]).F, [2.5, 6.5, 10.5].map((s): Light => [s, 1.6, 10, 12.4]), FRAME, PANE, [1, 1], 0.04),
  ];
}

function lane(): RoofPart[] {
  const [a0, b0, a1, b1, top] = H.old, E = K.east(a1, b0, b1), N = K.back(a0, a1, b0), S = K.front(a0, a1, b1), L = E.F.length, floors = [4.4, 7.7, 11.0, 14.2, 17.2];
  const arch = (T: Side, s: number, y: number, w: number, h: number, g = PANE): RoofPart[] => [...lit(T.F, s, y, w, y + h, 0.18, FRAME, { glass: g, out: 0.1 }), ...rowlock(T.F, s, w, y + h - 0.18, 0.2, 0.26, '#7a6646', { n: 7, out: 0.065 }), bar(T.F, s - w / 2 - 0.1, s + w / 2 + 0.1, y - 0.14, y, 0.14, STONE)];
  return [
    brick(E, 0, L, 0, top, BUFF, BUFF_SEAM), brick(N, 0, a1 - a0, 5, top, BUFF, BUFF_SEAM), brick(S, 0, a1 - a0, H.lane[4], top, BUFF, BUFF_SEAM), ...floors.flatMap((y) => [...arch(E, 2.0, y, 1.6, 1.75), ...arch(E, 5.3, y, 2.3, 1.75), ...arch(E, 8.6, y, 1.1, 1.75)]), ...floors.slice(1).flatMap((y) => [2.2, 6.2, 10.4, 14.4].flatMap((s) => arch(N, s, y + (y < 8 ? 1.4 : 0), 1.3, 1.6, '#4a545b'))), ...floors.slice(3).flatMap((y) => [4, 9, 14].flatMap((s) => arch(S, s, y, 1.3, 1.6, '#4a545b'))),
    ...lit(E.F, 2.0, 0.5, 2.3, 3.2, 0.25, FRAME, { glass: '#3c4347', out: 0.1 }), ...patch(E.F, [[4.5, 6.0, 0.05, 2.9]], DARK, 0.06), ...glassDoor(E.F, 5.25, 1.05, 2.3, '#2b2830', '#2f3133', 0.08), ...lit(E.F, 8.4, 0.6, 1.7, 3.1, 0.22, '#7a6646', { glass: '#6b5c42', out: 0.09, rail: false }), ...patch(E.F, range(7).map((i): Box => [7.68 + i * 0.22, 7.74 + i * 0.22, 0.65, 2.95]), DARK, 0.12), ...patch(E.F, [[7.6, 9.2, 1.75, 1.82]], DARK, 0.12), bar(E.F, 5.1, 5.4, 3.35, 3.8, 0.3, '#2c2e30'), bar(E.F, 5.9, 6.7, 1.0, 1.4, 0.08, DARK), ...number(E.F, 6.2, 1.1, 0.22, '18', WHITE, 0.1),
    ...roof(H.old, top, '#5d5a55', BUFF_SEAM), panes(K.front(H.head[0], H.head[2], H.head[3]).F, [[2.2, 3.4, 20.8, 22.6], [6.6, 3.4, 20.8, 22.6]], FRAME, '#7d8a93', [1, 1, 1], 0.05), panes(K.east(H.head[2], H.head[1], H.head[3]).F, [[3, 4.4, 20.8, 22.6]], FRAME, '#7d8a93', [1, 1, 1], 0.05), slab(H.head[0] - 0.4, H.head[1] - 0.4, H.head[2] + 0.4, H.head[3] + 0.4, H.head[4], H.head[4] + 0.22, METAL), ...plant(K, 43, 3.4, 1.6, 1.4, top, 1.1), ...plant(K, 30, 4.5, 1.4, 1.2, top, 0.9),
  ];
}

function pair(): RoofPart[] {
  const [a0, b0, a1, b1, eave] = H.pair, S = K.front(a0, a1, b1), F = S.F, A = (a: number): number => a - a0, { b: rb, y: ry } = H.ridge, ends: [Side, number][] = [[K.west(a0, b0, b1), a0], [K.east(a1, b0, b1), a1]];
  const arched = (T: typeof F, s: number, y0: number, w: number, y1: number, glass: string): RoofPart[] => [...lit(T, s, y0, w, y1, 0.14, MAROON, { glass, out: 0.13, bar: 0.09 }), ...rowlock(T, s, w, y1 - 0.14, 0.17, 0.24, '#8a7650', { n: 7, out: 0.095 })];
  const gable = (g: number): RoofPart[] => { const peak = H.peak, w = 1.95; return [
    hull(YELLOW, [g - w, b1 + 0.05, eave - 0.1], [g + w, b1 + 0.05, eave - 0.1], [g, b1 + 0.05, peak - 0.2], [g - w, rb, eave - 0.1], [g + w, rb, eave - 0.1], [g, rb, peak - 0.2]), ...([-1, 1] as const).flatMap((k) => K.slope([[g + k * (w + 0.3), b1 + 0.5, eave - 0.45], [g, b1 + 0.5, peak], [g, rb, peak], [g + k * (w + 0.3), rb, eave - 0.45]], SLATE, '#474b51', 0.12)), ...K.barge(g - w - 0.34, g + w + 0.34, eave - 0.42, [g, peak + 0.06], b1 + 0.56, MAROON, 0.26, 0.07),
    ...lit(K.lift(S, 0.05).F, A(g), 6.55, 0.5, 7.6, 0.25, MAROON, { glass: '#4a5055', out: 0.05, bar: 0.07 }), ...rowlock(K.lift(S, 0.48).F, A(g), 1.7, 7.35, 0.95, 0.12, '#8c7c55', { n: 9, out: 0.02 }), ...[-1, 1].flatMap((k) => range(2).map((i) => bar(F, A(g + k * (w - 0.1 - i * 0.28)) - 0.06, A(g + k * (w - 0.1 - i * 0.28)) + 0.06, eave - 0.62, eave - 0.16, 0.42, MAROON))),
  ]; };
  const bay = (q: (typeof BAYS_8G)[number], left: boolean): RoofPart[] => { const top = H.bay.top, out = (y: number, d: number): P3[] => q.map(([a, b], i): P3 => [a + (i < 2 ? -d : d) * 0.8, i === 1 || i === 2 ? b + d : b, y]), m = (q[1][0] + q[2][0]) / 2; return [
    ...range(3).flatMap((i) => { const T = K.side(q[i]!, q[i + 1]!), l = T.F.length; return [brick(T, 0, l, 0, top, YELLOW, YELLOW_SEAM, 0.08), band(T, -0.03, l + 0.03, top - 0.26, top + 0.04, 0.13, YELLOW), ...arched(T.F, l / 2, 0.75, i === 1 ? 1.15 : 0.5, 2.65, left ? '#4a4038' : '#3c4244')]; }), hull('#494038', ...out(top + 0.02, 0.3), ...out(top + 0.2, 0.34)), hull(SLATE, ...out(top + 0.2, 0.3), [q[1][0], b1, top + 0.72], [q[2][0], b1, top + 0.72], [m, b1, top + 0.72]),
  ]; };
  return [
    brick(S, 0, F.length, 0, eave, YELLOW, YELLOW_SEAM, 0.08), ...ends.flatMap(([T, a]) => [brick(T, 0, T.F.length, 0, eave, YELLOW, YELLOW_SEAM, 0.08), hull(YELLOW, ...[a - 0.05, a + 0.05].flatMap((u): P3[] => [[u, b0, eave], [u, b1, eave], [u, rb, ry - 0.1]])), panes(T.F, [[3.6, 0.85, 4.1, 5.7]], MAROON, PANE, [1], 0.11)]),
    ...K.slope([[a0 - 0.3, b1 + 0.45, eave - 0.1], [a1 + 0.3, b1 + 0.45, eave - 0.1], [a1 + 0.3, rb, ry], [a0 - 0.3, rb, ry]], SLATE, '#474b51', 0.14), ...K.slope([[a1 + 0.3, b0 - 0.1, eave + 0.1], [a0 - 0.3, b0 - 0.1, eave + 0.1], [a0 - 0.3, rb, ry], [a1 + 0.3, rb, ry]], SLATE, '#474b51', 0.14), slab(a0 - 0.32, b1 + 0.38, a1 + 0.32, b1 + 0.5, eave - 0.3, eave - 0.06, MAROON),
    ...H.gables.flatMap(gable), ...BAYS_8G.flatMap((q, i) => bay(q, !i)), ...[33.6, H.gables[0], H.gables[1], 44.2].flatMap((a) => [...arched(F, A(a), 4.05, 0.95, 5.65, '#59636a'), bar(F, A(a) - 0.6, A(a) + 0.6, 3.93, 4.05, 0.14, '#a99b78')]),
    ...[33.55, 44.35].flatMap((a, i) => [...lit(F, A(a), 0.05, 1.15, 2.85, 0.18, MAROON, { glass: i ? '#4a2c2a' : '#5e4028', out: 0.11, rail: false }), bar(F, A(a) - 0.5, A(a) + 0.5, 2.18, 2.28, 0.13, MAROON), ...rowlock(F, A(a), 1.15, 2.67, 0.2, 0.26, '#8a7650', { n: 7, out: 0.095 })]), K.side([45.35, b1 + 0.8], [45.35, b1 + 0.05]).F.solid([[0, 2.7], [0.7, 2.7], [0.7, 3.25], [0, 3.25]], -0.05, 0.05, DARK), ...[a0 + 0.1, a1 - 0.1].map((a) => bar(F, A(a) - 0.05, A(a) + 0.05, 0.1, eave - 0.3, 0.14, MAROON)),
    ...[34.6, 39, 43].flatMap((a) => [slab(a - 0.4, 42.55, a + 0.4, 43.25, 0.68, 0.74, '#33373a'), slab(a - 0.05, 42.85, a + 0.05, 42.95, 0, 0.7, '#2a2c2e'), slab(a - 0.85, 42.7, a - 0.5, 43.1, 0, 0.45, '#26282a'), slab(a + 0.5, 42.7, a + 0.85, 43.1, 0, 0.45, '#26282a')]), ...bush(K, 29.6, 44.3, 0.35, 0.6, 3, ['#4a3f55', '#54603a', '#7a4a5a'], 0.4), slab(29.2, 43.95, 30.0, 44.65, 0, 0.42, '#4b4d4f'),
  ];
}
export const parts8g = (): RoofPart[] => [...tower(), ...podium(), ...lane(), ...pair()];
export const spot8g = K.ab(27, H.front[3]);
