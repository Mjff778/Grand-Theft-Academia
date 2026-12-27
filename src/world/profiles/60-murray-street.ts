import type { StripWindow } from '../appearance/parts/strip-windows.ts';
import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { houseKit, letters, nearOnly, painted, range, shrub, type P3, type Pt, type Side } from './kit/baldwin-north-pieces.ts';
import type { AB } from './kit/baldwin-north-plan.ts';
import { len } from './kit/elm-street-pieces.ts';
import { MS, NO_60 } from './kit/orde-murray-plan.ts';

const LIME = '#99938a', COURSE = '#8b857c', RIB = '#7a746c', PALE = '#a7a4a0', JOINT = '#8f8c83', GREEN = '#77998e', DEEP = '#40605a', PANE = '#46545a', FRAME = '#b4b2aa', STEEL = '#8d9294', LINE = '#4b5654', GRANITE = '#4d5052', ROOF = '#8f8d86', PLANT = '#b9bab6', IRON = '#2b2d2e', BLUE = '#2b4a86', WHITE = '#d6d5cf', EARTH = '#4c3b2f', CONCRETE = '#a19d93';
const K = houseKit(NO_60, { brick: LIME, mortar: COURSE, frame: FRAME, sill: COURSE, surface: 'stone' }), { slab, hull } = K, { west: W, link: L, old: O, wing: V, tower: T, corner: C, dock: D } = MS;
const ROWS = [[3.4, 5.5], [7.4, 9.5], [11.4, 13.5], [15.4, 17.5], [19.3, 21.4]] as const, LOW = [1.15, 2.1] as const;
const panes: StripWindow[] = [];

