import type { RoofPart } from '../../appearance/profile.ts';
import { HENRY as H, NO_30 } from './baldwin-henry-plan.ts';
import { bar, houseKit, letters, nearOnly, range, shrub, type P3, type Side } from './baldwin-north-pieces.ts';
import { painted, panes, patch, type Light } from './shop-walls.ts';

export const BLOCK = '#86472f', JOINT = '#9a6a53', PALE = '#b9b9b4', GREEN = '#1f5c48', CAP = '#9c988d';
const K = houseKit(NO_30, { brick: BLOCK, mortar: JOINT, frame: PALE, sill: '#6d3b2a' }), { slab, hull, block4 } = K, B = H.block, W = H.wing, GLASS = '#4b565c';
const brick = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number): RoofPart => block4(a0, b0, a1, b1, y0, y1, BLOCK, 'brick', JOINT);
export const blockJoinery = (): RoofPart[] => K.joinery();

const ROWS = [[2.7, 4.75, 5.95], [1.6, 7.3, 8.25], [0.7, 9.9, 10.8]] as const, BAY = (B.a1 - B.a0) / 5;
const balconies = (): RoofPart[] => {
  const N = K.front(B.a0, B.a1, B.wall), F = N.F, side = (a: number): RoofPart => hull(BLOCK, ...[a, a + 0.22].flatMap((v): P3[] => [[v, B.wall - 0.05, 4.4], [v, 2.72, 4.4], [v, 2.72, 5.97], [v, 0.72, 10.82], [v, -0.2, 12.4], [v, B.wall - 0.05, 12.4]])), cap = (a: number): RoofPart => hull(CAP, ...[a - 0.02, a + 0.24].flatMap((v): P3[] => [[v, 2.76, 5.97], [v, 0.74, 10.86], [v, 2.68, 5.95], [v, 0.66, 10.8]]));
  return [
    side(B.a0), side(B.a1 - 0.22), cap(B.a0), cap(B.a1 - 0.22), brick(H.gate.a0 - 0.2, H.gate.b - 0.1, B.a1, B.wall, H.gate.y, B.top), slab(H.gate.a0, H.gate.b, B.a1 - 0.25, 2.5, H.gate.y - 0.12, H.gate.y + 0.02, '#8d8a82'),
    ...ROWS.flatMap(([b, y0, y1], i): RoofPart[] => {
      const next = ROWS[i + 1]?.[1] ?? 12.45, back = ROWS[i + 1]?.[0] ?? 0.7;
      return [
        brick(B.a0 + 0.2, b - 0.2, B.a1 - 0.2, b, y0, y1), slab(B.a0 + 0.2, B.wall - 0.05, B.a1 - 0.2, b - 0.15, y0, y0 + 0.16, '#8d8a82'), slab(B.a0 + 0.2, b - 0.24, B.a1 - 0.2, b + 0.03, y0 - 0.07, y0 + 0.02, '#4a403a'), slab(B.a0 + 0.2, b - 0.14, B.a1 - 0.2, b - 0.08, y1 + 0.12, y1 + 0.17, PALE), ...nearOnly(range(16).map((k) => slab(B.a0 + 0.8 + k * 1.2, b - 0.13, B.a0 + 0.84 + k * 1.2, b - 0.09, y1 - 0.02, y1 + 0.14, PALE))),
        ...range(4).map((k): RoofPart => { const a = B.a0 + BAY * (k + 1); return hull(BLOCK, ...[a - 0.1, a + 0.1].flatMap((v): P3[] => [[v, B.wall - 0.05, y0], [v, b - 0.1, y0], [v, b - 0.1, y1], [v, Math.min(back, b) - 0.1, next], [v, B.wall - 0.05, next]])); }),
        panes(F, range(5).flatMap((k): Light[] => [[BAY * (k + 0.5) - 0.55, 2.1, y0 + 0.75, y0 + 2.2], [BAY * (k + 0.5) + 1.05, 0.8, y0 + 0.2, y0 + 2.2]]), '#a3a49f', GLASS, [1, 1], 0.05),
      ];
    }),
    slab(B.a0 - 0.1, B.wall - 0.1, B.a1 + 0.1, 0.95, 12.45, 12.56, '#85888a'), ...nearOnly(range(40).map((k) => slab(B.a0 + k * 0.49, 0.93, B.a0 + 0.24 + k * 0.49, 0.98, 12.42, 12.58, '#a7aaab'))), ...range(9).map((k) => slab(B.a0 + 0.55 + k * 2.28, 0.52, B.a0 + 0.62 + k * 2.28, 0.59, 10.8, 12.46, PALE)), ...nearOnly([slab(338.0, 1.35, 340.2, 1.42, 6.05, 7.2, '#a99f7e'), slab(335.6, 0.6, 336.5, 0.66, 8.3, 9.6, '#b1b1ab'), slab(330, 2.2, 330.5, 2.5, 5.9, 6.3, '#4a6a3a'), slab(344.6, 1.1, 345.4, 1.4, 8.2, 8.6, '#4a6a3a')]),
  ];
};
const shops = (): RoofPart[] => {
  const F = K.front(B.a0, H.gate.a0, H.shop.b).F, G = K.front(H.gate.a0, B.a1, H.gate.b).F, g = G.length, DARK = '#2c2a28', CREAM = '#c5bd9f', left: readonly Light[] = [[0.95, 1.1, 0.75, 3.75], [4.15, 1.5, 0.75, 3.75]], DOOR: Light = [2.45, 1.1, 0.1, 2.5];
  return [
    F.slab(0.1, 5.15, 0, 0.16, 3.92, 0.68, '#a9adb0'), ...letters(F, 2.65, 4.1, 0.34, 'KEY CHANGE', '#3f4f94', 0.18, 4.4, 0.2), panes(F, left, '#c9cac6', '#59646a', [1, 1, 1], 0.07), panes(F, [[2.45, 1.9, 2.6, 3.75]], '#c9cac6', '#59646a', [1, 1, 1], 0.07), panes(F, [DOOR], '#c9cac6', '#59646a', [1], 0.1), ...nearOnly([1.35, 1.95, 2.55, 3.15].flatMap((y) => left.map(([s, w]) => bar(F, s - w / 2, s + w / 2, y - 0.02, y + 0.02, 0.12, '#c9cac6', 0)))),
    ...patch(F, [[0.5, 1.4, 2.7, 3.2]], '#3f62a0', 0.13), ...letters(F, 0.95, 2.85, 0.16, 'SAFES', '#c9cac6', 0.14, 0.75), ...patch(F, [[3.6, 4.6, 2.85, 3.3]], '#a83a34', 0.13), ...letters(F, 4.1, 2.99, 0.16, 'LOCKS', '#c9cac6', 0.14, 0.8), ...painted(F, [[[4.0, 1.9], [4.3, 1.9], [4.3, 1.55], [4.0, 1.55]]], '#c5b04a', 0.13),
    F.slab(5.25, 12.45, 0, 0.18, 3.92, 0.68, CREAM), ...letters(F, 8.0, 4.1, 0.34, 'BREAD WINNERS', '#33302a', 0.2, 3.6, 0.2), ...letters(F, 11.2, 4.03, 0.13, 'SANDWICHES + MARKET', '#33302a', 0.2, 2.2, 0.2), panes(F, [[6.55, 2.3, 0.55, 3.8], [10.8, 3.0, 0.55, 3.8]], DARK, '#8f6a3a', [1, 1], 0.07), panes(F, [[8.45, 1.2, 0.08, 2.6], [8.45, 1.2, 2.7, 3.8]], DARK, '#8f6a3a', [1], 0.09), ...nearOnly([[6.1, 3.1], [7.1, 3.2], [10.2, 3.15], [11.4, 3.1]].map(([s, y]) => bar(F, s! - 0.08, s! + 0.08, y!, y! + 0.12, 0.12, '#d9b25e', 0.08))),
    F.slab(12.45, 12.8, 0, 2.3, 0, 4.6, BLOCK), slab(B.a1 - 0.3, H.gate.b, B.a1 + 0.02, 2.6, 0, 4.42, '#8f8c84'), ...patch(G, [[0.3, g - 0.3, 0.05, 2.5]], '#1d1c1b', 0.03), ...patch(G, [[1.2, g - 0.4, 1.6, 2.45]], '#4d4a3f', 0.04), ...nearOnly([bar(G, 0.3, g - 0.3, 1.35, 1.42, 0.08, '#35322e'), slab(B.a1 - 0.33, 1.3, B.a1 - 0.29, 1.8, 2.0, 2.9, '#c0c0ba')]),
    slab(B.a0, H.shop.b, H.gate.a0 - 0.2, 9.3, 0, 0.13, '#8a857a'), slab(H.gate.a0 - 0.1, H.gate.b, B.a1 - 0.3, 9.6, 0, 0.13, '#6b6a66'), ...[[331.4, 5.6], [336.6, 5.6]].flatMap(([a, b]) => bench(a!, b!)), ...[[329.4, 7.9], [331.4, 8.0], [336.5, 8.1], [338.5, 7.9], [340.2, 8.2]].flatMap(([a, b], i) => shrub(K, a!, b!, 0.75, 0.7 + (i % 3) * 0.12, 20 + i)), ...K.fence([[341.1, 3.0, 0.05], [341.1, 8.8, 0.05]], 0.95, '#26282a', { pitch: 0.16 }), ...K.fence([[347.9, 2.8, 0.05], [347.9, 8.6, 0.05]], 0.95, '#26282a', { pitch: 0.16 }),
  ];
};
const bench = (a: number, b: number): RoofPart[] => [slab(a - 0.95, b - 0.25, a + 0.95, b + 0.25, 0.42, 0.48, '#7a5a3c'), hull('#7a5a3c', ...[a - 0.95, a + 0.95].flatMap((v): P3[] => [[v, b + 0.24, 0.55], [v, b + 0.36, 0.95], [v, b + 0.3, 0.55], [v, b + 0.42, 0.95]])), ...nearOnly([-0.8, 0.8].map((u) => slab(a + u - 0.05, b - 0.22, a + u + 0.05, b + 0.3, 0, 0.44, '#26282a')))];

