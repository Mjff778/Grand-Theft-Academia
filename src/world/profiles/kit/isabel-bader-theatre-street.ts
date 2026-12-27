import type { RoofPart } from '../../appearance/profile.ts';
import { lettering, textWidth } from './lettering.ts';
import {
  BED, BLOCK, box, CANOPY, drawn, EAVE, FIN, FLOOR, GARDEN, glazed, hull, lining, LOBBY_N, onWall, PATH, PLANTER, PORCH, range, SLAB, SLATE, STAGE, STEPS, TERRACE, TOWER, TRANSOMS, bar, type Front, type Solid,
} from './isabel-bader-theatre-plan.ts';
import { nearOnly } from './near-only.ts';

export const CONCRETE = '#beb9af', CAST = '#a59f95', EDGE = '#4b4643', GLASS = '#2b3942', STEEL = '#6f716f';
const BRONZE = '#7f7260', PAVING = '#aaa196', TREAD = '#b0a596', SOIL = '#5a4a3c', LEAF = '#66703f', STRAW = '#94805c';

const roofing = (u0: number, v0: number, u1: number, v1: number, y0: number, y1: number): RoofPart[] => [box(u0 + 0.04, v0 + 0.04, u1 - 0.04, v1 - 0.04, y0, y1 - 0.01, EDGE), box(u0 + 0.2, v0 + 0.2, u1 - 0.2, v1 - 0.2, y0, y1 + 0.01, '#9d978b')];
const eave = (u0: number, v0: number, u1: number, v1: number): RoofPart[] => [box(u0, v0, u1, v1, EAVE[0], EAVE[1], CONCRETE), lining(u0, v0, u1, v1, EAVE[0]), ...roofing(u0, v0, u1, v1, EAVE[1], EAVE[1] + 0.07)];

export function streetLobby(): RoofPart[] {
  const W = onWall([BLOCK.w, LOBBY_N], [TOWER.e, LOBBY_N]), n = 6, bay = (BLOCK.w - TOWER.e) / n, h = 0.17, at = (i: number): number => TOWER.e + i * bay;
  return [
    ...glazed(W, range(n).map((i) => ({ w0: at(i) + (i ? h : 0), w1: at(i + 1) - (i < n - 1 ? h : 0), y0: SLAB[1], y1: EAVE[0], rows: TRANSOMS })), GLASS, STEEL, { bar: 0.05 }),
    ...glazed(W, range(n).map((i) => ({ w0: at(i) + h, w1: at(i + 1) - h, y0: FLOOR, y1: SLAB[0], lights: [1, 1] })), '#2a3134', BRONZE, { bar: 0.13 }),
    ...range(n - 1).flatMap((i) => [bar(W, at(i + 1) - h, at(i + 1) + h, SLAB[1], EAVE[0], 0.42, CONCRETE), bar(W, at(i + 1) - h, at(i + 1) + h, FLOOR, SLAB[0], 0.34, CONCRETE)]),
    box(TOWER.e - 0.1, LOBBY_N - 0.8, BLOCK.w + 0.1, LOBBY_N + 0.3, SLAB[0], SLAB[1], CONCRETE), lining(TOWER.e, LOBBY_N - 0.8, BLOCK.w, LOBBY_N, SLAB[0]), ...eave(TOWER.e - 0.1, LOBBY_N - 1.1, BLOCK.w + 0.1, LOBBY_N + 0.5),
    ...nearOnly([...range(n - 1).map((i) => bar(W, at(i + 1) - 0.07, at(i + 1) + 0.07, SLAB[1], SLAB[1] + 0.24, 0.47, STEEL)), ...range(n).flatMap((i) => [-0.12, 0.12].map((d) => bar(W, at(i) + bay / 2 + d - 0.02, at(i) + bay / 2 + d + 0.02, 1.2, 2.2, 0.2, '#b8b7b0', 0.12)))]),
  ];
}