function rooms(S: Side, at: readonly number[], rows: readonly number[], w = 1.3, lights = 1, low = true): RoofPart[] {
  S = K.lift(S, 0.05);
  for (const c of at) { for (const r of rows) K.sash(S, c - w / 2, c + w / 2, ROWS[r]![0], ROWS[r]![1], { rail: 0.62, tint: PANE, ...(lights > 1 ? { lights } : {}) }); if (low) K.sash(K.lift(S, 0.1), c - w * 0.4, c + w * 0.4, ...LOW, { rail: 0, sill: false, frame: '#5b5f5d', ...(lights > 1 ? { lights } : {}) }); }
  return [];
}
function piers(S: Side, at: readonly number[], w: number, upper: readonly number[]): RoofPart[] {
  const step = at[1]! - at[0]!, g = (step - w) / 2, mids = [at[0]! - step / 2, ...at.map((c) => c + step / 2)], end = (i: number): boolean => i === 0 || i === at.length;
  return [
    ...mids.flatMap((c, i) => [K.on(S, c - (end(i) ? g * 0.5 : g * 0.72), c + (end(i) ? g * 0.5 : g * 0.72), 2.75, 9.75, 0.1, LIME), ...(end(i) ? [] : nearOnly(painted(S.F, upper.flatMap((r) => { const [y0, y1] = ROWS[r]!, s = S.s(c); return range(6).map((k): Pt[] => { const y = y0 + 0.1 + (k * (y1 - y0 - 0.1)) / 6; return [[s - g + 0.08, y], [s + g - 0.08, y], [s + g - 0.08, y + 0.07], [s - g + 0.08, y + 0.07]]; }); }), RIB, 0.012)))]),
    ...nearOnly(at.map((c) => K.on(S, c - w / 2, c + w / 2, 2.8, 3.25, 0.05, COURSE))), ...upper.map((r) => K.on(S, mids[0]! + g * 0.5, mids.at(-1)! - g * 0.5, ROWS[r]![0] - 0.16, ROWS[r]![0], 0.09, COURSE)),
  ];
}
const girdle = (path: readonly AB[], top: number, foot = true): RoofPart[] => [
  ...(foot ? [K.course(path, 0, 2.45, 0.1, LIME, 'stone', '#847e76'), K.course(path, 2.45, 2.7, 0.14, COURSE), K.course(path, 9.85, 10.05, 0.1, COURSE), K.course(path, 10.05, 10.3, 0.22, COURSE)] : []), K.course(path, top - 1.1, top - 0.95, 0.07, COURSE), K.course(path, top - 0.3, top + 0.05, 0.16, COURSE),
];
const old = (): RoofPart[] => {
  const N = K.back(O.a0, O.a1, O.b0), M = K.east(V.a1, T.b1, T.c0), t0 = K.east(T.a1, V.b0, T.b1), t1 = K.east(T.a1, T.c0, V.b1), c0 = K.east(V.a1, C.b0, V.b0), c1 = K.east(V.a1, V.b1, C.b1), n0 = K.back(O.a1, V.a1, C.b0), s1 = K.front(O.a1, V.a1, C.b1), S = K.front(O.a0, O.a1, O.b1), all = [0, 1, 2, 3, 4], three = [0, 1, 2];
  const five = range(5).map((i) => 49.6 + (i - 2) * 2.5), twelve = range(12).map((i) => T.b1 + (i + 0.5) * ((T.c0 - T.b1) / 12)), lk = K.back(L.a0, L.a1, L.b0), sl = K.front(L.a0, L.a1, L.end), nt = K.back(O.a1, T.a1, V.b0), st = K.front(O.a1, T.a1, V.b1), ne = K.east(O.a1, O.b0, C.b0), wo = K.west(O.a0, O.b0, L.b0), wm = K.west(O.a0, L.end, O.b1);
  K.sash(lk, 33.9, 35.1, ...ROWS[0], { rail: 0.62, tint: PANE });
  return [
    ...girdle([[O.a1, C.b0], [O.a1, O.b0], [O.a0, O.b0]], O.top), ...girdle([[V.a1, V.b0], [V.a1, C.b0], [O.a1, C.b0]], C.top), ...girdle([[T.a1, T.b1], [T.a1, V.b0]], T.top), ...girdle([[V.a1, T.c0], [V.a1, T.b1]], O.top), ...girdle([[T.a1, V.b1], [T.a1, T.c0]], T.top), ...girdle([[O.a1, C.b1], [V.a1, C.b1], [V.a1, V.b1]], C.top), ...girdle([[O.a0, O.b1], [O.a1, O.b1]], O.top), ...girdle([[T.a1, V.b0], [O.a1, V.b0]], T.top, false), ...girdle([[O.a1, V.b1], [T.a1, V.b1]], T.top, false),
    ...rooms(N, five, all, 1.35), ...rooms(N, [41.7, 57.5], all, 1.35), ...piers(N, five, 1.35, [2, 3, 4]), ...rooms(M, twelve, all, 1.25), ...piers(M, twelve, 1.25, [2, 3, 4]), ...rooms(t1, [(T.c0 + V.b1) / 2], all, 3.3, 3), ...rooms(t0, [(V.b0 + T.b1) / 2], [1, 2, 3, 4], 3.3, 3, false),
    ...rooms(c0, [7.7, 10.0, 12.3], three, 1.25), ...rooms(c1, [60.6, 62.9, 65.2], three, 1.25), ...rooms(n0, [62.4, 64.8], three, 1.25), ...rooms(s1, [62.4, 64.8], three, 1.25), ...rooms(S, five, all, 1.35), ...rooms(S, [41.7, 57.5], all, 1.35), ...rooms(nt, [64], [4], 1.25, 1, false), ...rooms(st, [64], [4], 1.25, 1, false),
    ...rooms(lk, [34.5, 36.6], [1, 2], 1.2, 1, false), ...rooms(sl, [34.5, 36.6], [0, 1, 2], 1.2), K.course([[L.a1, L.b0], [L.a0, L.b0]], 0, 2.1, 0.08, LIME, 'stone', '#847e76'), K.course([[L.a1, L.b0], [L.a0, L.b0]], 9.0, 9.3, 0.12, COURSE), K.course([[L.a1, L.b0], [L.a0, L.b0]], L.top - 0.25, L.top + 0.05, 0.12, COURSE), K.course([[L.a0, L.end], [L.a1, L.end]], L.top - 0.25, L.top + 0.05, 0.12, COURSE),
    ...K.pipe(lk, 32.95, 0.1, 8.9, '#a7a59c'), K.on(ne, O.b0, C.b0, 10.05, 10.3, 0.2, COURSE), K.on(wo, O.b0, L.b0, O.top - 0.3, O.top + 0.05, 0.16, COURSE), K.on(wm, L.end, O.b1, O.top - 0.3, O.top + 0.05, 0.16, COURSE), K.on(N, 57.2, 58.1, 1.0, 1.7, 0.12, '#6d6e6a'),
  ];
};
const entrance = (): RoofPart[] => {
  const S = K.lift(K.east(T.a1, V.b0, T.b1), 0), c = (V.b0 + T.b1) / 2, x = T.a1, floor = 0.72, rail = (b0: number, y0: number, b1: number, y1: number, a: number): RoofPart[] => [...[0.55, 0.95].map((h) => hull(STEEL, ...[[b0, y0], [b1, y1]].flatMap(([b, y]): P3[] => [[a - 0.022, b!, y! + h], [a + 0.022, b!, y! + h], [a - 0.022, b!, y! + h + 0.045], [a + 0.022, b!, y! + h + 0.045]]))), ...range(Math.floor(Math.abs(b1 - b0) / 1.3) + 1).map((i) => { const n = Math.floor(Math.abs(b1 - b0) / 1.3), t = i / n, b = b0 + (b1 - b0) * t, y = y0 + (y1 - y0) * t; return slab(a - 0.02, b - 0.02, a + 0.02, b + 0.02, y - 0.1, y + 0.97, STEEL); })], sign = K.lift(K.east(V.a1, C.b0, V.b0), 0.02);
  return [
    K.on(S, c - 2.15, c + 2.15, 0, 6.6, 0.16, COURSE), K.on(S, c - 2.35, c + 2.35, 6.6, 6.95, 0.34, COURSE), K.on(S, c - 1.6, c + 1.6, floor, 6.15, 0.18, '#77725f'), K.on(S, c - 1.42, c + 1.42, 3.62, 3.95, 0.24, BLUE), ...letters(S.F, S.s(c), 3.71, 0.15, 'JOSEPH AND WOLF LEBOVIC CENTRE', '#e6e9ef', 0.26, 2.5),
    ...range(3).flatMap((i) => { const b = c - 1.42 + (i * 2.84) / 3; panes.push({ left: S.F.at(S.s(b + 0.92), 0.2), right: S.F.at(S.s(b + 0.03), 0.2), y: 4.0, height: 1.95, glass: '#8b7a56' }); return [K.on(S, b + 0.03, b + 0.92, floor + 0.05, 3.55, 0.21, '#8a5c2e'), ...nearOnly([K.on(S, b + 0.16, b + 0.79, floor + 1.0, 3.3, 0.225, '#5b4a35'), K.on(S, b + 0.44, b + 0.5, floor + 0.9, floor + 1.7, 0.27, '#c4a462')])]; }),
    slab(x - 0.05, c - 2.3, x + 1.5, c + 2.3, 0, floor, CONCRETE), ...range(3).map((i) => slab(x + 1.5, c - 1.7, x + 1.5 + (3 - i) * 0.31, c + 2.3, 0, floor - (3 - i) * 0.18, '#aca89d')),
    hull(CONCRETE, ...[x + 0.35, x + 1.5].flatMap((a): P3[] => [[a, c - 2.25, 0], [a, c - 2.25, floor], [a, c - 9.6, 0], [a, c - 9.6, 0.04]])), slab(x + 1.42, c - 9.4, x + 1.56, c - 2.2, 0, 0.34, CONCRETE), ...rail(c - 2.3, floor, c - 9.4, 0.06, x + 1.49),
    K.on(S, c + 2.3, c + 3.7, 3.35, 4.1, 0.14, '#dfe2e4'), ...letters(S.F, S.s(c + 3.0), 3.78, 0.17, 'MOUNT SINAI', BLUE, 0.16, 1.2), ...letters(S.F, S.s(c + 3.0), 3.5, 0.17, 'HOSPITAL', BLUE, 0.16, 0.95), ...letters(sign.F, sign.s(V.b0 - 1.2), 3.05, 0.2, 'MURRAY STREET', '#6c675a', 0.01, 1.9),
  ];
};
const names = (): RoofPart[] => ([[K.back(O.a1, V.a1, C.b0), 63.7, 5.72, 3.4], [K.east(V.a1, V.b1, C.b1), 65.6, 13.95, 5.6], [K.front(O.a1, V.a1, C.b1), 63.6, 13.95, 4.6]] as const).flatMap(([S, c, y, w]) => [K.on(S, c - w / 2, c + w / 2, y, y + 0.34, 0.34, BLUE), ...letters(S.F, S.s(c), y + 0.36, w > 4 ? 0.21 : 0.15, 'JOSEPH AND WOLF LEBOVIC CENTRE', WHITE, 0.3, w - 0.3)]);

