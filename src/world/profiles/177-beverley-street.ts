import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CHURCH, HALL as T } from './kit/baldwin-henry-plan.ts';
import { archOutline, ringStones } from './kit/stonework.ts';
import { bar, disc, houseKit, letters, nearOnly, painted, range, shrub, type Face, type P3, type Pt } from './kit/baldwin-north-pieces.ts';
import { wireFence } from './kit/baldwin-south-pieces.ts';
import { coat, line, panes, patch, type Light } from './kit/shop-walls.ts';

const BRICK = '#574539', SEAM = '#6c5a4d', SLATE = '#3f4650', LINE = '#30363e', WHITE = '#c3c4c0', GREY = '#8b8d8b', FIELD = '#80715c', PANEL = '#8b8a74', PALE = '#a3a79f', GLASS = '#3c464c', IRON = '#26282a';
const K = houseKit(CHURCH, { brick: BRICK, mortar: SEAM, frame: WHITE, sill: '#8d877c' }), { slab, hull, slates } = K, R = T.ridge, J = T.joints, F0 = T.front, B0 = T.back, W = T.top;
const mids = J.slice(1).map((q, i) => (q + J[i]!) / 2);

const roof = (): RoofPart[] => {
  const tri = (c: string, p: readonly P3[], base: readonly P3[]): RoofPart => hull(c, ...p, ...base), rows: P3[][] = [], parts: RoofPart[] = [];
  for (const k of [1, -1] as const) {
    const wall = k > 0 ? F0 : B0, body = wall - k * 0.35, tip = wall + k * 0.62, foot = wall + k * 0.1, H = R.y;
    mids.forEach((m, i) => {
      const p = J[i]!, q = J[i + 1]!, F = k > 0 ? K.front(p, q, body).F : K.back(p, q, body).F, half = (q - p) / 2, rise = H - W;
      parts.push(tri(SLATE, [[p, body, W], [q, body, W], [m, body, H], [m, R.b, H]], [[m, R.b, W - 0.05]]));
      for (const j of [-1, 1] as const) {
        const e = m + j * half, edge: P3[] = [[e, body, W], [e, foot, W], [m, tip, H + 0.06], [m, body, H]], under = (d: number): P3[] => edge.map(([a, b, y]) => [a, b, y - d]);
        parts.push(hull(SLATE, ...edge.map(([a, b, y]): P3 => [a, b, y + 0.03]), ...under(0.08)), hull(WHITE, ...under(0.085), ...under(0.13)), hull('#a9aaa6', ...[0, 0.05].flatMap((t): P3[] => [[e, foot + k * t, W - 0.02], [m, tip + k * t, H + 0.08], [e, foot + k * t, W - 0.2], [m, tip + k * t, H - 0.16]])));
        rows.push([[e, foot, W + 0.03], [m, tip, H + 0.09], [m, R.b, H + 0.01]]);
      }
      const t = (g: number): Pt[] => [[half - (half - g * 1.35), W + g * 0.42], [half + (half - g * 1.35), W + g * 0.42], [half, H - g * 0.95]].map(([s, y]): Pt => [s!, y!]), pane = t(0.62);
      parts.push(F.solid(t(0.12), -0.05, 0.05, '#9b9d99'), { ...F.solid(pane, -0.05, 0.09, WHITE), glass: GLASS, bands: [{ from: F.at3(half, 0.09, W + 0.3), to: F.at3(half, 0.09, H - 0.7), width: 3.1 }] }, ...[-0.28, 0.28].map((u) => bar(F, half + u - 0.035, half + u + 0.035, W + 0.26, W + 1.35, 0.13, WHITE, 0.05)), bar(F, half - 1.05, half + 1.05, W + 0.72, W + 0.78, 0.13, WHITE, 0.05));
    });
    J.forEach((a, i) => { const p = i ? mids[i - 1]! : a, q = i < mids.length ? mids[i]! : T.a1; parts.push(tri(SLATE, [[p, R.b, H], [q, R.b, H], [a, body, W], ...(i === mids.length ? [[T.a1, body, W] as P3] : [])], [[p, R.b, W - 0.05], [q, R.b, W - 0.05]])); rows.push(i === mids.length ? [[p, R.b, H + 0.01], [q, R.b, H + 0.01], [T.a1, body, W + 0.01], [a, body, W + 0.01]] : [[p, R.b, H + 0.01], [q, R.b, H + 0.01], [a, body, W + 0.01]]); });
  }
  const rim = (a0: number, b0: number, a1: number, b1: number, y: number, c: string): RoofPart => slab(a0, b0, a1, b1, y - 0.04, y + 0.16, c), low = T.school, link = T.link;
  return [
    ...parts, slates(rows, 0.32, LINE), rim(T.a0 - 0.08, F0 - 0.2, T.a1 + 0.05, F0 + 0.1, W, '#9b9d99'), rim(T.a0 - 0.08, B0 - 0.1, T.a1 + 0.05, B0 + 0.2, W, '#9b9d99'), rim(T.a0 - 0.08, B0, T.a0 + 0.22, F0, W, '#9b9d99'), slab(T.a0 + 0.2, B0 + 0.2, J[0]! + 0.1, F0 - 0.2, W, W + 0.05, '#5c5f61'), slab(164.6, -9, 166.8, -7.4, W, W + 0.9, '#a5a8a7'), slab(165, -12.6, 165.9, -11.7, W, W + 0.6, '#a5a8a7'),
    slab(low.a0 + 0.2, low.b + 0.2, low.a1 - 0.2, B0, low.top, low.top + 0.05, '#5c5f61'), rim(low.a0 - 0.06, low.b - 0.06, low.a1 + 0.06, low.b + 0.24, low.top, WHITE), rim(low.a1 - 0.24, low.b, low.a1 + 0.08, B0, low.top, WHITE), rim(low.a0 - 0.06, low.b, low.a0 + 0.24, link.b, low.top, WHITE), slab(link.a0 + 0.1, link.b + 0.1, 183.4, B0, link.top, link.top + 0.1, '#6a6d6e'),
    slab(183.8, -18.0, 186.2, -15.6, low.top, low.top + 1.0, '#b3b5b2'), ...nearOnly(range(6).map((i) => hull('#3a3d3f', ...disc(0, 0, 0.3, 8).flatMap(([s, y]): P3[] => [1.0, 1.03].map((v) => [184.25 + (i % 3) * 0.75 + s!, -17.35 + Math.floor(i / 3) * 1.1 + y!, low.top + v]))))),
  ];
};
const north = (): RoofPart[] => {
  const N = K.front(T.a0, T.a1, F0).F, at = (a: number): number => a - T.a0;
  const wide = mids.slice(0, 3).flatMap((m): RoofPart[] => { const s = at(m); return [panes(N, [[s - 1.5, 0.62, 2.72, 3.42], [s - 1.5, 0.62, 3.46, 4.2], [s + 1.5, 0.62, 2.72, 3.42], [s + 1.5, 0.62, 3.46, 4.2]], WHITE, '#a6a48f', [1], 0.05), panes(N, [[s, 2.34, 2.72, 4.2]], WHITE, '#a6a48f', [1, 1, 1], 0.05), bar(N, s - 1.95, s + 1.95, 2.58, 2.7, 0.12, '#9a9c98')]; });
  return [...J.slice(1, 4).map((a) => bar(N, at(a) - 0.05, at(a) + 0.05, 0, W - 0.1, 0.015, '#2f2924')), bar(N, at(J[0]!) - 0.04, at(J[0]!) + 0.04, 0, W - 0.1, 0.03, '#463a31'), ...wide, ...patch(N, [[at(175.5), at(188.8), 1.15, 1.95]], '#262f3f', 0.04), bar(N, at(175.5), at(188.8), 1.5, 1.54, 0.07, '#a9aaa8'), ...patch(N, [[at(169.4), at(169.8), 5.0, 5.3], [at(169.0), at(169.35), 3.5, 3.75]], '#b9b8b2', 0.03), ...patch(N, [[at(169.42), at(169.78), 5.18, 5.27]], '#a3403a', 0.035), slab(168.0, F0, 168.32, F0 + 0.1, 4.3, 6.7, '#1f3530'), ...nearOnly(range(6).flatMap((i) => letters(N, at(168.16), 6.3 - i * 0.36, 0.24, 'CHURCH'[i]!, '#9a8f64', 0.115, 0.26)))];
};
const west = (): RoofPart[] => {
  const s = T.stone, l = [s.a, s.b1] as const, r = [s.a, s.b0] as const, half = 5.4, eave = 8.75, m = (R.y - eave) / half, S = K.east(s.a, s.b0, s.b1), F = S.F, c = S.s(R.b), under = (y: number): number => (R.y - 0.22 - y) / m;
  const slope = (j: 1 | -1, d: number, a0: number, a1: number): P3[] => [[a0, R.b, R.y + d], [a1, R.b, R.y + d], [a1 - 0.35, R.b + j * half, eave + d], [a0, R.b + j * half, eave + d]];
  return [
    K.course([l, r], 0, s.top, 0, FIELD, 'rough-stone', '#a1947d'), ...K.rows(l, r, s.top, R.y - 0.3, 11, (y) => [Math.max(s.b0, R.b - under(y)), Math.min(s.b1, R.b + under(y))], { colour: FIELD, kind: 'rough-stone', mortar: '#a1947d', depth: 0.4 }), hull(FIELD, ...[s.a - 0.03, s.a - 1.0].flatMap((a): P3[] => [[a, s.b0, s.top - 0.2], [a, s.b1, s.top - 0.2], [a, R.b, R.y - 0.2]])),
    ...nearOnly(painted(F, range(46).map((i): Pt[] => { const u = 0.4 + ((i * 3.77) % (F.length - 0.8)), y = 0.5 + ((i * 2.31) % 8.0), q = 0.13 + (i % 4) * 0.035; return disc(u, y, q, 6).map(([p, v]): Pt => [p, y + (v - y) * 0.75]); }), '#54524c', 0.012)), ...nearOnly(painted(F, range(40).map((i): Pt[] => { const u = 0.5 + ((i * 4.31) % (F.length - 1)), y = 0.4 + ((i * 1.87) % 8.2), q = 0.14 + (i % 3) * 0.04; return disc(u, y, q, 6).map(([p, v]): Pt => [p, y + (v - y) * 0.7]); }), '#9c8f78', 0.014)),
    F.slab(c - 0.15, c + 0.15, 0, 0.36, 0.25, R.y - 0.5, WHITE), F.solid([[c - 2.85, 8.72], [c + 2.85, 8.72], [c + 2.85, 9.12], [c, 9.32], [c - 2.85, 9.12]], 0, 0.42, WHITE),
    ...([-1, 1] as const).flatMap((j) => [hull(SLATE, ...slope(j, 0, T.a1 - 0.05, s.over), ...slope(j, -0.12, T.a1 - 0.05, s.over)), slates([slope(j, 0.005, T.a1 - 0.05, s.over)], 0.32, LINE), hull('#b9bcbf', ...slope(j, -0.125, s.a - 0.1, s.over), ...slope(j, -0.2, s.a - 0.1, s.over)), hull(WHITE, ...[0, 0.08].flatMap((t): P3[] => [[s.over + t, R.b, R.y + 0.04], [s.over - 0.35 + t, R.b + j * (half + 0.05), eave + 0.04], [s.over + t, R.b, R.y - 0.42], [s.over - 0.35 + t, R.b + j * (half + 0.05), eave - 0.5]])), hull(WHITE, ...[T.a1, s.over - 0.3].flatMap((a): P3[] => [[a, R.b + j * half, eave + 0.03], [a, R.b + j * (half + 0.08), eave + 0.03], [a, R.b + j * half, eave - 0.3], [a, R.b + j * (half + 0.08), eave - 0.3]]))]),
    panes(K.front(T.a1, s.a, s.b1).F, [[0.52, 0.75, 0.4, 2.9], [0.52, 0.75, 2.95, 5.6], [0.52, 0.75, 5.65, 8.4]], WHITE, '#7f8a86', [1], 0.05), panes(K.back(T.a1, s.a, s.b0).F, [[0.52, 0.75, 0.4, 2.9], [0.52, 0.75, 2.95, 5.6], [0.52, 0.75, 5.65, 8.4]], WHITE, '#7f8a86', [1], 0.05),
  ];
};
const curtain = (F: Face, s0: number, s1: number): RoofPart[] => {
  const n = Math.round((s1 - s0) / 1.58), w = (s1 - s0) / n, top = T.school.top, c = (i: number): number => s0 + (i + 0.5) * w;
  const band = (y0: number, y1: number, colour: string): RoofPart[] => patch(F, [[s0, s1, y0, y1]], colour, 0.05), glass = (y0: number, y1: number, tint: string, pick = (_: number): boolean => true): RoofPart => panes(F, range(n).filter(pick).map((i): Light => [c(i), w - 0.12, y0, y1]), '#a9aca8', tint, [1], 0.06);
  return [
    F.slab(s0, s1, 0, 0.045, 0.6, top - 0.75, PANEL), ...band(7.75, 8.45, PANEL), glass(6.45, 7.7, PALE), glass(5.95, 6.42, '#4b565c', (i) => i % 3 !== 1), glass(5.95, 6.42, '#8d918a', (i) => i % 3 === 1), ...band(5.05, 5.9, PANEL), glass(3.75, 5.0, PALE), glass(3.2, 3.72, '#4b565c', (i) => i % 4 !== 2), glass(3.2, 3.72, '#8d918a', (i) => i % 4 === 2), ...band(1.6, 3.15, PANEL),
    ...range(n + 1).map((i) => bar(F, s0 + i * w - 0.05, s0 + i * w + 0.05, 0.6, top - 0.15, 0.16, '#b1b4b0', 0)), ...[7.73, 5.92, 5.02, 3.17].map((y) => bar(F, s0, s1, y - 0.025, y + 0.025, 0.1, '#b1b4b0', 0)), bar(F, s0, s1, 0, 0.62, 0.08, '#85837c', 0),
  ];
};
const school = (): RoofPart[] => {
  const S = T.school, P = T.porch, Q = T.tower, w = K.east(S.a1, P.b1, B0).F, e = K.west(S.a0, S.b, Q.b0).F, d = K.east(P.a1, P.b0, P.b1).F, t = K.west(Q.a0, Q.b0, Q.b1).F, c = 1.7, g = 0.08, back = K.back(S.a0, S.a1, S.b).F, E = K.west(T.a0, B0, F0).F;
  return [
    ...curtain(w, 0.3, w.length - 0.55), ...curtain(e, 0.4, e.length - 0.3), K.block4(186.6, -29.35, 187.5, -28.5, 0, 10.5, '#6d4a3a', 'brick', '#836455'), slab(186.55, -29.4, 187.55, -28.45, 10.5, 10.62, '#54453c'), slab(P.a0 + 0.1, P.b0 - 0.06, P.a1 + 0.06, P.b1 + 0.06, P.top, P.top + 0.12, '#9b9d99'),
    d.slab(0.75, 3.1, 0, 0.09, 0.05, 2.6, '#3e5560'), bar(d, 1.9, 1.95, 0.05, 2.6, 0.11, '#2c3f48'), ...patch(d, [[1.45, 1.65, 1.3, 1.6], [2.2, 2.4, 1.3, 1.6]], '#b5b5ac', 0.1), hull('#8a4433', ...[0.4, 3.45].flatMap((u): P3[] => [[P.a1, P.b1 - u, 3.85], [P.a1, P.b1 - u, 2.85], [P.a1 + 1.0, P.b1 - u, 3.0], [P.a1 + 1.0, P.b1 - u, 2.85]])), d.slab(0.3, 3.3, 0, 0.1, 4.65, 0.85, '#b9b9a8'), ...letters(d, 1.8, 5.08, 0.24, 'CHINESE', '#2a3330', 0.115, 1.6, 0.2), ...letters(d, 1.8, 4.78, 0.19, 'PRESBYTERIAN CHURCH', '#2a3330', 0.115, 2.75, 0.2), d.slab(3.25, 3.55, 0, 0.09, 1.3, 1.1, '#c1c2bc'), slab(P.a1, P.b0 + 0.6, P.a1 + 1.4, P.b1 - 0.5, 0, 0.14, '#8f8b82'),
    hull(SLATE, [Q.a0 - 0.12, Q.b0 - 0.12, Q.top], [Q.a1 + 0.12, Q.b0 - 0.12, Q.top], [Q.a0 - 0.12, Q.b1 + 0.12, Q.top], [Q.a1 + 0.12, Q.b1 + 0.12, Q.top], [(Q.a0 + Q.a1) / 2, (Q.b0 + Q.b1) / 2, Q.cap]), t.solid(archOutline(c, 0.05, 1.3, 1.75, 0.65, 6), -0.05, 0.05, '#4d3b30'), ...ringStones(t, c, 1.3, 1.75, WHITE, { deep: 0.28, out: 0.1, k: 8 }), ...[-0.93, 0.65].map((u) => t.slab(c + u, c + u + 0.28, 0, 0.1, 0, 1.75, WHITE)), panes(t, [[c, 0.6, 5.0, 6.6], [c, 0.6, 8.2, 9.6]], WHITE, GLASS),
    ...coat(E, [0, E.length, 0, 1.3], [], '#9d8f77', '#8f826c', 'stucco', 0.07), panes(E, [[1.6, 2.1, 6.2, 7.7]], WHITE, '#a3a79c', [1, 1, 1, 1], 0.05), E.slab(0.9, 2.3, 0, 0.05, 8.9, 0.6, '#2f3a36'), ...nearOnly(range(4).map((i) => bar(E, 0.95, 2.25, 8.97 + i * 0.14, 9.02 + i * 0.14, 0.08, '#46544e'))),
    panes(back, range(5).flatMap((i): Light[] => [[1.6 + i * 2.6, 1.5, 1.4, 2.9], [1.6 + i * 2.6, 1.5, 5.0, 6.6]]), WHITE, GLASS, [1, 1]), back.slab(0.1, 0.9, 0, 0.08, 0.05, 2.15, '#4a4e50'), slab(S.a0 + 0.02, S.b - 0.02, S.a0 + 0.03, S.b, 0, 0.1, BRICK), ...K.pipe({ F: E, s: (v) => v }, 13.5, 0.1, W - 0.2, '#b5b6b1', 0),
  ];
};
const entrance = (): RoofPart[] => {
  const E = T.entry, f = E.floor, m = E.mid, a0 = T.a0, a1 = E.a1, N = K.front(a0, J[0]!, F0).F, n = 8, r = (f - m) / n, stair0 = 169.1, stair1 = 173.4, CON = '#7e807c', out = K.front(a0, a1, E.b).F, edge = F0 + 1.95;
  return [
    slab(a0 + 0.02, F0 - 0.05, a1, E.b, f - 0.24, f, CON), ...range(n - 1).map((i) => slab(a1 - 0.05, F0 - 0.05, a1 + 0.3 * (i + 1), edge, 0, f - r * (i + 1), CON)), slab(stair0 - 0.05, F0 - 0.05, stair1, edge, 0, m, CON), ...K.flight(stair0, stair1, edge, m, 12, 0.28, CON, '#b3a865'),
    slab(a0 + 0.2, F0, a1 - 0.12, E.b, 0, 0.13, CON), slab(a1 - 0.12, F0, a1 + 0.02, E.b, 0, f - 0.24, '#8d8f8c'), slab(a0 + 0.02, F0, a0 + 0.2, E.b + 0.02, f - 0.24, f + 1.1, '#9a9c99'), ...[F0 + 0.1, E.b - 0.1].map((b) => slab(a0 + 0.02, b, a0 + 0.16, b + 0.14, 0, 6.6, WHITE)), slab(a0 + 0.03, F0, a0 + 0.17, E.b, 0, 0.35, '#8d8f8c'), panes(N, [[0.9, 1.1, 0.35, 2.6], [2.35, 1.5, 0.35, 2.6]], '#8d8f8c', '#5b5a4c', [1, 1], 0.05), N.slab(0.25, 3.1, 0, 0.05, 2.6, 0.6, '#54524c'), out.slab(0.1, 1.2, -0.12, 0.02, 0, 1.0, '#8d8f8c'),
    panes(N, [[1.68, 2.6, f + 0.05, 6.15]], '#a9aca8', '#4b5450', [1, 2, 2, 1], 0.06), bar(N, 0.4, 2.95, 5.62, 5.7, 0.14, '#a9aca8', 0), bar(N, 1.66, 1.71, f + 0.05, 5.62, 0.14, '#a9aca8', 0), panes(N, [[1.68, 2.85, 8.3, 8.68], [1.68, 2.85, 8.72, 9.92]], WHITE, '#8d979a', [0.5, 1.8, 0.5], 0.06),
    hull(WHITE, ...[a0 - 0.05, 168.35].flatMap((a): P3[] => [[a, F0, 8.2], [a, F0, 7.05], [a, E.b + 0.25, 7.45], [a, E.b + 0.25, 6.45]])), ...nearOnly(painted(K.front(a0 - 0.05, 168.35, E.b + 0.25).F, range(15).map((i): Pt[] => [[0.3 + i * 0.3, 6.47], [0.32 + i * 0.3, 6.47], [0.32 + i * 0.3, 7.43], [0.3 + i * 0.3, 7.43]]), '#94979a', 0.012)), slab(165.0, 0.6, 165.5, 1.1, 6.55, 6.72, '#5b5d5c'),
    ...K.fence([[a0 + 0.2, E.b - 0.05, f], [a1 - 0.02, E.b - 0.05, f], [a1 - 0.02, edge, f]], 1.05, IRON, { pitch: 0.13 }), hull(IRON, ...[0, 0.05].flatMap((t): P3[] => [[a1, edge - t, f + 1.0], [stair0 - 0.1, edge - t, m + 1.0], [a1, edge - t, f + 1.05], [stair0 - 0.1, edge - t, m + 1.05]])), ...nearOnly(range(14).map((i) => { const u = i / 14; return slab(a1 + (stair0 - a1) * u, edge - 0.03, a1 + (stair0 - a1) * u + 0.02, edge - 0.01, m, f + (m - f) * u + 1.0, IRON); })),
    ...[stair0 + 0.04, 171.3, stair1 - 0.04].flatMap((a) => [hull(IRON, ...[-0.025, 0.025].flatMap((t): P3[] => [[a + t, edge, m + 0.92], [a + t, edge + 3.1, 0.92], [a + t, edge, m + 0.97], [a + t, edge + 3.1, 0.97]])), slab(a - 0.025, edge + 3.05, a + 0.025, edge + 3.1, 0, 0.95, IRON), slab(a - 0.025, edge - 0.02, a + 0.025, edge + 0.03, m, m + 0.95, IRON)]), ...K.fence([[stair1 - 0.05, F0 + 0.1, m], [stair1 - 0.05, edge, m]], 0.95, IRON, { pitch: 0.14 }),
    K.block4(stair1 + 0.02, 1.0, stair1 + 1.9, 3.7, 0, 1.5, FIELD, 'rough-stone', '#a1947d'), slab(stair1 + 0.2, 1.2, stair1 + 1.7, 3.5, 1.42, 1.54, '#4f4a38'), ...shrub(K, stair1 + 0.9, 1.9, 0.5, 2.3, 3), ...shrub(K, stair1 + 1.1, 2.9, 0.45, 2.1, 5),
  ];
};
const yard = (): RoofPart[] => {
  const a0 = 175.6, a1 = 193.3, b1 = 6.1, b0 = -27.6, CON = '#8f918e', side = K.east(a1 - 0.02, b0, b1).F, L = side.length, at = (b: number): number => b1 - b, WOOD = '#6a5644', SLIDE = '#a03c3c';
  const hut = (p: number, q: number, u: number, v: number, walls: boolean): RoofPart[] => { const m = (u + v) / 2; return [...[p, q - 0.12].flatMap((a) => [u, v - 0.12].map((b) => slab(a, b, a + 0.12, b + 0.12, 0, 1.75, WOOD))), ...(walls ? [slab(p, u, q, u + 0.06, 0, 1.75, '#54402f'), slab(p, u, p + 0.06, v, 0, 1.75, '#54402f')] : []), ...([-1, 1] as const).map((j) => hull('#a5a8a8', ...[p - 0.25, q + 0.25].flatMap((a): P3[] => [[a, m, 2.75], [a, m + j * ((v - u) / 2 + 0.3), 1.8], [a, m, 2.68], [a, m + j * ((v - u) / 2 + 0.3), 1.73]]))), ...[p - 0.02, q + 0.02].map((a) => hull(WOOD, [a, u, 1.75], [a, v, 1.75], [a, m, 2.7], [a + 0.03, u, 1.75], [a + 0.03, v, 1.75], [a + 0.03, m, 2.7]))]; };
  return [
    slab(a0, b1 - 0.24, a1, b1, 0, 0.72, CON), slab(a1 - 0.24, b0, a1, b1 - 0.2, 0, 0.72, CON), slab(a0, 3.7, a0 + 0.24, b1 - 0.2, 0, 0.72, CON), ...wireFence(K, [[a0 + 0.1, 5.98], [a1 - 0.12, 5.98], [a1 - 0.12, b0]], 1.85, '#33363a'), slab(177, 1, 192, 5.6, 0, 0.13, '#6e6150'), slab(190.8, -26.5, 192.9, 1, 0, 0.13, '#6e6150'),
    ...patch(side, [[at(3.4), at(-10.2), 0.75, 1.8]], '#2f5f92', 0.03), ...range(4).map((i) => side.slab(at(3.4) + i * 4.5, at(3.4) + i * 4.5 + 0.05, 0, 0.05, 0.7, 1.15, IRON)), ...patch(side, [[at(-10.4), at(-12.9), 0.75, 1.8]], '#4f9a4a', 0.03), ...letters(side, at(-11.65), 1.25, 0.34, 'KIDS', '#d6c04a', 0.045, 2.0, 0.24), ...letters(side, at(-11.65), 0.9, 0.2, 'SUMMER CAMP', '#d3d5cc', 0.045, 2.1, 0.2),
    side.slab(at(-19.2), at(-22.6), 0, 0.09, 0.85, 1.75, '#23282e'), ...patch(side, [[at(-19.3), at(-22.5), 0.93, 2.52]], '#a8486a', 0.1), ...painted(side, [disc(at(-20.05), 1.75, 0.5, 12)], '#c9b04a', 0.11), ...painted(side, [disc(at(-20.05), 1.75, 0.4, 12)], '#2b2d30', 0.12), ...painted(side, [disc(at(-20.05), 1.75, 0.34, 12)], '#c9b04a', 0.13), ...letters(side, at(-21.55), 2.05, 0.22, 'PRIMARY', '#d6cbd0', 0.115, 1.5, 0.2), ...letters(side, at(-21.55), 1.7, 0.22, 'CENTRE', '#d6cbd0', 0.115, 1.5, 0.2),
    side.slab(at(-23.3), at(-26.6), 0, 0.09, 0.85, 1.75, '#23282e'), ...patch(side, [[at(-23.4), at(-26.5), 0.93, 2.52]], '#3c3f86', 0.1), ...painted(side, [[[at(-23.65), 2.3], [at(-24.75), 2.3], [at(-24.75), 1.6], [at(-24.2), 1.15], [at(-23.65), 1.6]]], '#c9b04a', 0.11), ...line(side, [[at(-23.75), 1.8], [at(-24.65), 1.8]], 0.06, '#3c3f86', 0.12), ...letters(side, at(-25.65), 2.0, 0.24, 'PREP', '#d3d5dc', 0.115, 1.4, 0.2), ...letters(side, at(-25.65), 1.65, 0.24, 'SCHOOL', '#d3d5dc', 0.115, 1.4, 0.2),
    ...hut(186.4, 188.6, 1.6, 3.6, true), ...hut(179.4, 182.8, 1.6, 3.6, false),
    ...[190.9, 192.3].flatMap((a) => [-17.6, -15.6].map((b) => slab(a, b, a + 0.14, b + 0.14, 0, 2.6, WOOD))), slab(190.9, -17.6, 192.44, -15.46, 1.35, 1.45, WOOD), slab(190.9, -17.6, 191.0, -15.46, 1.45, 2.5, '#8a6f50'), slab(192.34, -17.6, 192.44, -15.46, 1.45, 2.5, '#8a6f50'), slab(190.9, -17.6, 192.44, -17.5, 1.45, 2.5, '#8a6f50'), ...range(5).map((i): RoofPart => { const u = (k: number): P3[] => { const b = -15.5 + k * 0.75, y = 1.95 - k * 0.32; return range(6).map((j): P3 => [191.65 + 0.42 * Math.cos(j * 1.047), b, y + 0.42 * Math.sin(j * 1.047)]); }; return hull(SLIDE, ...u(i), ...u(i + 1)); }),
    ...shrub(K, 189.4, 0.6, 0.6, 0.9, 7), ...shrub(K, 184.8, 0.2, 0.55, 0.8, 8), ...shrub(K, 178.0, 0.2, 0.5, 0.8, 9), ...shrub(K, 192.2, -3.5, 0.6, 1.0, 10),
  ];
};

export default {
  osm: CHURCH.osm, name: '177 Beverley Street',
  style: 'blank', wall: BRICK, roof: SLATE, trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(165.4, F0), width: 1.5, height: 2.4, shape: 'rect' }],
  roofParts: [...roof(), ...north(), ...west(), ...school(), ...entrance(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
