import type { RoofPart } from '../appearance/profile.ts';
import type { StreetEntry } from '../appearance/street-profile.ts';
import { lot } from '../profiles/kit/baldwin-north-plan.ts';
import { lettering, textWidth } from '../profiles/kit/lettering.ts';
import { brick } from '../profiles/kit/shop-front.ts';
import { wallFrame, type WallFrame } from '../profiles/kit/wall-frame.ts';
import { NO_6_8, RESTAURANTS as R } from '../profiles/kit/west-edge-plan.ts';

const { ab } = lot(NO_6_8), wall = (a0: number, a1: number, b: number): WallFrame => wallFrame(ab(a0, b), ab(a1, b), [0, 0]);
const X0 = R.a0, UP = wall(X0, R.a1, R.wall), SHOP = wall(X0, R.a1, R.shop), BAY = wall(X0, R.a1, R.bay), s = (a: number): number => a - X0;
const GREY = '#8f9190', GROOVE = '#7b7d7c', PALE = '#b3b2ab', SHINGLE = '#5b3a34', CLAY = '#a8583a', CLAYLINE = '#7d3d28', PANEL = '#64392c', PANELLINE = '#4a2a21', WHITE = '#cbcbc7', BLACK = '#26272a', PANE = '#3c444a', PAINT = '#9b5238', BRICKS = '#74443a', LIME = '#6f9a35', AWNING = '#2f5138', PURPLE = '#46397c', TRIM = '#3a3532';
const EAVE = 7.65, RIDGE = 11.05, FLOOR = 1.4;