function glass(S: Side, s0: number, s1: number, y0: number, y1: number, every = 1.52): RoofPart[] {
  const floors = range(6).map((k) => 5.0 + (k - 1) * 4.05), lines = floors.flatMap((y) => [[y, 0.13], [y + 0.48, 0.13], [y + 1.98, 0.1]]).filter(([y]) => y! > y0 + 0.2 && y! < y1 - 0.1), n = Math.max(1, Math.round((s1 - s0) / every / 3)), w = (s1 - s0) / n;
  for (const y of floors) { const lo = Math.max(y0, y + 0.06), hi = Math.min(y1, y + 4.11); if (hi - lo > 0.3) for (const i of range(n)) panes.push({ left: S.F.at(s0 + i * w, 0.1), right: S.F.at(s0 + (i + 1) * w, 0.1), y: +lo.toFixed(2), height: +(hi - lo).toFixed(2), lights: range(Math.max(1, Math.round(w / every))).map(() => 1), glass: GREEN }); }
  return [S.F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], -0.02, 0.08, DEEP), ...lines.map(([y, h]) => S.F.solid([[s0 - 0.05, y!], [s1 + 0.05, y!], [s1 + 0.05, y! + h!], [s0 - 0.05, y! + h!]], 0, 0.27, LINE))];
}
const block = (): RoofPart[] => {
  const N = K.back(W.a0, W.glass, W.b0), F = K.back(W.glass, W.a1, W.stone), X = K.west(W.a0, W.b0, W.b1), S = K.front(W.a0, W.a1, W.b1), E = K.east(W.glass, W.b0, W.stone), top = W.top, sl = len(X), slots = [13.8, 16.5, 19.3, 24.0, 26.8, 29.6], in0 = N.s(8.4), in1 = len(N);
  for (const c of slots) panes.push({ left: F.F.at(F.s(c + 0.68), 0.13), right: F.F.at(F.s(c - 0.68), 0.13), y: 1.9, height: 3.7, glass: '#3d4648', lights: [1] }, { left: F.F.at(F.s(c + 0.68), 0.13), right: F.F.at(F.s(c - 0.68), 0.13), y: 7.4, height: 1.95, glass: '#3d4648' }, { left: F.F.at(F.s(c + 0.68), 0.13), right: F.F.at(F.s(c - 0.68), 0.13), y: 11.5, height: 2.15, glass: '#3d4648' });
  for (const [p, q, lights] of [[4.35, 7.1, [1, 1]], [1.1, 1.95, [1]]] as const) panes.push({ left: N.F.at(N.s(q), 0.12), right: N.F.at(N.s(p), 0.12), y: 0.85, height: 2.65, lights, glass: '#39444a' });
  panes.push({ left: N.F.at(N.s(4.2), 0.12), right: N.F.at(N.s(2.05), 0.12), y: 2.75, height: 0.75, lights: [1, 1], glass: '#39444a' });
  const dots = (c: number, y: number, colour: string, rows: number): RoofPart[] => nearOnly(painted(F.F, range(rows).flatMap((j) => range(5).map((i): Pt[] => { const s = F.s(c) - 0.42 + i * 0.17, v = y + j * 0.42 + i * i * 0.022; return [[s, v], [s + 0.11, v], [s + 0.11, v + 0.09], [s, v + 0.09]]; })), colour, 0.175));
  return [
    ...glass(N, in0, in1, 4.4, top), ...glass(X, 0, sl, 4.0, top), ...glass(S, 0, 7.2, 4.0, top), ...glass(F, 0, F.s(11.4), 15.6, top),
    K.on(F, 11.4, W.a1, 15.45, 15.65, 0.16, PALE), K.on(F, W.glass, W.a1, 0, 1.25, 0.1, GRANITE), K.on(F, W.glass, 11.4, 15.6, top, 0.05, PALE), ...slots.flatMap((c) => [K.on(F, c - 0.68, c + 0.68, 9.35, 11.5, 0.16, WHITE), ...dots(c, 9.6, '#8a908e', 4), ...dots(c, 3.75, '#99a19f', 4), ...([[1.8, 5.75], [7.3, 13.75]] as const).flatMap(([y0, y1]) => [K.on(F, c - 0.8, c - 0.68, y0, y1, 0.2, '#8e8b82'), K.on(F, c + 0.68, c + 0.8, y0, y1, 0.2, '#8e8b82'), K.on(F, c - 0.8, c + 0.8, y1 - 0.02, y1 + 0.1, 0.2, '#8e8b82'), K.on(F, c - 0.86, c + 0.86, y0 - 0.12, y0 + 0.02, 0.22, '#8e8b82')])]), ...nearOnly([15.2, 17.9, 25.4, 28.2].map((c) => K.on(F, c - 0.1, c + 0.1, 8.1, 8.9, 0.2, STEEL))), ...nearOnly([5.9, 10.2].map((y) => K.on(F, W.glass, W.a1, y, y + 0.03, 0.012, '#84817a'))),
    K.on(E, W.b0, W.stone, 0, top, 0.02, PALE),
    K.on(N, 1.0, W.glass, 0, 0.82, 0.13, GRANITE), K.on(N, 7.2, W.glass, 0.82, 4.4, 0.05, PALE), K.on(N, W.a0, 1.05, 0, 4.4, 0.06, '#5a6064'), ...[[2.08, 3.12], [3.14, 4.18]].flatMap(([p, q]) => [K.on(N, p!, q!, 0.04, 2.7, 0.15, STEEL), ...range(4).map((i) => K.on(N, p! + 0.14, q! - 0.14, 0.2 + i * 0.62, 0.68 + i * 0.62, 0.165, '#333e43'))]), slab(-0.3, W.b0 - 1.75, 10.2, W.b0 + 0.05, 3.9, 4.42, STEEL), slab(-0.36, W.b0 - 1.85, 10.26, W.b0 - 1.7, 4.12, 4.46, '#a6abad'), ...letters(K.lift(N, 1.85).F, N.s(1.35), 4.2, 0.15, '25 ORDE STREET', '#2e3335', 0.02, 1.4), K.on(F, 10.1, 11.7, 2.25, 2.85, 0.13, '#6f8b8a'),
    ...range(22).map((i) => { panes.push({ left: X.F.at((i * sl) / 22 + 0.12, 0.05), right: X.F.at(((i + 1) * sl) / 22 - 0.12, 0.05), y: 0.7, height: 2.75, lights: [1, 1], glass: '#364347' }); return X.F.solid([[(i * sl) / 22 - 0.09, 0], [(i * sl) / 22 + 0.09, 0], [(i * sl) / 22 + 0.09, 3.6], [(i * sl) / 22 - 0.09, 3.6]], 0, 0.2, '#6c7374'); }), K.on(X, W.b0, W.b1, 0, 0.62, 0.1, GRANITE), K.on(X, W.b0, W.b1, 3.55, 4.1, 0.24, STEEL),
    ...south(S),
    ...([[N, len(N)], [X, sl], [S, 7.2]] as const).map(([Q, l]) => Q.F.solid([[-0.1, top - 0.5], [l + 0.1, top - 0.5], [l + 0.1, top + 0.12], [-0.1, top + 0.12]], -0.3, 0.42, '#5a6361')), K.on(F, W.glass, W.a1, top - 0.35, top + 0.12, 0.34, '#5a6361'), ...screens(top),
  ];
};
const south = (S: Side): RoofPart[] => {
  const DS = K.front(D.a0, D.a1, D.b1);
  for (const [p, q, y, h] of [[10.5, 31.5, 17.0, 3.6], [22.5, 31.5, 12.6, 2.4]] as const) panes.push({ left: S.F.at(S.s(p), 0.06), right: S.F.at(S.s(q), 0.06), y, height: h, lights: range(Math.round((q - p) / 1.5)).map(() => 1), glass: GREEN }); for (const c of [11.2, 14.4, 17.6]) panes.push({ left: S.F.at(S.s(c - 0.55), 0.06), right: S.F.at(S.s(c + 0.55), 0.06), y: 7.6, height: 7.0, lights: [1], glass: '#39454a' });
  return [
    K.on(S, 7.6, W.a1, 0.02, 1.2, 0.06, GRANITE), K.on(S, 7.6, 12.3, 0, 4.0, 0.05, PALE), ...[[13.6, 17.4], [18.2, 22.0], [22.8, 26.6]].flatMap(([p, q]) => [K.on(DS, p!, q!, 1.05, 4.4, 0.05, '#6f7678'), ...nearOnly(range(6).map((i) => K.on(DS, p! + 0.05, q! - 0.05, 1.5 + i * 0.5, 1.54 + i * 0.5, 0.065, '#565d5f'))), K.on(DS, p! - 0.1, q! + 0.1, 0, 1.05, 0.3, '#4a4d4c')]), ...K.door(DS, 28.4, 29.6, 0.05, 2.4, { frame: STEEL, leaf: '#5f686b' }), slab(D.a0 - 0.6, W.b1, D.a1 + 0.3, D.b1 + 1.4, D.top - 0.4, D.top + 0.06, '#a9a69c'), K.course([[D.a0, W.b1], [D.a0, D.b1], [D.a1, D.b1]], 0, D.top - 0.4, 0.03, PALE, 'stone', JOINT),
  ];
};
const screens = (top: number): RoofPart[] => {
  const ring: readonly (readonly [AB, AB])[] = [[[3.6, 7], [3.6, 64]], [[3.6, 64], [31.6, 64]], [[31.6, 7], [31.6, 40]], [[3.6, 7], [31.6, 7]]];
  return ring.flatMap(([p, q]) => { const up = p[0] === q[0], n = Math.round((up ? q[1] - p[1] : q[0] - p[0]) / 5.2), at = (t: number): AB => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; return [
    slab(p[0] - 0.05, p[1] - 0.05, q[0] + 0.05, q[1] + 0.05, top + 1.2, top + 4.7, '#b3bab8'), ...range(n + 1).map((i) => { const [a, b] = at(i / n); return slab(a - 0.12, b - 0.12, a + 0.12, b + 0.12, top, top + 5.1, WHITE); }), slab(p[0] - 0.12, p[1] - 0.12, q[0] + 0.12, q[1] + 0.12, top + 4.7, top + 4.9, WHITE),
    ...nearOnly(range(6).map((i) => slab(p[0] - 0.08, p[1] - 0.08, q[0] + 0.08, q[1] + 0.08, top + 1.6 + i * 0.5, top + 1.64 + i * 0.5, '#8d9593'))),
  ]; });
};
const roofs = (): RoofPart[] => [
  ...[[38.6, 16, 47.4, 44, 28.6], [44.4, 57.6, 54.6, 63.6, 26.4]].map(([a, b, c, d, y]) => slab(a! - 0.15, b! - 0.15, c! + 0.15, d! + 0.15, y! - 0.25, y! + 0.06, COURSE)), ...[[52.6, 27.8, 61.6, 37], [52.6, 41.9, 61.6, 51.2]].flatMap(([a, b, c, d]) => [slab(a! - 0.05, b! - 0.05, c! + 0.05, d! + 0.05, O.top, 27.75, PLANT), ...[0.25, 0.75].map((t) => slab(a! + (c! - a!) * t - 1.1, b! + 1.2, a! + (c! - a!) * t + 1.1, d! - 1.2, 27.75, 28.1, '#6d7476')), ...nearOnly(range(5).map((i) => slab(a! - 0.08, b! - 0.08, c! + 0.08, d! + 0.08, 24.0 + i * 0.7, 24.05 + i * 0.7, '#8e9392')))]),
  ...[[14, 8.5, 31.4, 14, 26.7], [24.6, 13.8, 31.4, 33, 26.8]].map(([a, b, c, d, y]) => slab(a! - 0.04, b! - 0.04, c! + 0.04, d! + 0.04, W.top, y! + 0.05, PLANT)), slab(10, 47, 24, 57, W.top, 26.2, '#a5aaa8'), ...[13.5, 20.5].flatMap((a) => [49.5, 54.5].map((b) => slab(a - 1.7, b - 1.7, a + 1.7, b + 1.7, 26.2, 26.7, '#666e70'))), slab(34, 24, 37.4, 54, 24.6, 25.4, '#a5a9a6'),
  ...[[42, 6], [50, 8], [57, 11], [43, 50], [57, 66], [48, 68]].map(([a, b]) => slab(a! - 0.6, b! - 0.6, a! + 0.6, b! + 0.6, O.top, O.top + 0.9, PLANT)),
];
const yard = (): RoofPart[] => {
  const x = V.a1, beds = [[C.b0 + 0.3, 8.6], [T.b1 + 0.4, C.b1]] as const, rails = (l: P3, r: P3): RoofPart[] => K.fence([l, r], 1.0, IRON, { pitch: 0.16, width: 0.022 });
  return [
    ...beds.flatMap(([p, q]) => [slab(x, p, x + 2.4, q, 0, 0.42, CONCRETE), slab(x + 0.05, p + 0.16, x + 2.24, q - 0.16, 0.4, 0.5, EARTH), ...rails([x + 1.25, q - 0.2, 0.48], [x + 1.25, p + 0.2, 0.48])]),
    ...range(16).flatMap((i) => { const b = T.b1 + 1.6 + i * 2.85; return i % 3 === 1 ? [] : shrub(K, x + 1.85, b, 0.3, 0.38, 2700 + i, ['#6a6a45', '#5a4a3a', '#4f5a36']); }), slab(39, O.b0 - 1.0, O.a1, O.b0 - 0.02, 0, 0.1, '#5a6a3f'), slab(9.6, W.stone - 1.9, W.a1, W.stone - 0.1, 0, 0.1, '#5a6a3f'),
  ];
};
const parts = [...old(), ...entrance(), ...names(), ...block(), ...roofs(), ...yard()];
export default {
  osm: NO_60.osm, name: '60 Murray Street, Mount Sinai Hospital', style: 'blank', wall: LIME, roof: ROOF, trim: FRAME, glass: GREEN, surface: 'stone', mortar: '#89837a',
  doors: [{ wall: K.ab(T.a1, (V.b0 + T.b1) / 2), width: 2.8, height: 2.6, shape: 'rect' }, { wall: K.ab(3.13, W.b0), width: 2.0, height: 2.5, shape: 'rect' }],
  roofParts: [...parts, { type: 'stripWindows', windows: panes, bar: 0.07, deep: 0.05, colour: STEEL }, ...K.joinery()],
} satisfies BuildingProfile;