const MID = -58.2, STOOPS = [[2.45, 1], [10, 2], [21.8, 2], [33.7, 2]] as const;
const henry = (): RoofPart[] => {
  const b0 = W.b0 + 0.6, b1 = W.b1 - 0.6, E = K.east(W.face, b0, b1), G = K.east(W.wall, b0, b1), S = K.east(W.set, b0, b1), both = [-1, 1] as const, at = (u: number): number => E.s(MID + u), parts: RoofPart[] = [], seg = 5, span = (b1 - b0) / 7;
  const fold = (list: readonly number[]): number[] => list.flatMap((u) => both.map((j) => j * u)).filter((u) => MID + u > b0 + 1 && MID + u < b1 - 1);
  parts.push(
    brick(W.wall - 0.1, b0, W.face, b1, 4.35, 8.75), slab(W.wall - 0.1, b0, W.face - 0.2, b1, 8.75, 10.35, '#4c4845'), brick(W.wall - 0.1, b0, W.face + 0.1, b1, 10.35, 11.85), slab(W.wall - 0.1, b0, W.face + 0.14, b1, 11.85, 11.93, '#5d4a40'), slab(W.face - 0.02, b0, W.face + 0.12, b1, 8.68, 8.8, CAP),
    panes(K.lift(E, -0.2).F, range(7).flatMap((i) => range(seg).map((k): Light => [span * i + 0.35 + (k + 0.5) * ((span - 0.7) / seg), (span - 0.7) / seg, 8.86, 10.25])), PALE, '#77848a', [1, 1], 0.06), ...range(8).map((i) => bar(E.F, Math.max(0, span * i - 0.2), Math.min(b1 - b0, span * i + 0.2), 8.8, 10.35, 0.02, PALE, -0.3)),
    panes(S.F, range(20).map((i): Light => [2 + i * ((b1 - b0 - 4) / 19), 2.0, 11.4, 12.9]), PALE, GLASS, [1, 1], 0.05), ...range(22).map((i): RoofPart => { const b = b0 + 0.1 + i * ((b1 - b0 - 0.2) / 21); return hull(i % 2 ? BLOCK : CAP, ...[b - 0.09, b + 0.09].flatMap((v): P3[] => [[W.set - 0.05, v, 11], [W.face - 0.1, v, 11], [W.face - 0.1, v, 11.95], [W.set - 0.05, v, 13.15]])); }), slab(W.set, b0, W.wall - 0.1, b1, W.low - 0.05, W.low + 0.03, '#77736b'),
  );
  for (const u of fold(range(9).map((i) => 4 + i * 3.85))) K.sash(E, MID + u - 0.82, MID + u + 0.82, 5.6, 7.55, { rail: 0.32, lights: 2 });
  for (const u of fold([5.0, 7.3, 12.9, 15.2, 18.9, 24.7, 27.2, 30.8, 36.6])) { K.sash(G, MID + u - 0.65, MID + u + 0.65, 2.55, 4.1, { rail: 0.32, lights: 2 }); K.sash(G, MID + u - 0.6, MID + u + 0.6, 0.35, 1.55, { rail: 0, lights: 2 }); }
  parts.push(...nearOnly(fold([5.95, 17.8, 29.7]).flatMap((u) => [bar(E.F, at(u) - 0.05, at(u) + 0.05, 4.4, 10.3, 0.12, '#3a2e29', 0), bar(G.F, G.s(MID + u) - 0.08, G.s(MID + u) + 0.08, 0.1, 4.35, 0.25, PALE)])));
  parts.push(slab(W.face - 0.1, MID - 2.1, W.face + 0.75, MID + 2.1, 4.6, 5.05, '#a3a097'), slab(W.face - 0.1, MID - 2.1, W.face + 0.75, MID + 2.1, 7.85, 8.1, '#a3a097'), slab(W.face - 0.1, MID - 2.02, W.face + 0.66, MID + 2.02, 5.0, 7.9, '#6d797e'), panes(K.east(W.face + 0.68, MID - 2.05, MID + 2.05).F, [[2.05, 4.0, 5.08, 5.75], [2.05, 4.0, 5.8, 7.82]], '#c4c5c0', '#7d8a90', [1, 1, 1, 1], 0.05), bar(G.F, G.s(MID) - 1.05, G.s(MID) + 1.05, 0.05, 2.6, 0.05, '#3b2f2b'), ...nearOnly([bar(G.F, G.s(MID) - 0.35, G.s(MID) + 0.05, 2.9, 3.1, 0.05, '#b9b28a'), bar(G.F, G.s(MID) - 0.15, G.s(MID) + 0.15, 3.5, 3.7, 0.12, '#33363a')]));
  for (const [u, n] of STOOPS) for (const j of both) {
    const c = MID + j * u, w = n === 2 ? 1.12 : 0.62, Y = 2.1, x0 = W.face - 0.1, tread = 0.26, steps = 12, rise = Y / steps, end = x0 + tread * (steps - 1);
    for (const d of n === 2 ? [-0.5, 0.5] : [0]) parts.push(...K.door(G, c + d - 0.46, c + d + 0.46, Y, 4.12, { frame: PALE, leaf: GREEN, knob: d < 0 ? 'r' : 'l' }));
    parts.push(slab(W.wall - 0.05, c - w, x0, c + w, 0, Y, '#8f8b82'), ...range(steps - 1).map((i) => slab(x0 - 0.05, c - w, x0 + tread * (i + 1), c + w, 0, Y - rise * (i + 1), '#8f8b82')));
    for (const e of [c - w - 0.2, c + w]) parts.push(hull(BLOCK, ...[e, e + 0.2].flatMap((v): P3[] => [[W.wall, v, 0], [end + 0.1, v, 0], [end + 0.1, v, 0.75], [x0, v, Y + 0.85], [W.wall, v, Y + 0.85]])), hull(CAP, ...[e - 0.03, e + 0.23].flatMap((v): P3[] => [[x0, v, Y + 0.84], [end + 0.14, v, 0.74], [x0, v, Y + 0.97], [end + 0.14, v, 0.87]])));
  }
  for (const u of [6.6, 16, 27.8, -6.6, -16, -27.8]) parts.push(...K.fence([[W.face + 1.7, MID + u + 2.2, 0.03], [W.face + 1.7, MID + u - 2.2, 0.03]], 1.05, PALE, { pitch: 0.15 }));
  return parts;
};
const behind = (): RoofPart[] => {
  const A = H.arm, V = K.west(W.a0, W.b0, W.b1), M = K.back(B.a0, B.a1, B.back), P = K.west(B.a0, B.back, B.wall), S = K.front(A.a0, W.a0, W.b0), N = K.back(A.a0, A.a1, A.b0), Q = K.west(A.a0, A.b0, W.b0), T = K.east(A.a1, A.b0, W.b0), rows = [1.3, 4.3, 7.3, 10.3];
  const list = (F: Side, n: number, foot = 0): Light[] => rows.slice(foot).flatMap((y) => range(n).map((i): Light => [(F.F.length / n) * (i + 0.5), 1.7, y, y + 1.55]));
  const solar = (a0: number, b0: number, a1: number, b1: number, y: number): RoofPart[] => [slab(a0, b0, a1, b1, y + 0.1, y + 0.22, '#2c3a52'), ...nearOnly(range(Math.floor((b1 - b0) / 1.7)).map((i) => slab(a0, b0 + 1.7 * (i + 1) - 0.03, a1, b0 + 1.7 * (i + 1) + 0.03, y + 0.2, y + 0.235, '#7d8894')))];
  return [
    panes(V.F, list(V, 20), PALE, GLASS, [1, 1], 0.1), panes(M.F, list(M, 4), PALE, GLASS, [1, 1], 0.1), panes(P.F, list(P, 2, 1), PALE, GLASS, [1, 1], 0.1), panes(S.F, list(S, 5), PALE, GLASS, [1, 1], 0.1), panes(N.F, list(N, 8), PALE, GLASS, [1, 1], 0.1), panes(Q.F, list(Q, 2), PALE, GLASS, [1, 1], 0.1), ...[4.0, 10.0].flatMap((y) => [bar(V.F, 0, V.F.length, y - 0.3, y + 0.18, 0.05, '#aeb0ac')]),
    hull('#8b979c', ...range(9).flatMap((i): P3[] => { const t = Math.PI / 2 + (i * Math.PI) / 8; return [0.1, 11.6].map((y) => [W.a0 + 2.1 * Math.cos(t), MID + 2.1 * Math.sin(t), y]); })), ...[0.6, 3.6, 6.6, 9.4, 11.6].map((y) => hull(PALE, ...range(9).flatMap((i): P3[] => { const t = Math.PI / 2 + (i * Math.PI) / 8; return [y, y + 0.2].map((v) => [W.a0 + 2.16 * Math.cos(t), MID + 2.16 * Math.sin(t), v]); }))),
    ...patch(T.F, rows.map((y) => [1.6, 5.4, y - 0.1, y + 2.0] as const).slice(1), '#2f2926', 0.03), ...rows.slice(1).flatMap((y) => [brick(A.a1, W.b0 - 5.5, A.a1 + 0.25, W.b0 - 1.5, y - 0.3, y + 0.65), slab(A.a1 + 0.05, W.b0 - 5.5, A.a1 + 0.12, W.b0 - 1.5, y + 0.85, y + 0.9, PALE)]),
    ...solar(329.8, -13, 338.5, -3.4, B.top), ...solar(340.2, -13, 346, -3.4, B.top), ...[[-53.5, -22], [-94, -63.5]].flatMap(([p, q]) => [...solar(349.4, p!, 351.6, q!, W.top), ...solar(354.2, p!, 356.6, q!, W.top)]), ...solar(329.5, -109.5, 344, -100.8, A.top), slab(348, -106, 354.5, -100, A.top - 0.1, A.top + 2.4, '#b3aea2'), slab(347.9, -106.1, 354.6, -99.9, A.top + 2.4, A.top + 2.52, '#7d7a73'), slab(351, -59.5, 355, -56.9, W.top - 0.1, W.top + 0.6, '#9a978e'),
    ...K.fence([[H.link.a1 - 0.1, W.b1 + 0.1, H.link.top], [H.link.a1 - 0.1, H.house.back, H.link.top]], 1.0, PALE, { pitch: 0.16 }), panes(K.east(H.link.a1, W.b1, H.house.back).F, [[1.6, 1.5, 5.2, 6.9], [1.6, 1.5, 2.0, 3.5]], PALE, GLASS, [1, 1], 0.05),
  ];
};
export const block = (): RoofPart[] => [...balconies(), ...shops(), ...henry(), ...behind()];
