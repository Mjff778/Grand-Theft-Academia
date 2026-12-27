import type { RoofPart } from '../../appearance/profile.ts';
import { bar, letters, nearOnly, range, type Side } from './baldwin-north-pieces.ts';
import type { AB } from './baldwin-north-plan.ts';
import { BLACK, BRICK, BRONZE, CREAM, K, MORTAR, PANE } from './oak-house-tower.ts';
import { panes, type Light } from './shop-walls.ts';
import { OAK } from './spadina-bloor-plan.ts';
import { number } from './spadina-bloor-signs.ts';

const { slab, on } = K, { podium: P, boxes: X, wing: W, shop: H, core: C } = OAK, HEAD = [14.1, 14.72] as const, MID = [9.0, 9.42] as const, LOW = [4.1, 4.85] as const, STEEL = '#8b8d8c', WHITED = '#b4c4c0';
const band = (path: readonly AB[], [y0, y1]: readonly [number, number], out = 0.16): RoofPart[] => [K.course(path, y0, y1, out, CREAM), K.course(path, y0 + (y1 - y0) * 0.42, y0 + (y1 - y0) * 0.56, out + 0.012, '#9d988c', undefined, undefined, { closed: false })];
const row = (S: Side, at: readonly number[], w: number, y0: number, y1: number, lights: readonly number[], deep = 0.5): RoofPart[] => [
  panes(S.F, at.map((p): Light => [S.s(p), w, y0, y1]), BRONZE, PANE, lights, 0.04), ...nearOnly(at.flatMap((p) => [bar(S.F, S.s(p) - w / 2 - 0.24, S.s(p) - w / 2, y0 - 0.3, y1 + 0.3, deep, CREAM), bar(S.F, S.s(p) - w / 2, S.s(p) + w / 2, y1 - 0.62, y1 - 0.54, 0.12, BRONZE)])),
];
function front(): RoofPart[] {
  const wall = K.front(P.a0, P.a1, P.b1), F = wall.F, n = 20, L = P.a1 - P.a0 - 0.8;
  return [
    ...X.at.flatMap(([a0, a1]) => {
      const S = K.front(a0, a1, X.b), path: AB[] = [[a0, P.b1], [a0, X.b], [a1, X.b], [a1, P.b1]], c = (i: number): number => a0 + 1.72 + i * 3.02;
      return [...band(path, HEAD), ...band(path, MID), ...band(path, LOW), ...row(S, range(3).map(c), 1.45, 9.75, 13.75, [1, 1]), ...row(S, range(3).map((i) => c(i) + 0.15), 0.8, 5.15, 8.75, [1]), slab(a0 + 0.02, P.b1, a1 - 0.02, X.b - 0.02, X.clear - 0.03, X.clear + 0.04, '#a9a69f')];
    }),
    panes(F, [204.1, 214.27].flatMap((a): Light[] => [[4.95, 8.95], [9.45, 13.6]].map(([y0, y1]) => [wall.s(a), 0.86, y0!, y1!])), BRONZE, '#2b343c', [1], 0.05),
    bar(F, 0, L, 0, X.clear, 0.03, BLACK), panes(F, range(n).flatMap((i): Light[] => { const s = ((i + 0.5) * L) / n; return [[s, L / n - 0.02, 0.12, 2.0], [s, L / n - 0.02, 3.05, 4.05]]; }), BLACK, PANE, [1], 0.05),
    ...range(n).map((i) => bar(F, (i * L) / n + 0.04, ((i + 1) * L) / n - 0.04, 0.15, 1.72, 0.09, WHITED)), panes(F, range(n).map((i): Light => [((i + 0.5) * L) / n, L / n - 0.02, 2.0, 3.05]), BLACK, PANE, [1], 0.05),
    ...([[200.9, '704'], [207.2, '706'], [219, '708']] as const).flatMap(([a, text]) => [on(wall, a - 0.62, a + 0.62, 0, 3.0, 0.14, '#c3bfb4'), on(wall, a - 0.5, a + 0.5, 0.1, 2.88, 0.16, '#59656c'), ...nearOnly([on(wall, a + 0.32, a + 0.36, 0.8, 1.9, 0.22, '#d2d2ce')]), ...number(F, wall.s(a) - 0.36, 3.08, 0.32, text, '#d9d8d2', 0.12)]),
    on(wall, P.a1 - 0.8, P.a1, 0, X.clear, 0.1, BRICK),
  ];
}
function entry(): RoofPart[] {
  const a0 = H.a1, a1 = P.a0, S = K.front(a0, a1, C.b1), L = a1 - a0, y = 4.45, edge = K.front(a0, a1, -1.1);
  return [
    bar(S.F, 0, L, 0, 13.4, 0.03, BLACK), panes(S.F, range(5).flatMap((i): Light[] => [[4.9, 9.0], [9.1, 13.3]].map(([y0, y1]) => [((i + 0.5) * L) / 5, L / 5 - 0.04, y0!, y1!])), BRONZE, PANE, [1], 0.05), ...nearOnly(range(10).map((i) => bar(S.F, ((i + 0.5) * L) / 10 - 0.06, ((i + 0.5) * L) / 10 + 0.06, 5, 18.4, 0.45, BRONZE))),
    slab(a0 + 0.02, C.b1, a1 + 0.05, -1.0, y, y + 0.5, STEEL), slab(a0 + 0.1, C.b1, a1, -1.1, y - 0.03, y + 0.02, '#b9b8b3'), ...letters(edge.F, 3.3, y + 0.55, 0.46, 'OAK HOUSE', '#e4e3df', 0.05, 3.4, 0.2),
    panes(S.F, [[1.0, 1.7, 0.1, 4.3], [5.35, 1.5, 0.1, 4.3]], BRONZE, PANE, [1, 1], 0.05), on(S, a0 + 1.95, a0 + 4.55, 0, 4.35, 0.1, '#5d5a55'), ...[0, 1].flatMap((i) => [on(S, a0 + 2.07 + i * 1.2, a0 + 3.2 + i * 1.2, 0.12, 2.55, 0.14, PANE)]), on(S, a0 + 2.07, a0 + 4.43, 2.7, 4.2, 0.14, PANE), ...nearOnly([on(S, a0 + 3.08, a0 + 3.13, 0.7, 2.1, 0.22, '#c9c9c5'), on(S, a0 + 3.33, a0 + 3.38, 0.7, 2.1, 0.22, '#c9c9c5')]), ...number(S.F, S.s(a0 + 2.9), 3.1, 0.34, '700', '#d9d8d2', 0.18),
    K.course([[a1, C.b1], [a1, P.b1]], 0, X.clear, 0.03, BRICK, 'brick', MORTAR),
  ];
}
function sides(): RoofPart[] {
  const S = K.west(W.a0, W.b0, W.b1), B = K.back(W.a0, P.a1, W.b0), N = K.east(P.a1, P.b0, P.b1), low: AB[] = [[P.a1, P.b1], [P.a1, P.b0], [W.a0, W.b0], [W.a0, W.b1], [H.a0, W.b1]], bays = range(4).map((i) => W.b0 + 2.3 + i * 3.65), lane = [180.4, 184.2, 188, 196.5, 200.3, 204.1, 212, 215.8, 219.6];
  return [
    K.course(low, P.roof - 0.1, HEAD[0], 0, BRICK, 'brick', MORTAR, { depth: 0.35 }), K.course(low, ...HEAD, 0.16, CREAM, undefined, undefined, { depth: 0.55 }), ...band(low, MID), ...band(low, [4.45, 4.85]),
    ...row(S, bays, 1.05, 9.8, 13.7, [1]), ...row(S, bays.map((b) => b + 0.2), 0.8, 5.2, 8.7, [1]), ...row(S, bays, 1.05, 0.9, 3.9, [1]), ...row(B, lane, 0.95, 5.2, 8.7, [1], 0.35), ...row(B, [181, 206.5], 1.05, 9.8, 13.7, [1], 0.35),
    on(B, 194.6, 223.6, 0, 4.4, 0.08, STEEL), ...nearOnly(range(19).map((i) => on(B, 195.5 + i * 1.5, 195.53 + i * 1.5, 0, 4.4, 0.095, '#6f7170'))), on(B, 215, 220, 0, 3.7, 0.12, '#a6a7a4'), ...nearOnly(range(12).map((i) => on(B, 215, 220, 0.3 * i + 0.25, 0.3 * i + 0.28, 0.135, '#80817e'))),
    on(B, 210.4, 211.6, 0.05, 2.3, 0.12, '#4b4f50'), slab(209.8, P.b0 - 1.3, 212.2, P.b0, 2.7, 2.85, '#6b6e6d'), on(B, 180, 183.4, 0.9, 3.8, 0.09, BLACK), panes(B.F, [[B.s(181.7), 3.2, 1, 3.7]], BRONZE, PANE, [1, 1, 1], 0.1),
    ...row(N, [-6.5, -11, -15.5, -20, -24.5, -29], 0.95, 9.8, 13.7, [1], 0.35), ...row(N, [-8.5, -13, -17.5, -22, -26.5], 0.8, 5.2, 8.7, [1], 0.35),
    ...nearOnly([[212, -12], [216, -20], [207.5 + 10, -28]].map(([a, b]) => slab(a! - 1.4, b! - 1, a! + 1.4, b! + 1, P.roof, P.roof + 1.3, '#a9a9a4'))),
  ];
}
export const base = (): RoofPart[] => [...front(), ...entry(), ...sides()];