const gable = (a: number, lit: string): RoofPart[] => {
  const h = 1.9, foot = 7.95, y = 10.6, t = 0.3, m = s(a), back = -(R.bay - R.ridge) - 0.2, B = BAY;
  return [
    { type: 'crystal', colour: GREY, corners: [0.04, -0.3].flatMap((d) => [B.at3(m - h + 0.12, d, foot - 0.12), B.at3(m + h - 0.12, d, foot - 0.12), B.at3(m, d, y - 0.12)]) },
    ...([-1, 1] as const).flatMap((k): RoofPart[] => [
      { type: 'crystal', colour: SHINGLE, corners: [0, 0.16].flatMap((u) => [B.at3(m + k * h, t, foot - u), B.at3(m, t, y - u), B.at3(m, back, y - u), B.at3(m + k * h, -0.9, foot - u)]) }, { type: 'crystal', colour: PALE, corners: [t, t + 0.07].flatMap((d) => [B.at3(m + k * (h + 0.05), d, foot + 0.02), B.at3(m, d, y + 0.05), B.at3(m, d, y - 0.24), B.at3(m + k * (h + 0.05), d, foot - 0.17)]) },
      ...([[0.17, 8.3, 0.36], [0.13, 8.66, 0.22]] as const).map(([r, v, q]): RoofPart => ({ type: 'crystal', colour: k > 0 && a > 38 ? '#4a302a' : '#6f3a2c', corners: [0, 1, 2, 3, 4, 5].flatMap((i) => { const w = i * 1.047, c = m + k * (h - 0.05); return [B.at3(c + r * Math.cos(w), -0.5 + r * Math.sin(w), v), B.at3(c + r * 0.5 * Math.cos(w), -0.5 + r * 0.5 * Math.sin(w), v + q)]; }) })), B.slab(m + k * (h - 0.05) - 0.16, m + k * (h - 0.05) + 0.16, -0.66, -0.34, 7.7, 0.62, '#6f3a2c'),
    ]),
    { type: 'scoreLines', colour: GROOVE, dir: 'ribs', pitch: 0.24, width: 0.025, faces: [[B.at3(m - h + 0.35, 0.05, foot + 0.02), B.at3(m + h - 0.35, 0.05, foot + 0.02), B.at3(m, 0.05, y - 0.35)]] }, B.slab(m - h, m + h, -0.1, 0.3, foot - 0.24, 0.14, PALE), B.window(m, 8.05, 0.46, 0.92, lit, PANE, { depth: 0.13 }),
  ];
};
const sign = (F: WallFrame, a0: number, a1: number, y: number, h: number, out: number, board: string, text: string, size: number, ink: string, edge = BLACK): RoofPart[] => [F.slab(s(a0) - 0.04, s(a1) + 0.04, 0, out - 0.02, y - 0.04, h + 0.08, edge), F.slab(s(a0), s(a1), 0, out, y, h, board), ...lettering(F, (s(a0) + s(a1)) / 2 - textWidth(text, size) / 2, y + (h - size) / 2, size, text, ink, { bold: 0.24, t: out, deep: 0.02 })];
const ROOF = ([[R.wall + 0.3, EAVE - 0.05], [R.wall - 5.45, 10.0]] as const).map(([b, y]): RoofPart => ({ type: 'crystal', colour: SHINGLE, corners: [0, 0.16].flatMap((u) => [X0 - 0.1, R.a1 + 0.1].flatMap((a) => { const f = wall(a, a + 1, b), g = wall(a, a + 1, R.ridge); return [f.at3(0, 0, y - u), g.at3(0, 0, RIDGE - u)]; })) }));
const upper = (): RoofPart[] => [
  ...ROOF, { type: 'crystal', colour: PAINT, corners: [X0 + 0.01, X0 + 0.2].flatMap((a) => [[R.wall, EAVE - 0.1], [R.ridge, RIDGE - 0.18], [R.wall - 5.4, 9.85], [R.wall - 5.4, EAVE - 0.1]].map(([b, y]) => wall(a, a + 1, b!).at3(0, 0, y!))) }, { type: 'crystal', colour: BRICKS, corners: [R.a1 - 0.01, R.a1 - 0.2].flatMap((a) => [[R.wall, EAVE - 0.1], [R.ridge, RIDGE - 0.18], [R.wall - 5.4, 9.85], [R.wall - 5.4, EAVE - 0.1]].map(([b, y]) => wall(a, a + 1, b!).at3(0, 0, y!))) },
  ...gable(34.15, WHITE), ...gable(40.95, '#8d8a80'), UP.slab(s(35.75), s(39.05), 0, 0.34, EAVE - 0.24, 0.18, TRIM),
  ...R.bays.flatMap(([p, q]): RoofPart[] => [BAY.slab(s(p), s(q), 0, 0.05, 4.9, 2.8, PANEL), { type: 'scoreLines', colour: PANELLINE, dir: 'courses', pitch: 0.42, width: 0.02, faces: [[BAY.at3(s(p), 0.055, 5.0), BAY.at3(s(q), 0.055, 5.0), BAY.at3(s(q), 0.055, 7.6), BAY.at3(s(p), 0.055, 7.6)]] }, ...[p, q].map((a) => BAY.slab(s(a) - 0.05, s(a) + 0.05, -0.5, 0.09, 4.9, 2.8, TRIM))]), UP.slab(s(35.8), s(39.0), 0, 0.05, 4.9, 2.6, PANEL),
  ...[33.3, 34.8, 40.15, 41.7].flatMap((a) => [BAY.window(s(a), 5.3, 0.84, 1.32, WHITE, '#717a7e', { depth: 0.13 }), BAY.slab(s(a) - 0.42, s(a) + 0.42, 0.1, 0.16, 5.9, 0.06, WHITE)]), ...[36.6, 38.2].flatMap((a) => [UP.window(s(a), 5.67, 1.36, 1.5, WHITE, '#717a7e', { depth: 0.13 }), UP.slab(s(a) - 0.035, s(a) + 0.035, 0.1, 0.17, 5.7, 1.44, WHITE)]),
  ...sign(BAY, 32.55, 35.7, 6.86, 0.84, 0.16, WHITE, 'KIMCHI COMET', 0.27, BLACK), ...sign(BAY, 39.05, 42.75, 6.62, 1.02, 0.18, PURPLE, 'PAPER HERON', 0.36, WHITE), ...lettering(BAY, s(40.9) - textWidth('NOODLES', 0.21) / 2, 6.64, 0.2, 'NOODLES', '#d8c26a', { bold: 0.22, t: 0.18, deep: 0.02 }), BAY.slab(s(32.62), s(32.95), 0.15, 0.17, 6.98, 0.6, '#a8332c'),
  { type: 'crystal', colour: CLAY, corners: [32.25, R.a1 + 0.1].flatMap((a) => [SHOP.at3(s(a), 0.35, 4.38), SHOP.at3(s(a), 0.35, 4.28), SHOP.at3(s(a), -2.3, 5.1), SHOP.at3(s(a), -2.3, 4.9)]) }, { type: 'scoreLines', colour: CLAYLINE, dir: 'ribs', pitch: 0.21, width: 0.07, faces: [[SHOP.at3(s(32.25), 0.35, 4.385), SHOP.at3(s(43.4), 0.35, 4.385), SHOP.at3(s(43.4), -2.3, 5.105), SHOP.at3(s(32.25), -2.3, 5.105)]] }, SHOP.slab(s(32.25), s(43.4), 0.3, 0.38, 4.16, 0.14, TRIM),
];
const west = (): RoofPart[] => {
  const D = wall(X0, R.a1, 249.6), L = wallFrame(ab(32.3, 247), ab(32.3, 249.55), ab(33, 248)), dish = ['#a5482f', '#c08a3c', '#6d7f3a', '#8c3a2c', '#b9a06a', '#7a4a2a', '#a86a34', '#c9b48a'];
  return [
    ...sign(SHOP, 32.5, 35.6, 3.5, 0.66, 0.2, WHITE, 'KIMCHI COMET', 0.26, BLACK), SHOP.slab(s(32.6), s(32.9), 0.19, 0.21, 3.6, 0.46, '#a8332c'), SHOP.window(s(33.8), 1.0, 2.2, 2.35, BLACK, PANE), SHOP.window(s(35.35), 1.0, 0.75, 2.35, WHITE, PANE), SHOP.slab(s(35.1), s(35.55), 0.1, 0.13, 1.9, 0.75, '#c4c6bf'),
    D.slab(s(32.3), s(34.5), -0.06, 0, 0, 1.55, LIME), D.slab(s(32.3), s(34.5), -0.09, 0.03, 1.55, 0.9, BLACK), ...dish.flatMap((c, i): RoofPart[] => { const u = s(32.57) + (i % 4) * 0.55, v = 1.78 + Math.floor(i / 4) * 0.44; return [{ type: 'crystal', colour: '#d0cbbd', corners: [0.02, 0.045].flatMap((t) => [0, 1, 2, 3, 4, 5, 6, 7].map((j) => D.at3(u + 0.19 * Math.cos(j * 0.785), t, v + 0.17 * Math.sin(j * 0.785)))) }, { type: 'crystal', colour: c, corners: [0.03, 0.06].flatMap((t) => [0, 1, 2, 3, 4, 5].map((j) => D.at3(u + 0.13 * Math.cos(j * 1.047), t, v + 0.115 * Math.sin(j * 1.047)))) }]; }),
    D.window(s(33.4), 2.47, 2.1, 0.68, '#7d5a44', '#8b8f90', { depth: 0.05, bar: 0.05 }), ...[32.95, 33.6].map((a) => D.slab(s(a) - 0.03, s(a) + 0.03, 0, 0.07, 2.47, 0.68, '#7d5a44')), { type: 'crystal', colour: '#c3c2bb', corners: [32.15, 34.65].flatMap((a) => [D.at3(s(a), 0.2, 3.1), D.at3(s(a), 0.2, 3.16), D.at3(s(a), -3.0, 3.42), D.at3(s(a), -3.0, 3.36)]) },
    L.slab(0, 2.55, -0.06, 0, 0, 1.55, LIME), L.window(1.27, 1.6, 2.5, 1.5, '#7d5a44', '#8b8f90', { depth: 0.05, bar: 0.05 }), { type: 'crystal', colour: '#a53636', corners: [D.at3(s(33.6), -1.4, 3.95), ...[0, 1, 2, 3, 4, 5, 6, 7].map((j) => D.at3(s(33.6) + 1.25 * Math.cos(j * 0.785), -1.4 + 1.25 * Math.sin(j * 0.785), 3.42))] }, D.slab(s(33.6) - 0.03, s(33.6) + 0.03, -1.43, -1.37, 0, 3.9, '#6b6d6e'),
    ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => D.slab(s(34.62) + i * 0.15, s(34.62) + i * 0.15 + 0.09, -0.04, 0, 0.05, 1.45, '#77756e')), D.slab(s(34.6), s(35.85), -0.08, -0.04, 1.1, 0.08, '#6a685f'), SHOP.slab(s(35.95), s(36.12), 0, 0.5, 0, 4.2, BLACK),
  ];
};
const steps = (): RoofPart[] => {
  const n = 7, up = FLOOR / n, a0 = 36.7, a1 = 39.3, out = 0.75, P = wall(X0, R.a1, 249.6), arc = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (i * Math.PI) / 8), m = s(38.2), w = 1.72;
  return [
    SHOP.slab(s(a0), s(a1), 0, out, 0, FLOOR, '#77716a'), ...Array.from({ length: n - 1 }, (_, i) => SHOP.slab(s(a0), s(a1), out - 0.02 + 0.3 * i, out + 0.3 * (i + 1), 0, FLOOR - up * (i + 1), i % 2 ? '#7c766f' : '#847e76')), ...[a0 - 0.42, a1].map((a) => ({ type: 'wallCourse' as const, path: [SHOP.at(s(a), 2.3), SHOP.at(s(a) + 0.42, 2.3)], y: 0, height: 1.15, depth: 2.25, surface: 'rough-stone' as const, mortar: '#7f796f', colour: '#978d7d' })),
    SHOP.slab(s(36.6), s(39.0), 0, 0.03, FLOOR, 2.8, '#2b2725'), SHOP.window(s(37.6), FLOOR, 1.0, 2.15, '#7d5a3a', '#5a4632', { depth: 0.09, bar: 0.11 }), SHOP.window(s(38.55), FLOOR + 0.1, 0.65, 2.0, '#3d342e', PANE), SHOP.slab(s(37.85), s(37.89), out, 2.45, FLOOR + 0.3, 0.04, BLACK),
    ...[[0.8, FLOOR], [2.35, 0.22]].map(([t, y]) => SHOP.slab(s(37.96), s(38.0), t!, t! + 0.04, y!, 0.95, '#8d8f8e')), { type: 'crystal', colour: '#8d8f8e', corners: [s(37.96), s(38.0)].flatMap((u) => [SHOP.at3(u, 0.8, FLOOR + 0.95), SHOP.at3(u, 0.8, FLOOR + 0.91), SHOP.at3(u, 2.39, 1.17), SHOP.at3(u, 2.39, 1.13)]) },
    { type: 'crystal', colour: AWNING, corners: [0, 2.3].flatMap((t) => [...arc.map((q) => SHOP.at3(m + w * Math.cos(q), t, 3.66 + 0.98 * Math.sin(q))), SHOP.at3(m - w, t, 3.5), SHOP.at3(m + w, t, 3.5)]) }, ...lettering(SHOP, m - textWidth('PAPER HERON', 0.27) / 2, 3.82, 0.27, 'PAPER HERON', '#d5d8d0', { bold: 0.22, t: 2.3, deep: 0.02 }), ...[-1, 1].map((k) => SHOP.slab(m + k * (w - 0.06) - 0.03, m + k * (w - 0.06) + 0.03, 2.2, 2.26, 0, 3.5, '#6b6d6e')),
    P.slab(s(40.05), s(40.13), 0, 0.08, 0, 3.9, BLACK), P.slab(s(39.85), s(40.45), 0.06, 0.16, 2.2, 1.65, BLACK), P.slab(s(39.9), s(40.4), 0.14, 0.17, 2.55, 1.25, '#c8b48c'), P.slab(s(39.95), s(40.35), 0.16, 0.18, 2.7, 0.5, '#a8567a'), ...lettering(P, s(39.93), 3.42, 0.2, 'PHO', '#a33a30', { bold: 0.26, t: 0.17, deep: 0.02 }),
  ];
};
const east = (): RoofPart[] => [
  ...[40.15, 41.7].flatMap((a) => [SHOP.window(s(a), 2.45, 1.45, 1.6, WHITE, PANE, { depth: 0.12 }), SHOP.window(s(a), 1.52, 1.45, 0.88, WHITE, PANE, { depth: 0.12 })]), SHOP.window(s(42.85), 1.52, 0.72, 2.53, WHITE, PANE, { depth: 0.12 }), ...[39.35, 40.93, 42.46, 43.25].map((a) => SHOP.slab(s(a) - 0.07, s(a) + 0.07, 0, 0.16, 1.4, 2.8, WHITE)), SHOP.slab(s(39.3), s(43.3), 0, 0.18, 1.36, 0.14, WHITE),
  ...[40.15, 41.5, 42.65].flatMap((a): RoofPart[] => [SHOP.slab(s(a) - 0.6, s(a) + 0.5, 0, 0.1, 0.05, 1.3, '#6f4a34'), { type: 'scoreLines', colour: '#4c3224', dir: 'ribs', pitch: 0.13, width: 0.045, faces: [[SHOP.at3(s(a) - 0.52, 0.104, 0.2), SHOP.at3(s(a) + 0.42, 0.104, 0.2), SHOP.at3(s(a) + 0.42, 0.104, 1.2), SHOP.at3(s(a) - 0.52, 0.104, 1.2)]] }]),
];
const sides = (): RoofPart[] => {
  const W = wallFrame(ab(X0, R.back), ab(X0, R.wall), ab(X0 + 2, 230)), E = wallFrame(ab(R.a1, R.wall), ab(R.a1, R.back), ab(R.a1 - 2, 230)), flat = (a0: number, a1: number, b0: number, b1: number, y: number, h: number, c: string): RoofPart => ({ type: 'block', outline: [ab(a0, b0), ab(a1, b0), ab(a1, b1), ab(a0, b1)], y, height: h, colour: c });
  return [
    { type: 'wallCourse', path: [W.at(R.mid - R.back - 0.2, 0.04), W.at(R.wall - R.back, 0.04)], y: 0, height: 7.55, depth: 0.1, surface: 'painted-brick', mortar: '#8a4730', colour: PAINT }, { type: 'wallCourse', path: [W.at(R.mid - R.back, 0.04), W.at(R.wall - 5.4 - R.back, 0.04)], y: 7.5, height: 2.45, depth: 0.1, surface: 'painted-brick', mortar: '#8a4730', colour: PAINT }, W.window(R.wall - 1.6 - R.back - 0.75, 7.9, 0.5, 0.95, '#a9a79f', PANE, { depth: 0.1 }), ...[11.25, 15.25, 19.25].map((u) => W.window(u, 4.4, 0.8, 1.5, '#a9a79f', PANE, { depth: 0.1 })), ...[4.5, 9.0, 13.0].map((u) => E.window(u, 4.6, 0.8, 1.5, '#a9a79f', PANE)),
    flat(X0, R.a1, R.mid, R.wall - 5.4, R.flat, 0.06, '#a3a5a3'), flat(37.75, 37.95, R.mid, R.wall - 5.4, R.flat, 0.28, '#5c5a57'), flat(X0, X0 + 0.18, R.mid, R.wall - 5.4, R.flat, 0.24, '#8a8178'), flat(R.a1 - 0.18, R.a1, R.mid, R.wall - 5.4, R.flat, 0.24, '#8a8178'), flat(X0, R.a1, R.mid, R.mid + 0.18, R.flat, 0.24, '#8a8178'), flat(36.6, 37.2, 231.2, 232.0, R.flat, 0.7, '#8d8f8c'), flat(39.2, 39.8, 233.2, 234.0, R.flat, 0.6, '#8d8f8c'),
    flat(X0, R.a1, R.back, R.mid, R.low, 0.06, '#77716a'), flat(33.2, 35.0, 221.2, 223.0, R.low, 0.95, '#8f918e'), flat(38.8, 40.2, 221.6, 222.8, R.low, 0.8, '#a3a5a3'), flat(33.4, 42.2, 226.6, 227.0, R.low, 0.75, '#9a8a62'),
  ];
};

export default [
  {
    osm: NO_6_8.osm, archetype: 'shop-row', front: ab(37.9, R.shop), note: '6-8 St. Andrew Street',
    wall: BRICKS, roof: SHINGLE, trim: TRIM, glass: PANE,
    bands: brick(4.2, BRICKS), roofShape: { shape: 'flat' },
    shop: { height: 4.1, frame: TRIM, riser: { height: 1.3, colour: '#5d5a55' } },
    shops: [{ from: 0.1, to: 3.2, height: 3.4 }],
    parts: [...upper(), ...west(), ...steps(), ...east(), ...sides()],
  },
] satisfies StreetEntry[];
