import type { RoofPart } from '../../appearance/profile.ts';
import { bar, nearOnly, painted, range, type Pt, type Side } from './baldwin-north-pieces.ts';
import { band, len, ribbon, sheet } from './elm-street-pieces.ts';
import { K } from './mars-hospital.ts';
import { letters, panes, type Light } from './shop-walls.ts';
import { MD } from './university-east-plan.ts';

const SILVER = '#a8b7bf', PANEL = '#aab3b1', STONE = '#b1a593', JOINT = '#978b79', GREEN = '#9fb3ac', DARK = '#33393c', GLASS = '#728285', FRAME = '#5b6568', WHITE = '#cdd1d0', BRICK = '#9a6a4e', GREY = '#9ea3a3';
const { slab } = K, T = MD.tower, P = MD.podium, FLOOR = 4.05;
const level = (S: Side, ys: readonly number[], colour: string, h = 0.12, out = 0.16): RoofPart[] => nearOnly(painted(S.F, ys.map((y): Pt[] => [[0, y], [len(S), y], [len(S), y + h], [0, y + h]]), colour, out));

function tower(): RoofPart[] {
  const y0 = P.top, E = K.east(T.a1, T.b0, 82.8), ends = [K.back(T.step, T.a1, T.b0), K.front(T.step, T.a1, 82.8)], low = [K.back(T.a0, T.step, T.b0), K.front(T.a0, T.step, T.b1), K.west(T.a0, T.b0, T.b1)], floors = range(16).map((k) => y0 + 1.2 + k * FLOOR), pale = 12.5;
  return [
    sheet(E, 0, len(E), y0, T.high, { w: 1.6, h: 0.42, every: 1.6, floor: FLOOR, sill: 1.1 }, SILVER), ...level(E, floors.map((y) => y + 0.75), '#6d7c86', 0.09),
    ...ends.flatMap((S, i) => { const L = len(S), p = i ? 0 : L - pale, q = i ? pale : L; return [band(S, p, q, i ? 0 : y0, T.high, 0.12, PANEL, { surface: 'metal' }), sheet(S, i ? pale : 0, i ? L : L - pale, i ? y0 - 3 * FLOOR : y0, T.high - 6, { w: 1.6, h: 2.5, every: 1.6, floor: FLOOR, sill: 1.1 }, SILVER), band(S, i ? pale : 0, i ? L : L - pale, T.high - 6, T.high, 0.12, SILVER)]; }),
    ...low.flatMap((S) => [sheet(S, 0, len(S), 2, T.low - 2, { w: 1.6, h: 1.15, every: 1.6, floor: FLOOR / 2, sill: 0.5 }, WHITE), band(S, 0, len(S), T.low - 2, T.low + 0.4, 0.14, PANEL, { surface: 'metal' })]),
    ...[E, ...ends].map((S) => band(S, 0, len(S), T.high - 0.1, T.high + 0.9, 0.15, PANEL)), slab(191, 30, 206, 60, T.high, T.high + 4.2, GREY), ...range(4).map((i) => slab(193 + (i % 2) * 7, 33 + Math.floor(i / 2) * 13, 197 + (i % 2) * 7, 42 + Math.floor(i / 2) * 13, T.high + 4.2, T.high + 5.4, '#868c8c')), slab(188, 12, 194, 20, T.high, T.high + 2.6, GREY), band(K.west(T.step, T.b0, 82.8), 0, 82.8 - T.b0, T.low, T.high + 0.9, 0.12, PANEL), band(K.east(T.step, 82.8, T.b1), 0, T.b1 - 82.8, 0, T.low, 0.12, PANEL), band(K.front(T.a1, P.a1, 82.8), 0, P.a1 - T.a1, 0, P.top, 0.12, STONE, { surface: 'panel', mortar: JOINT }),
  ];
}
function podium(): RoofPart[] {
  const S = K.east(P.a1, P.b0, 82.8), L = len(S), frame = L - 23, N = K.back(P.a0, P.a1, P.b0), G = K.back(P.a0, 209, P.b0 + 3.2), Q = K.east(209, P.b0 + 3.2, T.b0), LINK = K.back(P.a0, T.a0, 6.2), slots = [4.8, 8.1, 11.4, 14.7, 18], r0 = 20.6, r1 = frame - 2.4, stone = { surface: 'panel', mortar: JOINT } as const;
  return [
    band(S, 0, frame, 5.1, 7.2, 0.3, STONE, stone), band(S, 0, frame, 12.6, 14.7, 0.3, STONE, stone), ...[[0, slots[0]! - 0.8], ...slots.slice(1).map((s, i) => [slots[i]! + 0.8, s - 0.8]), [slots[4]! + 0.8, r0], [r1, frame]].map(([p, q]) => band(S, p!, q!, 7.2, 12.6, 0.3, STONE, { ...stone, closed: false })),
    panes(S.F, slots.map((s): Light => [s, 1.55, 8.7, 12.55]), FRAME, GLASS, [1], 0.12), ...slots.map((s) => bar(S.F, s - 0.8, s + 0.8, 7.2, 8.65, 0.14, GREY)), ribbon(S, r0, r1, 8.8, 12.5, 18, FRAME, GLASS), bar(S.F, r0, r1, 7.2, 8.75, 0.16, GREY),
    ...nearOnly(range(5).map((i) => bar(S.F, r0, r1, 7.35 + i * 0.27, 7.42 + i * 0.27, 0.2, '#7f8686'))),
    bar(S.F, 0, frame, 0, 0.75, 0.2, '#928b80'), sheet(S, 0, frame, 0.75, 5.1, { w: 1.7, h: 0.05, every: 1.7, floor: 0.24, sill: 0.1 }, '#6f7b7a'), bar(S.F, 8.1, 14.6, 0.02, 4.6, 0.22, '#25282a'), bar(S.F, 7.8, 14.9, 4.6, 5.1, 0.32, '#3a4043'), ...letters(S.F, 11.35, 4.68, 0.32, 'PUBLIC PARKING', '#d6d9d7', 0.35, 4.6), bar(S.F, 6, 7.2, 0.05, 2.5, 0.24, GREY), ribbon(S, 34, frame - 1, 0.8, 4.9, 12, FRAME, GLASS, 0.24), panes(S.F, [[23, 2.2, 0.05, 2.7], [41.8, 2.2, 0.05, 2.7]], '#b4b9b8', GLASS, [1, 1], 0.28),
    sheet(S, frame, L, P.open, P.top, { w: 1.5, h: 2.9, every: 1.64, floor: 4.6, sill: 0.8 }, SILVER), sheet(S, frame, L - 3.2, 0.4, P.open, { w: 1.5, h: 4.4, every: 1.64, floor: 4.8, sill: 0.1 }, FRAME),
    ...[[P.open, 7.4], [13.2, P.top]].map(([y0, y1]) => band(N, 0, len(N), y0!, y1!, 0.3, STONE, stone)), ...[[0, 1.6], [22.6, 24.4], [26.1, 27.6], [29.3, 30.8], [32.5, len(N)]].map(([p, q]) => band(N, p!, q!, 7.4, 13.2, 0.3, STONE, { ...stone, closed: false })), ribbon(N, 1.6, 22.6, 9, 13.1, 12, FRAME, GLASS), bar(N.F, 1.6, 22.6, 7.4, 8.95, 0.16, GREY), panes(N.F, [25.25, 28.45, 31.65].map((s): Light => [s, 1.6, 7.5, 13.1]), FRAME, GLASS, [1], 0.12),
    slab(P.a0, P.b0, P.a1, P.b0 + 3.2, P.open - 0.14, P.open - 0.03, '#8a93ab'), ribbon(G, 0.1, len(G) - 0.1, 0.3, P.open - 0.3, 18, FRAME, GLASS), ribbon(Q, 0, len(Q), 0.3, P.open - 0.3, 2, FRAME, GLASS), panes(G.F, [[15, 3.6, 0.05, 2.9]], '#b4b9b8', GLASS, [1, 1, 1], 0.2), bar(G.F, 12.6, 17.4, 3.1, 3.7, 1.4, '#8b9294'), ...letters(G.F, 15, 3.24, 0.34, 'DISCOVERY TOWER', '#e3e6e4', 1.43, 4.4), ...[4, 14.2, 24.5, 34].map((s) => K.slab(P.a1 - s - 0.25, P.b0 + 0.3, P.a1 - s + 0.25, P.b0 + 0.8, 0, P.open - 0.1, STONE)),
    sheet(LINK, 0, len(LINK), P.top, 22, { w: 1.4, h: 3, every: 1.5, floor: 3.7, sill: 0.4 }, SILVER),
  ];
}
function labs(): RoofPart[] {
  const H = MD.hall, LB = MD.lab, SO = MD.south, F = K.front(LB.a0, H.a0, LB.b1), E = K.east(H.a0, 24, LB.b1), B = K.back(LB.a0, H.a0, 24), A = K.west(LB.a0, 24, LB.b1), s4 = [K.front(H.a0, SO.a1, SO.b1), K.east(SO.a1, SO.b0, SO.b1), K.back(H.a0, SO.a1, SO.b0)];
  return [
    slab(H.a0 + 0.3, H.b0 + 0.3, H.a1 - 0.3, H.b1 - 0.3, H.top, H.top + 0.5, '#8fa8a6'), ...range(17).map((i) => slab(H.a0 + 0.6 + i * 3.05, H.b0 + 0.2, H.a0 + 0.8 + i * 3.05, H.b1 - 0.1, H.top + 0.3, H.top + 0.75, WHITE)), sheet(K.front(H.a0, H.a1, H.b1), 0, 50.2, 0.6, H.top, { w: 1.6, h: 3.8, every: 1.7, floor: 4.3, sill: 0.3 }, WHITE),
    ...[F, E].flatMap((S) => [sheet(S, 0, len(S), 1, 35, { w: 1.5, h: 2.1, every: 1.65, floor: 4.25, sill: 1.2 }, GREEN), band(S, 0, len(S), 35, LB.top + 0.5, 0.12, GREEN), bar(S.F, 0, len(S), 40.8, 42.6, 0.16, '#55676a'), ...range(8).map((k) => bar(S.F, 0, len(S), 1.6 + k * 4.25, 1.75 + k * 4.25, 0.5, WHITE))]),
    band(B, 0, len(B), LB.top - 5, LB.top + 0.5, 0.12, GREEN), sheet(B, 0, len(B), 18, LB.top - 5, { w: 1.5, h: 2.1, every: 1.65, floor: 4.25, sill: 1.2 }, GREEN), band(A, 0, len(A), 0, LB.top + 0.5, 0.12, GREY, { surface: 'metal' }), ...[K.front(74, 118, 58), K.back(74, 118, 38), K.west(74, 38, 58), K.east(118, 38, 58)].map((S) => band(S, 0, len(S), LB.top, LB.plant + 0.3, 0.12, '#b0b4b1', { surface: 'metal' })), ...range(6).map((i) => slab(78 + i * 6.4, 44, 82.5 + i * 6.4, 52, LB.plant, LB.plant + 1.6, '#8b9090')),
    ...s4.flatMap((S) => { const n = Math.round(len(S) / 6.6), w = len(S) / n; return [sheet(S, 0, len(S), 0, SO.top - 1.4, { w: 1.7, h: 2.1, every: w / 3, floor: 4.3, sill: 1.3, surface: 'brick', mortar: '#80563f' }, BRICK), ...range(n + 1).map((i) => bar(S.F, Math.max(0, i * w - 0.4), Math.min(len(S), i * w + 0.4), 0, SO.top - 1.4, 0.5, '#6e6a64')), band(S, 0, len(S), SO.top - 1.4, SO.top + 0.7, 0.2, '#a19a8e')]; }),
    slab(150, 47, 160, 57, SO.top, SO.top + 4, GREY), slab(130, 50, 138, 58, SO.top, SO.top + 2.2, GREY),
  ];
}
export const laboratories = (): RoofPart[] => [...tower(), ...podium(), ...labs()];
