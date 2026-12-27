import type { RoofPart } from '../../appearance/profile.ts';
import { carved, crown, cuts, dots } from './baldwin-north-gables.ts';
import { bar, disc, GLASS, IRON, LINING, nearOnly, painted, range, shrub, stroke, type P3, type Side } from './baldwin-north-pieces.ts';
import { dustbin } from './baldwin-south-pieces.ts';
import { scrolled } from './beverley-south-pieces.ts';
import { bayEaves, canted, pent } from './cecil-south-row.ts';
import { deck, pickets } from './spadina-willcocks-bays.ts';
import { framed, rearGable, terraceHouse } from './oxford-row.ts';
import { archway } from './ross-gables.ts';
import { number } from './spadina-bloor-signs.ts';
import { ringStones } from './stonework.ts';
import { BAY_13, OXFORD as O } from './west-edge-plan.ts';

const STEP = '#a39d92', WORN = '#b2ada2', LAWN = '#5d6938', EARTH = '#4a4036';

const B17 = '#75563f', M17 = '#9a8672', BROWN = '#3a2c25', SAND = '#a08a72';
export function no17(): RoofPart[] {
  const T = terraceHouse('n17', { brick: B17, mortar: M17, frame: BROWN, sill: '#6a4d3a', tiles: '#47484a', line: '#38393b', board: BROWN, gutter: BROWN, soffit: '#6f665e' }), { K, F, a0, a1 } = T, b = 2.4, floor = 0.55, deckY = 3.42, top = 3.9;
  const A = K.front(a0, a1, b), arches = [{ p: -5.43, q: -3.72, spring: 2.48, rise: 0.84 }, { p: -3.4, q: -0.68, spring: 2.24, rise: 1.09 }] as const, n = 9, y0 = 2.2, h = (deckY - y0) / n;
  const gap = (g: (typeof arches)[number], y: number): number => { const t = (y - g.spring) / g.rise; return t <= 0 ? 1 : t >= 1 ? 0 : Math.sqrt(1 - t * t); };
  const wall = (y: number, high: number): RoofPart[] => { const cut = arches.map((g) => { const c = (g.p + g.q) / 2, w = ((g.q - g.p) / 2) * gap(g, y); return [c - w, c + w] as const; }), ends = [a0 + 0.05, cut[0]![0], cut[0]![1], cut[1]![0], cut[1]![1], a1]; return [0, 2, 4].filter((i) => ends[i + 1]! - ends[i]! > 0.04).map((i) => K.course([[ends[i]!, b], [ends[i + 1]!, b]], y, y + high, 0, B17, 'brick', M17, { depth: 0.34 })); };
  const arcade = (): RoofPart[] => [
    ...wall(0, y0), ...range(n).flatMap((i) => wall(y0 + h * i, h)), ...arches.flatMap((g) => { const s = A.s((g.p + g.q) / 2), w = g.q - g.p; return [...archway(A.F, A.s(g.p), A.s(g.q), g.spring, deckY + 0.02, '#6b4d39', -0.33, -0.012), ...nearOnly(ringStones(A.F, s, w, g.spring, '#7f5b43', { deep: 0.24, out: 0.02, k: 13, rise: g.rise, t0: -0.02 }))]; }),
    ...[a0 + 0.05, a1 - 0.34].flatMap((a) => [K.block4(a, 0, a + 0.34, 0.45, 0, 2.6, B17, 'brick', M17), K.block4(a, 0, a + 0.34, b - 0.3, 2.6, deckY, B17, 'brick', M17)]),
    K.slab(a0 + 0.05, 0, a1, b, deckY - 0.1, deckY, '#6e675f'), K.course([[a0 + 0.05, 0], [a0 + 0.05, b], [a1, b], [a1, 0]], deckY, top, 0, B17, 'brick', M17, { depth: 0.2 }), K.course([[a0 + 0.05, 0], [a0 + 0.05, b], [a1, b], [a1, 0]], top - 0.05, top + 0.04, 0.05, '#5c4638', undefined, undefined, { depth: 0.3 }),
    ...K.fence([[a0 + 0.12, 0.05, top + 0.04], [a0 + 0.12, b - 0.08, top + 0.04], [a1 - 0.08, b - 0.08, top + 0.04], [a1 - 0.08, 0.05, top + 0.04]], 0.84, IRON, { pitch: 0.12 }), K.slab(a0 + 0.05, 0, a1, b, 0, floor, '#8f897e'), K.on(A, a0 + 0.1, a1, floor - 0.06, floor + 0.02, 0.05, '#a19a8e'), K.on(A, -2.95, -1.5, 0.12, 0.42, 0.012, GLASS),
    ...K.fence([[-3.5, b - 0.2, floor], [-0.7, b - 0.2, floor]], 0.95, IRON, { pitch: 0.11 }), ...T.steps(-5.35, -3.95, b, floor, 3, STEP, WORN), ...[-5.38, -3.92].flatMap((a) => K.fence([[a, b, floor], [a, b + 0.65, 0.18]], 0.85, IRON, { pitch: 0.13 })),
  ];
  const ladder = (a: number): RoofPart[] => { const s = A.s(a); return nearOnly([...[-0.13, 0.13].map((d) => bar(A.F, s + d - 0.02, s + d + 0.02, 0.1, 3.35, 0.09, '#7a6850', 0.05)), ...range(11).map((i) => bar(A.F, s - 0.2, s + 0.2, 0.4 + i * 0.27, 0.44 + i * 0.27, 0.1, '#7a6850', 0.05))]); };
  K.sash(F, -3.18, -1.19, 4.73, 6.3, { lights: 2, rail: 0 }); K.sash(F, -3.4, -1.21, 1.55, 3.14, { lights: 2, rail: 0.24 }); K.sash(T.K.back(-5.4, -1.1, O.wing.n17[2]), -4.4, -2.9, 3.9, 5.3, { lights: 2, rail: 0, frame: '#c5c4bf' });
  return [
    ...T.top(), ...arcade(), ...ladder(-3.56), ...ladder(-0.45), K.on(F, -3.45, -1.16, 1.1, 1.5, 0.03, SAND), ...nearOnly(range(3).map((i) => K.on(F, -3.45, -1.16, 1.2 + i * 0.1, 1.212 + i * 0.1, 0.036, '#7f6b56'))),
    ...K.door(F, -5.56, -4.72, 4.45, 6.33, { frame: BROWN, leaf: '#8f8672', panes: [[0.2, 0.1, 0.8, 0.9]] }), K.on(F, -4.72, -4.22, 4.45, 6.33, 0.05, BROWN), K.on(F, -4.64, -4.3, 4.55, 6.25, 0.06, '#c8c4b2'),
    ...K.door(F, -5.8, -4.54, floor, 2.67, { frame: BROWN, leaf: '#4d382c', panes: [[0.28, 0.12, 0.72, 0.28], [0.28, 0.34, 0.72, 0.5], [0.28, 0.56, 0.72, 0.72], [0.28, 0.78, 0.72, 0.92]] }), ...number(F.F, F.s(-4.35), 2.2, 0.13, '17', '#c9c3b2', 0.03),
    ...K.stack(-0.55, -4.6, 0.62, 0.75, 8.2, 11.0, '#7b5140', '#95806f', '#8b8378', 1), ...K.stack(-5.55, -4.7, 0.6, 0.6, 8.4, 10.2, '#7b5140', '#95806f', '#8b8378', 1),
    ...deck(K, -5.4, O.wing.n17[2], -1.1, O.back, O.wing.n17[3], '#75787a', '#cbc9c3', 0.12), ...rearGable(T, -5.4, -1.6, O.shed.n17[2], O.wing.n17[2], 2.98, 3.6, '#a29a8b', '#8d8577', '#c4c2bb', 'siding'), ...[-4.5, -2.6].map((a) => K.hull('#5c6468', ...[0, 0.1].flatMap((v): P3[] => [[a - 0.3, -20.3, 3.42 + v], [a + 0.3, -20.3, 3.42 + v], [a + 0.3, -19.3, 3.5 + v], [a - 0.3, -19.3, 3.5 + v]]))),
    K.paving(-3.75, b, -0.3, O.fence - 0.1, LAWN), K.paving(-5.8, b, -3.85, O.fence, '#a19c92', 0.115), ...pickets(K, [[-3.85, O.fence - 0.1], [-0.65, O.fence - 0.1]], 0.95, IRON, { kerb: '#9b958a' }), ...[-5.55, -4.05, -0.5].flatMap((a) => [K.block4(a - 0.21, O.fence - 0.3, a + 0.21, O.fence + 0.1, 0, 1.15, '#7d4c39', 'brick', M17), K.slab(a - 0.27, O.fence - 0.36, a + 0.27, O.fence + 0.16, 1.15, 1.26, '#98928a')]),
    K.slab(-1.25, 2.75, -0.5, 3.5, 0, 0.92, '#4b4e50'), ...nearOnly(range(6).map((i) => K.slab(-1.27, 2.73, -0.48, 3.52, 0.14 + i * 0.13, 0.17 + i * 0.13, '#6a6d6e'))), ...dustbin(K, -1.35, 1.9, '#2c5a3a'), ...dustbin(K, -0.85, 1.6, '#26282b'), ...shrub(K, -3.3, 3.2, 0.42, 1.0, 3, ['#5a5f2f', '#6d7038', '#474d28']), ...shrub(K, -4.1, 4.3, 0.35, 0.6, 5, ['#6a6b36', '#7f7d45', '#55582c']), ...K.joinery(),
  ];
}

