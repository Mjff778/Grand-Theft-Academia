import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { bar, GLASS, houseKit, IRON, nearOnly, range, shrub, type P3, type Pt, type Side } from './kit/baldwin-north-pieces.ts';
import type { AB } from './kit/baldwin-north-plan.ts';
import { glazing } from './kit/emmanuel-college-stone.ts';
import { cutRoof } from './kit/spadina-crescent-pieces.ts';
import { KNOX as P, LAWN, NO_630 } from './kit/spadina-knox-plan.ts';
import { ASHLAR, beds, BEDS, buttress, COPPER, DIM, hoodStones, lancet, portal, rake, RUBBLE, SEAM, SLATE, SLATE_LINE, STEP, WEATHER, WORN } from './kit/spadina-knox-stone.ts';

const K = houseKit(NO_630, { brick: RUBBLE, mortar: BEDS, surface: 'rough-stone', frame: '#5b5c55', sill: ASHLAR, shade: DIM }), { slab, hull } = K, G = glazing(), N = P.nave, W = P.wing, T = P.tower, X = P.transept, H = P.house, R = N.ridge;
const YELLOW = '#998a6d', YELLOW2 = '#7f735b', FLOOR = P.floor, m = (R.y - N.eave) / (R.a - N.a0);
const slates = (...q: P3[][]): RoofPart[] => nearOnly([K.slates(q, 0.3, SLATE_LINE, { width: 0.025, out: 0.02 })]);
const ridged = (e0: P3[], ridge: P3[], e1: P3[], drop = 0.35): RoofPart[] => [hull(SLATE, ...e0, ...ridge, ...e1, ...[...e0, ...e1].map(([a, b, y]): P3 => [a, b, y - drop])), ...slates([e0[0]!, e0[1]!, ridge[1]!, ridge[0]!], [e1[0]!, e1[1]!, ridge[1]!, ridge[0]!])];
const roofs = (): RoofPart[] => {
  const e = 0.35, y = N.eave - e * m, r = 5, cone = range(9).map((i): P3 => { const t = (i * Math.PI) / 8; return [R.a - (r + 0.2) * Math.cos(t), R.b - 7 * Math.sin(t), H.deck.y - 0.15]; }), apex: P3 = [R.a, R.b, R.y], hip = (R.y - X.ridge) / m;
  return [
    ...ridged([[N.a0 - e, -2.7, y], [N.a0 - e, R.b, y]], [[R.a, -2.7, R.y], [R.a, R.b, R.y]], [[N.a1 + e, -2.7, y], [N.a1 + e, R.b, y]]), ...nearOnly([slab(R.a - 0.12, R.b, R.a + 0.12, -2.7, R.y - 0.05, R.y + 0.1, '#8e9698')]), hull(SLATE, apex, ...cone, ...cone.map(([a, b, v]): P3 => [a, b, v - 0.6])),
    ...nearOnly(cone.slice(1).map((q, i) => hull(i % 2 ? '#5f6366' : '#505457', apex, q, cone[i]!, [apex[0], apex[1], apex[2] - 0.05], [q[0], q[1], q[2] - 0.05]))),
    ...([[X.north, 1], [X.south, -1]] as const).flatMap(([a, k]) => ridged([[a - k * 0.3, X.b1 + 0.3, X.eave - 0.15], [R.a, X.b1 + 0.3, X.eave - 0.15]], [[a - k * 0.3, X.b, X.ridge], [R.a + k * (hip - 0.4), X.b, X.ridge]], [[a - k * 0.3, X.b0 - 0.3, X.eave - 0.15], [R.a, X.b0 - 0.3, X.eave - 0.15]])),
    ...ridged([[0.3, W.b1 + 0.3, W.eave - 0.2], [P.gable.a0, W.b1 + 0.3, W.eave - 0.2]], [[0.3, (W.b0 + W.b1) / 2, W.ridge], [P.gable.a0, (W.b0 + W.b1) / 2, W.ridge]], [[0.3, W.b0 - 0.3, W.eave - 0.2], [P.gable.a0, W.b0 - 0.3, W.eave - 0.2]]),
    ...cutRoof(K, { eaves: [H.a0 - 0.4, H.b0 - 0.4, H.a1 + 0.4, H.b1 + 0.3], y0: H.eave + 0.05, deck: [H.deck.a0, H.deck.b0, H.deck.a1, H.deck.b1], y1: H.deck.y }, SLATE, SLATE_LINE),
    hull('#8fa0a6', ...[-41.8, -36.4].flatMap((b): P3[] => [[R.a - 1.4, b, H.deck.y], [R.a + 1.4, b, H.deck.y], [R.a, b, H.deck.y + 1.5]])), ...nearOnly(range(9).flatMap((i) => [-1, 1].map((k) => hull('#d2d4d0', ...[0, 0.08].flatMap((d): P3[] => [[R.a + k * 1.45, -41.7 + i * 0.65 + d, H.deck.y + 0.02], [R.a, -41.7 + i * 0.65 + d, H.deck.y + 1.56], [R.a + k * 1.36, -41.7 + i * 0.65 + d, H.deck.y], [R.a, -41.7 + i * 0.65 + d, H.deck.y + 1.48]]))))),
    ...[-1, 1].flatMap((k) => [slab(R.a + k * 4.6 - 1.5, -41.0, R.a + k * 4.6 + 1.5, -38.2, H.deck.y, H.deck.y + 1.5, '#a5a69f'), ...nearOnly([slab(R.a + k * 4.6 - 1.52, -40.6, R.a + k * 4.6 + 1.52, -38.6, H.deck.y + 0.4, H.deck.y + 1.1, '#7a7c78')])]), ...K.fence([[H.deck.a0 + 0.1, -36.2, H.deck.y], [H.deck.a0 + 0.1, H.deck.b0 + 0.1, H.deck.y], [H.deck.a1 - 0.1, H.deck.b0 + 0.1, H.deck.y], [H.deck.a1 - 0.1, -36.2, H.deck.y]], 1.0, '#b9bbb6', { pitch: 1.1 }),
    ...[7.5, 21.1].flatMap((a) => { const w = 1.15, b0 = -34.3, b1 = -31.0; return [K.block4(a - w, b0, a + w, b1, 11, 22.9, YELLOW, 'brick', YELLOW2), slab(a - w - 0.12, b0 - 0.12, a + w + 0.12, b1 + 0.12, 22.9, 23.25, '#887c63'), slab(a - w - 0.08, b0 - 0.08, a + w + 0.08, b1 + 0.08, 21.9, 22.1, '#887c63'), ...nearOnly([-1, 1].flatMap((k) => range(3).map((i) => slab(k < 0 ? a - w - 0.02 : a + w, b0 + 0.35 + i * 0.95, k < 0 ? a - w : a + w + 0.02, b0 + 1.0 + i * 0.95, 18.2, 21.6, YELLOW2))))]; }),
  ];
};
const gable = (): RoofPart[] => {
  const { a0, a1 } = P.gable, S = K.front(a0, a1, N.front), F = S.F, s = (a: number): number => S.s(a), top = R.y + 0.3, reach = (y: number): readonly [number, number] => { const h = (top - y) / m; return [Math.max(a0, R.a - h), Math.min(a1, R.a + h)]; }, foot = (a: number): number => top - Math.abs(a - R.a) * m;
  for (const [c, w, sill, spring, rise, hy] of [[11.35, 1.22, 8.3, 12.0, 2.0, 12.2], [15.1, 1.18, 8.2, 13.5, 2.0, 13.8], [18.75, 1.16, 8.1, 11.9, 1.95, 12.1]] as const) G.gothic(F, s(c), w, { sill, spring, rise, lights: 3, heads: hy, frame: 0.3, kind: 'three', quoins: false });
  return [
    hull(RUBBLE, ...[N.front - 0.02, N.front - 0.6].flatMap((b): P3[] => [[a0, b, N.eave - 0.4], [a1, b, N.eave - 0.4], [a1, b, foot(a1)], [R.a, b, top], [a0, b, foot(a0)]])), ...K.rows([a0, N.front], [a1, N.front], N.eave - 0.1, top - 0.2, 24, reach, { out: 0.02 }), ...beds(F, 7.2, 15.2),
    ...rake(F, [[s(a0) - 0.1, foot(a0) - 0.05], [s(R.a), top]], 0.75), ...rake(F, [[s(R.a), top], [s(a1) + 0.1, foot(a1) - 0.05]], 0.75), F.solid([[s(R.a) - 0.75, top - 0.45], [s(R.a) + 0.75, top - 0.45], [s(R.a) + 0.42, top + 0.65], [s(R.a) - 0.42, top + 0.65]], -0.7, 0.18, WEATHER),
    ...([[11.35, 1.62, 12.0, 2.55], [15.1, 1.58, 13.5, 2.55], [18.75, 1.56, 11.9, 2.5]] as const).flatMap(([c, w, y, r]) => hoodStones(F, s(c), w, y, r, 0.72)), ...[13.65, 14.62, 15.6, 16.55].flatMap((a) => lancet(F, s(a), 0.15, 17.95, 19.35, { slats: true, frame: 0.1, hood: 0.22 })),
    ...nearOnly([bar(F, s(13.1), s(17.2), 17.45, 17.7, 0.2, WEATHER), ...[12.85, 17.4].map((a) => bar(F, s(a) - 0.24, s(a) + 0.24, 17.2, 17.8, 0.34, DIM))]), bar(F, 0, F.length, 6.75, 7.05, 0.18, WEATHER), bar(F, 0, F.length, 7.05, 8.0, 0.08, ASHLAR),
    ...turret(7.5, -1.95),
  ];
};
const ring = (a: number, b: number, r: number, y: number, n = 8): P3[] => range(n).map((i) => { const t = ((i + 0.5) * 2 * Math.PI) / n; return [a + r * Math.cos(t), b + r * Math.sin(t), y]; });
const turret = (a: number, b: number): RoofPart[] => [hull(RUBBLE, ...ring(a, b, 0.85, 0), ...ring(a, b, 0.8, 12.2)), ...([[7.2, 7.5, 0.92], [12.1, 12.4, 0.9], [15.1, 15.45, 0.92]] as const).map(([y0, y1, r]) => hull(WEATHER, ...ring(a, b, r - 0.06, y0), ...ring(a, b, r, y1))), hull('#938b80', ...ring(a, b, 0.76, 12.4), ...ring(a, b, 0.74, 17.9)), hull(WEATHER, ...ring(a, b, 0.86, 17.9), ...ring(a, b, 0.78, 18.2), ...ring(a, b, 0.3, 19.1)), ...nearOnly(range(8).map((i) => { const t = (i * Math.PI) / 4, u = 0.7; return hull(DIM, ...[13.0, 17.3].flatMap((y): P3[] => [[a + u * Math.cos(t) - 0.12 * Math.sin(t), b + u * Math.sin(t) + 0.12 * Math.cos(t), y], [a + u * Math.cos(t) + 0.12 * Math.sin(t), b + u * Math.sin(t) - 0.12 * Math.cos(t), y], [a + (u + 0.03) * Math.cos(t), b + (u + 0.03) * Math.sin(t), y]])); }))];
const porch = (): RoofPart[] => {
  const S = K.front(P.gable.a0, P.gable.a1, P.porch.b), F = S.F, s = (a: number): number => S.s(a), deep = P.porch.b - N.front, e = P.porch.edge;
  const pier = (a: number, h: number): RoofPart[] => { const c = s(a); return [bar(F, c - h, c + h, 0, 3.55, 0.42, ASHLAR, -deep), F.solid([[c - h, 3.5], [c + h, 3.5], [c + h, 6.0], [c, 6.75], [c - h, 6.0]], -deep, 0.06, ASHLAR), hull(WEATHER, ...[-1, 1].flatMap((k) => [F.at3(c + k * (h + 0.05), 0.48, 3.5), F.at3(c + k * (h + 0.05), 0.48, 3.62), F.at3(c + k * (h + 0.05), 0.05, 4.1), F.at3(c + k * (h + 0.05), 0.05, 3.5)]).map(([x, y, z]): P3 => { const o = K.ab(0, 0), p = K.ab(1, 0), q = K.ab(0, 1), dx = x - o[0], dz = z - o[1]; return [dx * (p[0] - o[0]) + dz * (p[1] - o[1]), dx * (q[0] - o[0]) + dz * (q[1] - o[1]), y]; })), ...nearOnly([-0.55, 0, 0.55].map((u) => bar(F, c + u * h - 0.1, c + u * h + 0.1, 2.0, 3.25, 0.435, DIM, 0.4)).concat([bar(F, c - 0.2, c + 0.2, 4.4, 5.7, 0.075, DIM, 0), bar(F, c - h - 0.04, c + h + 0.04, 1.35, 1.62, 0.5, WEATHER, 0)]))]; };
  const a0 = 8.45, a1 = 22.2, n = 7, tread = 0.3;
  return [
    ...portal(F, s(10.62), { half: 1.88, apex: 6.5, gable: 8.05, foot: 6.15, floor: FLOOR, deep, door: 1.1 }), ...portal(F, s(15.72), { half: 2.12, apex: 6.8, gable: 8.6, foot: 6.15, floor: FLOOR, deep, door: 1.2, twin: true }), ...portal(F, s(20.55), { half: 1.62, apex: 6.35, gable: 7.95, foot: 6.15, floor: FLOOR, deep, door: 0.98 }),
    ...pier(13.05, 0.42), ...pier(18.4, 0.42), slab(a0, N.front, a1, e, 0, FLOOR, STEP), ...K.flight(a0, a1, e, FLOOR, n, tread, STEP, WORN),
    ...[17.2, 22.05].flatMap((a) => K.fence([[a, e, FLOOR], [a, e + tread * 5, 0.39]], 0.9, IRON, { pitch: 5 })), ...[13.05, 19.05].flatMap((a) => nearOnly([hull('#b0a897', ...ring(a, e + 0.16, 0.24, FLOOR - 0.19, 8), ...ring(a, e + 0.16, 0.36, FLOOR + 0.4, 8)), hull('#6e7d3a', ...ring(a, e + 0.16, 0.36, FLOOR + 0.4, 6), ...ring(a, e + 0.16, 0.22, FLOOR + 0.66, 6)), ...range(9).map((i) => hull('#d8b03a', ...ring(a + 0.26 * Math.cos(i * 0.7), e + 0.16 + 0.26 * Math.sin(i * 0.7), 0.055, FLOOR + 0.62 + (i % 3) * 0.06, 4), ...ring(a + 0.26 * Math.cos(i * 0.7), e + 0.16 + 0.26 * Math.sin(i * 0.7), 0.03, FLOOR + 0.72 + (i % 3) * 0.06, 4)))])),
  ];
};
const foot = (path: AB[], y = 1.75, out = 0.12): RoofPart[] => [K.course(path, 0, y, out, RUBBLE, 'rough-stone', BEDS), K.course(path, y, y + 0.22, out + 0.03, WEATHER), ...nearOnly([K.course(path, 1.05, 1.3, out + 0.04, ASHLAR)])];
const band = (path: AB[], y: number, h = 0.3, out = 0.14): RoofPart => K.course(path, y, y + h, out, WEATHER);
const wing = (): RoofPart[] => {
  const S = K.front(W.a0, W.a1, W.b1), F = S.F, U = K.west(W.a0, W.b0, W.b1), c = (W.b0 + W.b1) / 2, path: AB[] = [[W.a0, W.b0], [W.a0, W.b1], [W.a1, W.b1], [W.a1, N.front]], s = (b: number): number => U.s(b);
  return [
    ...foot(path), band(path, 6.95), ...beds(F, 2, W.eave), ...beds(U.F, 2, W.eave), ...lancet(F, S.s(4.08), 0.4, 7.8, 10.2, { hood: 0.34 }), ...[3.15, 4.05, 4.95].flatMap((a) => lancet(F, S.s(a), 0.19, 3.7, 5.4, { frame: 0.12, hood: 0.2 })), K.course([[W.a0, W.b1], [W.a1, W.b1]], W.eave - 0.35, W.eave, 0.12, WEATHER),
    hull(RUBBLE, ...[W.a0 + 0.02, W.a0 + 0.55].flatMap((a): P3[] => [[a, W.b0, W.eave - 0.3], [a, W.b1, W.eave - 0.3], [a, W.b1, W.eave + 0.1], [a, c, W.ridge + 0.3], [a, W.b0, W.eave + 0.1]])), ...K.rows([W.a0, W.b0], [W.a0, W.b1], W.eave - 0.1, W.ridge + 0.1, 8, (y) => { const h = ((W.ridge + 0.3 - y) / (W.ridge + 0.2 - W.eave)) * 3.82; return [c - h, c + h]; }, { out: 0.02 }), ...rake(U.F, [[s(W.b0) - 0.1, W.eave + 0.05], [s(c), W.ridge + 0.35]], 0.6), ...rake(U.F, [[s(c), W.ridge + 0.35], [s(W.b1) + 0.1, W.eave + 0.05]], 0.6),
    ...lancet(U.F, s(c), 0.4, 7.8, 10.6, { hood: 0.34 }), ...[-0.95, 0.95].flatMap((d) => lancet(U.F, s(c + d), 0.3, 3.4, 5.4, { hood: 0.24 })), ...buttress(F, S.s(0.55), 0.5, [[9.6, 0.35], [6.6, 0.55]]), ...buttress(U.F, s(W.b1 - 0.55), 0.5, [[9.6, 0.35], [6.6, 0.55]]), ...buttress(U.F, s(W.b0 + 0.55), 0.5, [[9.6, 0.35], [6.6, 0.55]]),
  ];
};
const tower = (): RoofPart[] => {
  const c = (T.a0 + T.a1) / 2, d = (T.b0 + T.b1) / 2, whole: AB[] = [[T.a0, T.b0], [T.a0, T.b1], [T.a1, T.b1], [T.a1, T.b0], [T.a0, T.b0]], sides: [Side, number, number][] = [[K.front(T.a0, T.a1, T.b1), c, 0], [K.east(T.a1, T.b0, T.b1), d, 0], [K.back(T.a0, T.a1, T.b0), c, 15.2], [K.west(T.a0, T.b0, T.b1), d, 15.2]], out = 0.95, z = T.top + 0.12, rim: P3[] = [[T.a0 - out, T.b0 - out, z], [T.a1 + out, T.b0 - out, z], [T.a1 + out, T.b1 + out, z], [T.a0 - out, T.b1 + out, z]], tip: P3 = [c, d, T.peak];
  return [
    ...sides.flatMap(([S, mid, from]) => {
      const F = S.F, x = (v: number): number => S.s(v), L = F.length;
      return [
        ...beds(F, Math.max(2, from), T.top - 0.3), ...[-1.38, 1.38].flatMap((k) => lancet(F, x(mid + k), 0.4, 15.95, 21.2, { slats: true, frame: 0.26, hood: 0.4 })), bar(F, x(mid) - 0.24, x(mid) + 0.24, Math.max(6.9, from), 21.0, 0.13, RUBBLE), ...nearOnly([[0.5], [L / 2], [L - 0.5]].map(([q]) => F.solid([[q! - 0.42, 20.9], [q! + 0.42, 20.9], [q!, 22.0]], 0, 0.28, WEATHER))),
        ...[0.55, L - 0.55].flatMap((q) => [bar(F, q - 0.5, q + 0.5, 15.4, 20.95, 0.16, RUBBLE), ...(from ? [] : buttress(F, q, 0.52, [[14.55, 0.32], [12.2, 0.5], [9.0, 0.68], [5.3, 0.9]]))]),
        ...(from ? [] : [...[-1.4, 1.4].flatMap((k) => lancet(F, x(mid + k), 0.19, 8.95, 10.6, { frame: 0.14, hood: 0.26 })), ...[-0.95, 0, 0.95].flatMap((k) => lancet(F, x(mid + k), 0.19, 3.85, 5.15, { frame: 0.13, hood: 0.2 }))]),
      ];
    }),
    ...foot([[T.a0, N.front], [T.a0, T.b1], [T.a1, T.b1], [T.a1, T.b0], [N.a1, T.b0]], 1.95), band([[T.a0, N.front], [T.a0, T.b1], [T.a1, T.b1], [T.a1, T.b0], [N.a1, T.b0]], 6.55, 0.45, 0.12), K.course(whole, 14.95, 15.45, 0.18, WEATHER), K.course(whole, T.top - 0.5, T.top, 0.16, RUBBLE),
    hull('#4a4a45', ...rim.map(([a, b]): P3 => [a, b, z - 0.12]), ...rim.map(([a, b]): P3 => [a, b, z + 0.02])), hull(COPPER, ...rim.map(([a, b]): P3 => [a, b, z + 0.02]), ...rim.map(([a, b]): P3 => [a, b, z + 0.12]), tip), ...nearOnly([K.slates(rim.map((p, i): P3[] => [[p[0], p[1], z + 0.12], [rim[(i + 1) % 4]![0], rim[(i + 1) % 4]![1], z + 0.12], tip]), 0.52, SEAM, { dir: 'ribs', width: 0.05, out: 0.035 }), slab(c - 0.09, d - 0.09, c + 0.09, d + 0.09, T.peak - 0.1, T.peak + 0.45, SEAM), slab(c - 2.0, d - 1.3, c - 1.2, d - 0.5, 25.0, 25.95, '#6e675c')]),
  ];
};
const sides = (): RoofPart[] => {
  const line = (k: 1 | -1): RoofPart[] => {
    const S = k > 0 ? K.east(N.a1, X.b1, T.b0) : K.west(N.a0, X.b1, W.b0), a = k > 0 ? N.a1 : N.a0, V = k > 0 ? K.east(X.north, X.b0, X.b1) : K.west(X.south, X.b0, X.b1), v = k > 0 ? X.north : X.south, path: AB[] = [[a, X.b1], [a, k > 0 ? T.b0 : W.b0]], walls: AB[] = [[a, X.b1], [v, X.b1], [v, X.b0]], way = (p: AB[]): AB[] => (k > 0 ? [...p].reverse() : p), F = V.F, top = X.ridge + 0.4, half = 4.97, slopeX = (top - X.eave - 0.1) / half;
    for (const b of [-10.9, -17.0]) G.gothic(S.F, S.s(b), 1.25, { sill: 3.4, spring: 6.6, rise: 2.05, lights: 3, heads: 6.8, frame: 0.3, kind: 'three', quoins: false });
    for (const [d, w, y] of [[-2.75, 0.92, 7.2], [0, 1.08, 8.4], [2.75, 0.92, 7.2]] as const) G.gothic(F, V.s(X.b + d), w, { sill: 3.4, spring: y, rise: w * 1.7, lights: 3, heads: y + 0.15, frame: 0.26, kind: 'three', quoins: false });
    return [
      ...foot(way(path), 1.6), ...foot(k > 0 ? [[v, X.b1], [v, X.b0]] : [[v, X.b0], [v, X.b1]], 1.6), ...beds(S.F, 1.9, N.eave - 0.5), ...beds(F, 1.9, X.eave), K.course(way(path), N.eave - 0.75, N.eave - 0.3, 0.14, WEATHER), ...[-7.95, -13.95, -20.0].flatMap((b) => buttress(S.F, S.s(b), 0.42, [[8.2, 0.4], [5.2, 0.7]])), ...[-10.9, -17.0].flatMap((b) => hoodStones(S.F, S.s(b), 1.65, 6.6, 2.6, 0.4)),
      ...([[-2.75, 1.27, 7.2, 1.95], [0, 1.43, 8.4, 2.2], [2.75, 1.27, 7.2, 1.95]] as const).flatMap(([d, w, y, r]) => hoodStones(F, V.s(X.b + d), w, y, r, 0.42)), hull(RUBBLE, ...[v - k * 0.02, v - k * 0.55].flatMap((p): P3[] => [[p, X.b0, X.eave - 0.3], [p, X.b1, X.eave - 0.3], [p, X.b1, X.eave + 0.1], [p, X.b, top], [p, X.b0, X.eave + 0.1]])),
      ...K.rows(k > 0 ? [v, X.b1] : [v, X.b0], k > 0 ? [v, X.b0] : [v, X.b1], X.eave - 0.1, top - 0.2, 10, (y) => { const h = Math.min(half, (top - y) / slopeX); return [X.b - h, X.b + h]; }, { out: 0.02 }), ...rake(F, [[-0.1, X.eave + 0.05], [F.length / 2, top]], 0.6), ...rake(F, [[F.length / 2, top], [F.length + 0.1, X.eave + 0.05]], 0.6), ...lancet(F, F.length / 2, 0.2, 12.3, 13.7, { hood: 0.24 }), ...[0.5, F.length - 0.5].flatMap((q) => buttress(F, q, 0.46, [[8.8, 0.4], [5.2, 0.7]])),
      ...K.pipe(S, X.b1 + 0.75, 0.2, N.eave - 0.3, '#5d6362'),
    ];
  };
  return [...line(1), ...line(-1)];
};
const house = (): RoofPart[] => {
  const B = K.back(H.a0, H.a1, H.b0), S = K.west(H.a0, H.b0, H.b1), E = K.east(H.a1, H.b0, H.b1), path: AB[] = [[H.a1, H.b1], [H.a1, H.b0], [H.a0, H.b0], [H.a0, H.b1]], cols = [0.8, 4.0, 7.2, 12.4, 15.6, 18.8, 23.8, 27.0, 29.8], sash = { frame: '#3f4a45' }, arcs: RoofPart[] = [];
  const row = (V: Side, at: number, paired: boolean): void => {
    arcs.push(...K.arched(V, at, 1.35, 0.95, 1.95, { ring: YELLOW2, frame: '#3f4a45' }));
    for (const d of paired ? [-0.52, 0.52] : [0]) { K.sash(V, at + d - 0.42, at + d + 0.42, 5.2, 7.0, { ...sash, lintel: ASHLAR }); K.sash(V, at + d - 0.42, at + d + 0.42, 8.9, 10.5, { ...sash, lintel: ASHLAR }); }
  };
  cols.forEach((a, i) => row(B, a, i % 3 !== 1)); for (const b of [-34.0, -38.6, -43.2]) row(S, b, true); for (const b of [-33.4, -37.6, -42.0, -46.4, -49.6]) row(E, b, true); for (const d of [-0.52, 0.52]) { K.sash(S, -48.6 + d - 0.42, -48.6 + d + 0.42, 5.4, 7.0, sash); K.sash(S, -48.6 + d - 0.42, -48.6 + d + 0.42, 8.9, 10.5, sash); }
  const bay: AB[] = [[H.a0, -50.6], [H.a0 - 1.1, -49.7], [H.a0 - 1.1, -47.5], [H.a0, -46.6]];
  return [
    K.course(path, 0, H.eave - 0.02, 0.05, YELLOW, 'brick', YELLOW2), K.course(path, 0, 0.8, 0.12, RUBBLE, 'rough-stone', BEDS), ...nearOnly([K.course(path, 4.2, 4.42, 0.1, ASHLAR), K.course(path, 7.95, 8.1, 0.09, ASHLAR)]), K.course(path, H.eave - 0.4, H.eave + 0.02, 0.16, YELLOW2), ...arcs,
    ...[9.9, 21.3].flatMap((a) => [K.block4(a - 0.55, H.b0 - 0.14, a + 0.55, H.b0 + 0.45, 0, 15.8, YELLOW, 'brick', YELLOW2), slab(a - 0.65, H.b0 - 0.24, a + 0.65, H.b0 + 0.55, 15.8, 16.05, '#887c63'), hull(YELLOW, ...[H.b0 - 0.06, H.b0 + 0.3].flatMap((b): P3[] => [[a - 1.5, b, H.eave], [a + 1.5, b, H.eave], [a, b, H.eave + 2.2]]))]), ...K.pipe(B, 14.0, 0.2, H.eave - 0.3, '#57503f'), ...K.pipe(B, 25.4, 0.2, H.eave - 0.3, '#57503f'), ...K.door(B, 13.5, 14.6, 0.1, 2.5, { frame: '#5a4a38', leaf: '#4c3b2c', light: 0.35 }),
    hull(YELLOW, ...bay.flatMap(([a, b]): P3[] => [[a, b, 0], [a, b, 3.9]])), K.course(bay, 0, 0.8, 0.06, RUBBLE, 'rough-stone', BEDS), ...bay.slice(1).flatMap((q, i) => { const V = K.side(bay[i]!, q); K.sash({ F: V.F, s: (x) => x }, 0.25, V.F.length - 0.25, 1.4, 3.4, sash); return []; }), hull(SLATE, ...bay.flatMap(([a, b]): P3[] => [[a - 0.16, b, 3.9], [a - 0.16, b, 4.0]]), [H.a0, -50.0, 4.75], [H.a0, -47.2, 4.75]),
    ...[-1, 1].flatMap((k) => { const a = k > 0 ? H.a1 : H.a0; return [K.block4(a - (k > 0 ? 0.6 : -0.02), -41.2, a + (k > 0 ? 0.02 : 0.6), -39.9, H.eave - 1, 16.6, YELLOW, 'brick', YELLOW2), slab(a - 0.68, -41.3, a + 0.68, -39.8, 16.6, 16.85, '#887c63')]; }),
  ];
};
const lawn = (): RoofPart[] => {
  const [ca, cb] = LAWN.cross, [sa, sb] = LAWN.sign, F = K.front(ca - 1, ca + 1, cb).F, sign = (a0: number, b0: number, a1: number, b1: number): RoofPart => hull('#c9c8c2', ...[0.12, 1.25].flatMap((y): P3[] => [[a0, b0, y], [a1, b1, y], [a0, b0 - 0.16, y], [a1, b1 - 0.16, y]]));
  return [
    ...[[ca, cb, 0.68, 0.68], [sa, sb, 1.38, 0.78], ...LAWN.benches.map(([a, b]) => [a, b, 0.98, 0.53])].map(([a, b, u, v]) => slab(a! - u!, b! - v!, a! + u!, b! + v!, 0, 0.115, '#6f6a5a')), slab(ca - 0.42, cb - 0.3, ca + 0.42, cb + 0.3, 0.11, 0.5, WEATHER), F.solid([[0.8, 0.5], [1.2, 0.5], [1.13, 2.5], [0.87, 2.5]], -0.12, 0.12, ASHLAR), bar(F, 0.55, 1.45, 1.85, 2.08, 0.11, ASHLAR, -0.11), ...nearOnly(range(12).map((i) => { const t = (i * Math.PI) / 6, u = ((i + 1) * Math.PI) / 6, q = (r: number, v: number): Pt => [1 + r * Math.cos(v), 1.96 + r * Math.sin(v)]; return F.solid([q(0.27, t), q(0.27, u), q(0.37, u), q(0.37, t)], -0.07, 0.07, ASHLAR); })),
    sign(sa - 1.2, sb + 0.45, sa, sb - 0.2), sign(sa, sb - 0.2, sa + 1.2, sb + 0.45), ...LAWN.benches.flatMap(([a, b]) => [slab(a - 0.8, b - 0.25, a + 0.8, b + 0.25, 0.42, 0.54, '#b3ada0'), ...[-0.55, 0.55].map((d) => slab(a + d - 0.1, b - 0.2, a + d + 0.1, b + 0.2, 0.1, 0.42, '#a49e91'))]),
    ...[1.6, 3.4, 5.4].flatMap((a, i) => shrub(K, a, 1.0, 0.55, 0.75, 6301 + i)), ...[25.2, 26.9, 28.6].flatMap((a, i) => shrub(K, a, 1.1, 0.5, 0.7, 6311 + i)),
  ];
};

export default {
  osm: NO_630.osm, name: 'Knox Presbyterian Church',
  style: 'blank', wall: RUBBLE, roof: SLATE, trim: ASHLAR, glass: GLASS, surface: 'rough-stone', mortar: BEDS,
  doors: ([[10.62, 1.1], [15.72, 1.2], [20.55, 0.98]] as const).map(([a, w]) => ({ wall: K.ab(a, N.front), width: 2 * w, height: 3.7, shape: 'rect' as const })),
  roofParts: [...roofs(), ...gable(), ...porch(), ...wing(), ...tower(), ...sides(), ...house(), ...lawn(), ...G.all(), ...K.joinery()],
} satisfies BuildingProfile;