export function gardenLobby(): RoofPart[] {
  const { w, s } = GARDEN, S = onWall([w, s], [STAGE.w, s]), W = onWall([w, PATH.s], [w, s]), N = drawn([PATH.e, PATH.s], [w, PATH.s]);
  const posts = [-17.5, -15.1, -12.95, -10.8], side = [11.85, 10.25, 8.85], y1 = EAVE[0], rows = [3.15, ...TRANSOMS], bar3 = { bar: 0.05 };
  const post = (u0: number, v0: number, u1: number, v1: number): RoofPart => box(u0, v0, u1, v1, 0, y1 + 0.02, CONCRETE);
  return [
    ...glazed(S, posts.map((u, i) => ({ w0: i ? u : w, w1: posts[i + 1] ?? STAGE.w, y0: 0.1, y1, rows })), GLASS, STEEL, bar3),
    ...glazed(W, [s, ...side].map((v, i) => ({ w0: i ? v : s, w1: side[i] ?? PATH.s, y0: 0.1, y1, rows })).filter((q) => q.w0 - q.w1 > 0.2), GLASS, STEEL, bar3),
    ...glazed(N, [{ w0: PATH.e, w1: w, y0: 0.1, y1, rows }], GLASS, STEEL, bar3),
    post(-17.7, s - 0.02, -17.33, s + 0.5), post(-17.35, s + 0.06, -17.18, s + 0.5),
    ...posts.slice(1).map((u) => post(u - 0.17, s + 0.06, u + 0.17, s + 0.5)), ...side.map((v) => post(w - 0.5, v - 0.17, w - 0.06, v + 0.17)),
    ...eave(w - 0.75, s - 0.2, STAGE.w + 0.05, s + 0.75), box(w - 0.75, PATH.s - 0.45, w + 0.3, s - 0.2, EAVE[0], EAVE[1], CONCRETE), lining(w - 0.75, PATH.s - 0.45, w, s - 0.2, EAVE[0]), box(w - 0.71, PATH.s - 0.41, w + 0.3, s - 0.1, EAVE[1], EAVE[1] + 0.07, EDGE),
    ...nearOnly([...posts.map((u, i) => bar(S, i ? u + 0.17 : w + 0.05, (posts[i + 1] ?? STAGE.w + 0.17) - 0.17, 3.2, 3.85, 0.05, '#8f9c8a')), ...[s, ...side].slice(0, 3).map((v, i) => bar(W, v - 0.17, side[i]! + 0.17, 3.2, 3.85, 0.05, '#8f9c8a'))]),
  ];
}

export const slot = (): RoofPart[] => [
  ...glazed(onWall([TOWER.w, LOBBY_N], [PATH.e, LOBBY_N]), [{ w0: TOWER.w, w1: PATH.e, y0: CANOPY.y1, y1: 10.45, lights: [1, 4, 0.9], rows: [5.4, 7.9] }], GLASS, STEEL, { bar: 0.07 }),
  box(PATH.e - 0.02, LOBBY_N - 0.55, TOWER.w + 0.05, LOBBY_N + 0.4, 10.4, 11.02, CONCRETE), lining(PATH.e, LOBBY_N - 0.55, TOWER.w, LOBBY_N - 0.05, 10.4), box(PATH.e, LOBBY_N - 0.51, TOWER.w + 0.05, LOBBY_N + 0.4, 11.02, 11.09, EDGE),
];

const SLATES = ['#635e55', '#726751', '#877656', '#68625b', '#8d7b5f', '#6d6562', '#565856', '#785942', '#807a65', '#736c6a', '#625850', '#7e5f51', '#767060', '#5b5d52', '#6b5c4e', '#92876f'];
const pick = (c: number, r: number): string => SLATES[(c * 7 + r * 11 + ((c * c * 3 + r * r * 5 + c * r) % 13)) % SLATES.length]!;
export function porch(): RoofPart[] {
  const { w, e, n, s, top } = SLATE, cols = 12, rows = 6, dv = (s - n) / cols, dy = top / rows, o = 0.03, g = 0.008, P = PORCH, C = CANOPY;
  const face = (W: Front, from: number, step: number, k: number, turn: number): Solid[] => range(k * rows).map((i) => {
    const c = i % k, r = Math.floor(i / k);
    return bar(W, from + c * step + g, from + (c + 1) * step - g, r * dy + g, (r + 1) * dy - g, o, pick(c + turn, r));
  });
  const west = drawn([w, n], [w, s]), east = drawn([e, s], [e, n]), north = drawn([e, n], [w, n]), front = drawn([C.e, C.n], [C.w, C.n]);
  const doors = onWall([P.e, P.n], [P.w, P.n]), side = onWall([P.w, P.n], [P.w, LOBBY_N + 0.2]), back = drawn([P.w, LOBBY_N + 0.2], [PATH.w, LOBBY_N + 0.2]);
  const title = 'THE ISABEL BADER THEATRE';
  return [
    box(w, n, e, s, 0, top, '#7f786c'),
    ...nearOnly([...face(west, n, dv, cols, 0), ...face(east, n, dv, cols, 5), ...face(north, w, e - w, 1, 3)]),
    ...nearOnly(lettering(west.F, west.s(n + 0.62), 2.27, 0.2, title, '#2f2d2c', { bold: 0.13, t: 0.02, deep: 0.02 })),
    box(C.w, C.n, C.e, C.s, C.y0, C.y1, CONCRETE), lining(C.w, C.n, C.e, C.s, C.y0), ...roofing(C.w + 0.05, C.n + 0.05, C.e - 0.05, C.s, C.y1, C.y1 + 0.05),
    ...nearOnly(lettering(front.F, front.s(C.e) + 0.95, C.y0 + 0.08, 0.17, title, '#1f2123', { bold: 0.24, t: -0.01, deep: 0.06 })),
    ...glazed(doors, [{ w0: P.e - 0.2, w1: P.e - 0.68, y0: FLOOR, y1: C.y0 }], GLASS, BRONZE, { bar: 0.05, out: 0.09 }),
    ...glazed(doors, range(3).map((i) => ({ w0: P.e - 0.68 - i * 1.02, w1: P.e - 0.68 - (i + 1) * 1.02, y0: FLOOR, y1: C.y0 })), '#2a3134', BRONZE, { bar: 0.13, out: 0.09 }),
    ...glazed(side, [{ w0: P.n, w1: LOBBY_N + 0.2, y0: FLOOR, y1: C.y0, lights: [2, 1] }], GLASS, BRONZE, { bar: 0.06, out: 0.09 }), ...glazed(back, [{ w0: P.w, w1: PATH.w, y0: 0.1, y1: C.y0 }], GLASS, BRONZE, { bar: 0.06 }),
    ...nearOnly([...range(3).map((i) => bar(doors, P.e - 0.92 - i * 1.02, P.e - 0.96 - i * 1.02, 0.95, 2.35, 0.3, '#c4c3bd', 0.19)), ...range(3).map((i) => bar(doors, P.e - 0.55 - i * 1.15, P.e - 0.75 - i * 1.15, 2.86, C.y0, 0.9, '#2b2b2b', 0.7))]),
  ];
}