const B15 = '#93513a', M15 = '#7c4330', RED = '#8b2b2d', REDLINE = '#6b1f22', OFF = '#c3c1ba', BARE15 = '#a89082';
export function no15(): RoofPart[] {
  const T = terraceHouse('n15', { brick: B15, mortar: M15, frame: OFF, sill: OFF, tiles: RED, line: REDLINE, board: OFF, gutter: OFF, soffit: LINING, verge: OFF }), { K, F, a0, a1 } = T, g = T.G!, b = 2.2, floor = 0.45, Y = K.front(g.a - g.half, g.a + g.half, 0.3), c = Y.s(g.a);
  const triple = (p: number, q: number, y0: number, y1: number, m: readonly number[], bandY: number): RoofPart[] => {
    K.sash(F, p + 0.1, m[0]! - 0.05, y0, bandY - 0.05, { rail: 0.5, sill: false }); K.sash(F, m[0]! + 0.05, m[1]! - 0.05, y0, bandY - 0.05, { rail: 0.55, sill: false }); K.sash(F, m[1]! + 0.05, q - 0.1, y0, bandY - 0.05, { rail: 0.5, sill: false }); K.sash(F, p + 0.1, q - 0.1, bandY + 0.05, y1 - 0.1, { rail: 0, sill: false });
    return [K.on(F, p - 0.03, q + 0.03, y0 - 0.02, y1, 0.02, OFF), K.on(F, p - 0.12, q + 0.12, y0 - 0.16, y0, 0.14, OFF), ...nearOnly([...[p + 0.05, m[0]!, m[1]!, q - 0.05].flatMap((a) => [K.on(F, a - 0.06, a + 0.06, y0, bandY, 0.1, OFF), K.on(F, a - 0.085, a + 0.085, bandY - 0.14, bandY - 0.04, 0.125, OFF)]), K.on(F, p, q, bandY - 0.05, bandY + 0.05, 0.11, OFF)])];
  };
  K.sash(F, -10.95, -10.0, 4.64, 6.3); K.sash(F, -7.98, -7.38, 7.46, 8.12, { rail: 0 }); K.sash(K.back(-10.9, -6.9, O.wing.n15[2]), -9.6, -8.4, 3.9, 5.2);
  const spot = (n: number, a: number, w: number, y: number, h: number, seed: number): RoofPart[] => { let q = seed * 97; const r = (): number => { q = (q * 48271) % 2147483647; return q / 2147483647; }; return nearOnly(painted(F.F, range(n).map(() => { const l = 0.1 + r() * 0.24, v = y + Math.floor((r() * h) / 0.075) * 0.075, room = v < g.foot ? 9 : Math.max(0.15, ((g.y - 0.5 - v) / (g.y - g.foot)) * g.half - l), s = F.s(Math.min(g.a + room, Math.max(g.a - room - l, a + r() * w))); return [[s, v], [s + l, v], [s + l, v + 0.065], [s, v + 0.065]]; }), BARE15, 0.006)); };
  return [
    ...T.top(), ...triple(-8.53, -6.68, 4.54, 6.49, [-8.15, -7.06], 5.98), ...crown(F, -8.53, -6.68, 6.5, 0.24, OFF, '#7d4230', { deep: 0.2, out: 0.05 }), ...triple(-8.46, -6.53, 1.03, 3.3, [-8.08, -6.91], 2.78), K.on(F, -8.6, -6.4, 0.75, 0.88, 0.09, '#54585a'),
    ...crown(F, -10.95, -10.0, 6.3, 0.14, OFF, '#7d4230', { deep: 0.18 }), K.on(F, -8.1, -7.26, 7.32, 7.44, 0.1, OFF), ...spot(70, -9.9, 1.2, 4.7, 1.6, 3), ...spot(60, -9.3, 3.2, 6.7, 1.2, 5), ...spot(26, -6.6, 0.6, 4.6, 1.9, 7),
    Y.F.solid([[c - 0.86, 8.06], [c + 0.86, 8.06], [c, 9.42]], -0.02, 0.03, OFF), ...nearOnly([bar(Y.F, c - 0.98, c + 0.98, 7.98, 8.08, 0.07, OFF), Y.F.solid(range(9).map((i) => [c + 0.27 * Math.cos((i * Math.PI) / 8), 8.12 + 0.27 * Math.sin((i * Math.PI) / 8)]), 0, 0.06, '#aeaca5'), ...painted(Y.F, range(9).map((i) => { const t = ((i + 0.5) * Math.PI) / 9, l = 0.42 + 0.4 * Math.sin(t) ** 3; return stroke([c + 0.3 * Math.cos(t), 8.12 + 0.3 * Math.sin(t), c + l * Math.cos(t), 8.12 + l * Math.sin(t), 0.035, 0.06]); }), '#8c8a84', 0.034), ...[-0.62, 0.62].map((d) => Y.F.solid(disc(c + d, 8.2, 0.09, 8), 0, 0.055, '#aeaca5'))]),
    ...pent(K, -11.32, -6.0, 0, b, 3.78, 4.36, { tiles: RED, line: REDLINE }, OFF, [0, 0.4]), K.slab(-11.3, b - 0.12, -6.2, b, 3.28, 3.66, OFF), K.slab(-6.32, 0, -6.2, b, 3.28, 3.66, OFF), ...number(K.front(-11.3, -6.2, b).F, 1.15, 3.38, 0.19, '15', '#3a3835', 0.012), ...[-11.2, -6.28].map((a) => K.slab(a - 0.05, b - 0.12, a + 0.05, b - 0.02, floor, 3.3, OFF)), K.slab(a0 + 0.02, 0, a1 - 0.05, b, 0, floor, '#8d8780'), K.on(K.front(a0, a1, b), a0, a1 - 0.05, floor - 0.05, floor + 0.02, 0.05, '#a19b90'),
    ...K.fence([[-9.2, b - 0.1, floor], [a1 - 0.12, b - 0.1, floor], [a1 - 0.12, 0.1, floor]], 0.95, IRON, { pitch: 0.12 }), ...T.steps(-10.3, -9.28, b, floor, 3, '#8f887d', '#a39d92'), ...T.ironPost(a1 - 0.2, b - 0.1, floor, 3.28, '#8a7a5c', 0.14),
    ...K.door(F, -10.95, -9.9, floor, 3.25, { frame: OFF, leaf: '#b7b5a6', panes: [[0.16, 0.14, 0.84, 0.92]], light: 0.52 }), ...nearOnly([...range(4).map((i) => K.on(F, -10.7 + i * 0.13, -10.68 + i * 0.13, 0.85, 2.5, 0.1, '#b7b5a6')), K.on(F, -9.62, -9.34, 2.35, 2.75, 0.06, '#3f5f80')]),
    ...deck(K, -10.9, O.wing.n15[2], -6.9, O.back, O.wing.n15[3], '#96928a', '#77716a', 0.12), ...deck(K, -10.9, O.shed.n15[2], -7.0, O.wing.n15[2], O.shed.n15[3], '#a78d6b', '#c9c5bb', 0.1), K.course([[-7.0, O.shed.n15[2]], [-10.9, O.shed.n15[2]]], 0, 3.0, 0.015, '#8c5a44', 'brick', M15), ...K.door(K.back(-10.9, -7.0, O.shed.n15[2]), -10.2, -9.3, 0.2, 2.35, { frame: OFF, leaf: '#77716a', panes: [[0.16, 0.5, 0.84, 0.92]] }), ...K.pipe(F, a0 + 0.06, 0.2, 6.2, OFF, 0.35),
    K.paving(-11.25, b, -9.2, O.fence, '#8b7a6c', 0.112), K.paving(-9.1, b, -5.95, O.fence, EARTH, 0.115), ...pickets(K, [[-11.1, O.fence - 0.05], [-10.4, O.fence - 0.05]], 0.9, IRON), ...pickets(K, [[-9.3, O.fence - 0.05], [-6.0, O.fence - 0.05]], 0.9, IRON), ...shrub(K, -7.0, 3.5, 0.85, 1.35, 21), ...nearOnly(range(26).map((i) => K.hull(i % 2 ? '#a08b69' : '#86714f', [-9.0 + i * 0.115, 5.55, 0.1], [-8.93 + i * 0.115, 5.6, 0.1], [-8.96 + i * 0.115 + ((i * 7) % 5) * 0.07, 5.3 + ((i * 3) % 4) * 0.2, 0.55 + ((i * 5) % 7) * 0.05], [-8.9 + i * 0.115 + ((i * 7) % 5) * 0.09, 5.35 + ((i * 3) % 4) * 0.2, 0.5 - (i % 3) * 0.04], [-8.8 + i * 0.115, 5.7, 0.3]))), ...K.joinery(),
  ];
}