export function grounds(): RoofPart[] {
  const S = STEPS, T = TERRACE, P = PLANTER, B = BED, y = FLOOR;
  const tuft = (u: number, v: number, foot: number, i: number, tall: number): Solid[] => range(3).map((k) => {
    const a = i * 2.4 + k * 2.1, lean = 0.1 + ((i + k) % 3) * 0.05, h = foot + tall * (0.65 + ((i * 11 + k * 5) % 7) * 0.08), r = 0.055, cu = u + 0.05 * Math.cos(a), cv = v + 0.05 * Math.sin(a);
    return hull([[cu - r, cv - r, foot], [cu + r, cv - r, foot], [cu, cv + r, foot], [cu + lean * Math.cos(a), cv + lean * Math.sin(a), h]], (i + k) % 3 ? LEAF : STRAW);
  });
  return [
    ...[2, 1].map((i) => box(S.w, S.n - i * S.tread, S.e, S.n - (i - 1) * S.tread + 0.15, 0, y - i * S.rise, TREAD)),
    box(S.w, S.n, S.e, LOBBY_N + 0.1, 0, y, PAVING), box(S.e - 0.1, P.s, P.e, LOBBY_N + 0.1, 0, y - 0.002, PAVING), box(P.e - 0.1, T.n - 0.05, T.e, LOBBY_N + 0.1, 0, y - 0.004, PAVING),
    box(P.w, T.wall, T.e, T.n, 0, T.top, CAST), box(T.e - 0.1, T.wall, T.e + 0.28, -14.7, 0, T.top - 0.02, CAST),
    box(P.w, P.n, P.e, P.n + 0.3, 0, P.top, CAST), box(P.w, P.s - 0.3, P.e, P.s, 0, P.top, CAST), box(P.w, P.n + 0.2, P.w + 0.3, P.s - 0.2, 0, P.top, CAST), box(P.e - 0.3, P.n + 0.2, P.e, P.s - 0.2, 0, P.top, CAST),
    box(P.w + 0.2, P.n + 0.2, P.e - 0.2, P.s - 0.2, 0.3, P.top - 0.06, SOIL), box(P.w + 0.1, T.n - 0.02, P.e - 0.1, P.n + 0.02, 0, 0.05, SOIL),
    box(B.w, B.n - 0.05, B.w + 0.25, B.s, 0, B.top, CAST), box(B.w, B.s - 0.25, B.e + 0.15, B.s, 0, B.top, CAST), box(B.w + 0.2, B.n, B.e + 0.2, B.s - 0.2, 0, B.top - 0.05, SOIL),
    box(FIN.w, FIN.n, FIN.e, FIN.s, 0, FIN.top, CONCRETE),
    ...nearOnly([
      box(P.w - 0.03, P.n + 0.32, P.w, P.n + 0.52, 0.5, 0.7, '#4a4b4a'),
      ...range(44).flatMap((i) => tuft(P.w + 0.5 + i * 0.21, P.n + 0.42 + ((i * 5) % 7) * 0.08, P.top - 0.1, i, 0.5)), ...range(62).flatMap((i) => tuft(B.w + 0.45 + ((i * 3) % 5) * 0.2, B.n + 0.3 + i * 0.225, B.top - 0.08, i, 0.5)),
    ]),
  ];
}
export const NAME = textWidth('ISABEL BADER', 1);