const B13 = '#97492f', M13 = '#80402b', GREY = '#aba497', PALE = '#c4bfb4', GREEN = '#1f3530';
export function no13(): RoofPart[] {
  const T = terraceHouse('n13', { brick: B13, mortar: M13, frame: PALE, sill: GREY, tiles: '#53585a', line: '#43484a', board: GREY, gutter: '#b9b5ab', soffit: LINING, verge: GREY }), { K, F, a0, a1 } = T, g = T.G!, Y = K.front(g.a - g.half, g.a + g.half, 0.36), c = Y.s(g.a), floor = 0.38;
  const edge = [[0, 1.52], [0.25, 1.56], [0.5, 1.74], [0.72, 2.02], [0.86, 2.34], [0.93, 2.62], [1.08, 2.7], [1.3, 2.84], [1.5, 2.95]] as const;
  const verge = (): RoofPart[] => [
    ...carved(Y.F, c, g, 0.12, edge, -0.02, 0.04, GREY), ...cuts(Y.F, c, g.y, [[0.16, 0.7, 0.44, 1.16, 0.05, 0.09], [0.5, 1.2, 0.78, 1.7, 0.05, 0.09], [0.86, 1.84, 1.1, 2.3, 0.05, 0.08], [0.3, 1.3, 0.55, 1.5, 0.05, 0.04], [0.72, 1.74, 0.92, 2.1, 0.05, 0.04]], '#6f675b', 0.045), ...dots(Y.F, c, g.y, [[0.34, 0.86, 0.06], [0.66, 1.4, 0.06], [0.98, 2.02, 0.055], [1.24, 2.58, 0.07]], '#6f675b', 0.046),
    Y.F.solid([[c - 0.06, 7.62], [c + 0.06, 7.62], [c + 0.06, 9.1], [c - 0.06, 9.1]], -0.03, 0.07, GREY), Y.F.solid([[c, 7.4], [c + 0.1, 7.56], [c + 0.06, 7.68], [c - 0.06, 7.68], [c - 0.1, 7.56]], -0.05, 0.08, GREY),
  ];
  const pair = (): RoofPart[] => {
    for (const [p, q] of [[-13.94, -13.37], [-13.15, -12.59]] as const) K.sash(F, p, q, 4.62, 6.28, { rail: 0, sill: false });
    return [K.on(F, -14.18, -12.34, 4.55, 6.62, 0.028, GREY), K.on(F, -14.3, -12.22, 4.38, 4.55, 0.16, GREY), K.on(F, -14.3, -12.22, 6.64, 6.76, 0.2, GREY), K.on(F, -14.36, -12.16, 6.76, 6.86, 0.27, GREY), ...nearOnly([...[-14.1, -13.26, -12.42].flatMap((a) => [K.on(F, a - 0.08, a + 0.08, 4.55, 6.45, 0.11, GREY), K.on(F, a - 0.11, a + 0.11, 6.34, 6.66, 0.17, GREY)]), ...[-13.94, -13.15].flatMap((p) => [K.on(F, p + 0.27, p + 0.3, 4.62, 6.28, 0.085, PALE), ...range(4).map((i) => K.on(F, p, p + 0.57, 4.95 + i * 0.33, 4.975 + i * 0.33, 0.085, PALE)), ...painted(F.F, range(3).map((i) => disc(F.s(p + 0.1 + i * 0.185), 6.46, 0.06, 7)), '#7e7668', 0.034)])])];
  };
  const { near, mid, far } = canted(K, BAY_13, 0.02), grid = (S: Side, s0: number, s1: number, cols: number): RoofPart[] => nearOnly([...range(cols - 1).map((i) => { const s = s0 + ((i + 1) * (s1 - s0)) / cols; return bar(S.F, s - 0.014, s + 0.014, 1.1, 3.1, 0.085, PALE); }), ...range(5).map((i) => bar(S.F, s0, s1, 1.42 + i * 0.33, 1.448 + i * 0.33, 0.085, PALE))]);
  const bay = (): RoofPart[] => {
    K.sash(mid, -13.79, -12.85, 1.08, 3.1, { rail: 0.5, sill: PALE }); for (const S of [near, far]) K.sash(S, S.F.length / 2 - 0.2, S.F.length / 2 + 0.2, 1.08, 3.1, { rail: 0.5, sill: PALE });
    return [K.course(BAY_13, 0, 3.45, 0.02, B13, 'brick', M13), K.course(BAY_13, 0, 0.5, 0.05, '#8f897f'), ...grid(mid, mid.s(-13.79), mid.s(-12.85), 3), ...[near, far].flatMap((S) => [...grid(S, S.F.length / 2 - 0.2, S.F.length / 2 + 0.2, 2), ...nearOnly([bar(S.F, S.F.length / 2 - 0.28, S.F.length / 2 + 0.28, 3.12, 3.24, 0.04, PALE)])]), ...crown(mid, -13.82, -12.82, 3.1, 0.12, PALE, '#7c3c28', { deep: 0.16, out: 0.05 }), ...bayEaves(K, BAY_13, 3.68, 0, 4.5, GREY, '#6b4a40', 0.3)];
  };
  const hood = (): RoofPart[] => [
    K.slab(-17.0 + 0.16, 0, -15.25, 0.62, 3.78, 3.98, PALE), K.slab(-16.8, 0, -15.3, 0.52, 3.64, 3.8, PALE), K.slab(-16.76, 0, -15.36, 0.5, 3.98, 4.04, '#8d8a82'), ...[-16.74, -15.44].flatMap((a) => [K.hull(PALE, ...[-0.07, 0.07].flatMap((d): P3[] => [[a + d, 0, 3.66], [a + d, 0.46, 3.66], [a + d, 0.42, 3.4], [a + d, 0.12, 3.0], [a + d, 0, 2.86]])), ...nearOnly([K.slab(a - 0.09, 0, a + 0.09, 0.2, 3.0, 3.1, PALE)])]),
  ];
  K.sash(F, -16.45, -15.35, 4.55, 6.3, { rail: 0.5 }); K.sash(K.back(-16.6, -11.4, O.wing.n13[2]), -14.9, -13.0, 3.6, 5.6, { lights: 2, frame: '#c8c7c2', sill: '#b9b3a6', lintel: '#b9b3a6' });
  const [w0, w1, wb, wy] = O.wing.n13, tail = O.tail, Z = K.back(w0, w1, wb), z = Z.s(tail.ridge), half = (w1 - w0) / 2;
  const behind = (): RoofPart[] => [
    ...K.pitched('b', tail.ridge, w0 - 0.25, w1 + 0.25, wb + 0.15, -9.4, tail.y, wy - 0.05, '#5a6062', '#4a5052', { thick: 0.16, pitch: 0.21 }), K.course([[w0, wb + 0.3], [w0, O.back]], 0, wy - 0.1, 0.015, '#bdb69e', 'siding', '#a19a84'), K.course([[w1, O.back], [w1, wb + 0.3]], 0, wy - 0.1, 0.015, '#bdb69e', 'siding', '#a19a84'), K.course([[w1, wb], [w0, wb]], 0, wy, 0.05, '#7f3a2f', 'brick', '#94685b'),
    K.hull('#7f3a2f', ...[wb - 0.03, wb + 0.28].flatMap((v): P3[] => [[w0, v, wy - 0.4], [w1, v, wy - 0.4], [w0, v, wy + 0.12], [w1, v, wy + 0.12], [tail.ridge - 0.36, v, tail.y + 0.12], [tail.ridge + 0.36, v, tail.y + 0.12]])), ...K.rows([w1, wb], [w0, wb], wy, tail.y, 11, (h) => { const w = 0.36 + ((tail.y + 0.12 - h) / (tail.y - wy)) * (half - 0.36); return [tail.ridge - w + 0.05, tail.ridge + w - 0.05]; }, { out: 0.05, colour: '#7f3a2f', mortar: '#94685b' }),
    ...([-1, 1] as const).map((k) => K.hull('#b7b0a2', ...[wb - 0.1, wb + 0.34].flatMap((v): P3[] => [[tail.ridge + k * half * 1.02, v, wy + 0.1], [tail.ridge + k * 0.4, v, tail.y + 0.1], [tail.ridge + k * half * 1.02, v, wy + 0.24], [tail.ridge + k * 0.4, v, tail.y + 0.24]]))), K.block4(tail.ridge - 0.42, wb - 0.05, tail.ridge + 0.42, wb + 0.4, tail.y, tail.y + 0.62, '#7f3a2f', 'brick', '#94685b'), K.slab(tail.ridge - 0.48, wb - 0.11, tail.ridge + 0.48, wb + 0.46, tail.y + 0.62, tail.y + 0.72, '#b7b0a2'),
    bar(Z.F, z - 0.2, z + 0.2, 6.85, 7.5, 0.07, '#b7b0a2'), bar(Z.F, z - 0.12, z + 0.12, 6.95, 7.38, 0.085, GLASS), bar(Z.F, z - 1.15, z + 1.15, 5.62, 5.8, 0.09, '#b7b0a2'), bar(Z.F, Z.s(w1 - 0.02), Z.s(w0 + 0.02), 2.9, 3.05, 0.07, '#b7b0a2'),
  ];
  const yard = (): RoofPart[] => [
    K.paving(-16.8, 0.85, -11.4, O.fence, EARTH), K.paving(-16.55, 0.62, -15.5, O.fence, '#9b5a44', 0.12), K.slab(-16.85, 0, -15.3, 1.5, 0, floor - 0.02, '#99938a'), ...T.steps(-16.6, -15.5, 1.5, floor - 0.02, 2, '#99938a', '#aaa49b'),
    K.block4(-15.2, O.fence - 0.2, -11.5, O.fence + 0.05, 0, 0.32, '#8b4434', 'brick', '#a57a69'), ...scrolled(K, [[-15.1, O.fence - 0.08, 0.32], [-11.6, O.fence - 0.08, 0.32]], 0.75, { band: 0.3 }), ...[-16.72, -15.35, -11.55].flatMap((a) => [K.block4(a - 0.18, O.fence - 0.26, a + 0.18, O.fence + 0.1, 0, 1.2, '#8b4434', 'brick', '#a57a69'), K.slab(a - 0.23, O.fence - 0.31, a + 0.23, O.fence + 0.15, 1.2, 1.3, '#9a7566')]),
    ...range(5).map((i) => K.hull(i % 2 ? '#34452a' : '#3c4f2e', ...range(8).flatMap((j): P3[] => { const t = j * 0.785, r = 0.46 - i * 0.075, y = 0.5 + i * 0.42; return [[-14.95 + r * Math.cos(t), 1.75 + r * Math.sin(t), y + 0.05 * j], [-14.95 + r * 0.8 * Math.cos(t), 1.75 + r * 0.8 * Math.sin(t), y + 0.24 + 0.05 * j]]; }))), K.slab(-14.98, 1.72, -14.92, 1.78, 0.1, 2.6, '#5a4a36'), K.slab(-11.9, 2.6, -11.35, 5.4, 0.05, 1.25, '#35442a'), ...range(4).flatMap((i) => shrub(K, -11.62, 2.9 + i * 0.72, 0.42, 1.38, 31 + i)), ...shrub(K, -13.2, 2.4, 0.42, 0.5, 38, ['#7c8560', '#99a07a', '#66704c']), ...shrub(K, -12.6, 3.6, 0.35, 0.42, 39, ['#7c8560', '#99a07a', '#66704c']),
  ];
  return [
    ...T.top(), ...verge(), ...pair(), ...bay(), ...hood(), ...crown(F, -16.45, -15.35, 6.3, 0.16, PALE, '#7c3c28', { deep: 0.2 }), ...nearOnly([...range(2).map((i) => K.on(F, -16.08 + i * 0.36, -16.05 + i * 0.36, 4.55, 6.3, 0.09, PALE)), ...range(4).map((i) => K.on(F, -16.45, -15.35, 4.9 + i * 0.35, 4.925 + i * 0.35, 0.09, PALE))]), ...scrolled(K, [[-16.5, 0.05, 4.5], [-16.5, 0.24, 4.5], [-15.3, 0.24, 4.5], [-15.3, 0.05, 4.5]], 0.5, { band: 0.34 }),
    ...framed(F, -16.72, -15.56, floor, 3.38, 0.08, PALE, 0.03), ...K.door(F, -16.72, -15.56, floor, 3.38, { frame: GREEN, leaf: '#24413a', panes: [[0.2, 0.36, 0.8, 0.9]], light: 0.5 }), ...nearOnly(range(3).map((i) => K.on(F, -16.4 + i * 0.22, -16.385 + i * 0.22, 1.3, 2.6, 0.105, '#5d6b62'))), ...number(F.F, F.s(-15.2), 1.95, 0.12, '13', '#d2cec4', 0.03), ...K.pipe(F, a1 - 0.1, 0.2, 6.2, '#b9b5ab', 0.35), ...behind(), ...yard(), ...K.joinery(),
  ];
}
