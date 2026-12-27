import type { ReliefBar } from '../appearance/parts/relief-panels.ts';
import type { BuildingProfile, FacadeRule, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { lettering } from './kit/lettering.ts';
import { PASSAGE, PIECES, SEGMENTS, SLAB, bars, rect, uv, type UV } from './kit/medical-sciences-plan.ts';
import { nearOnly } from './kit/near-only.ts';
import { circle, face, squareWindow, type Face } from './kit/stonework.ts';

const CONCRETE = '#aca89d', CAST = '#bfbbb0', BEHIND = '#969288', SMOOTH = '#b0aca1', PLANT = '#9f9b91', RIM = '#9b978d';
const GRAVEL = '#6d655a', MEMBRANE = '#a7a59f', DARK = '#3a3a38', FRAME = '#4a4946', GLASS = '#33393e', GRANITE = '#9c9893', PAVING = '#86837e', STEEL = '#8d9092';
const INSIDE: UV = [30, 18];

const wall = (l: UV, r: UV, inside: UV = INSIDE): Face => face(uv(...l), uv(...r), uv(...inside));
const block = (outline: readonly UV[], y: number, height: number, colour: string): RoofPart => ({ type: 'block', outline: outline.map(([u, v]) => uv(u, v)), y, height, colour });
const pane = (F: Face, s: number, y: number, w: number, h: number, cols: number, rows = 1, out = 0.06): RoofPart => squareWindow(F, s, y, w, h, cols, rows, FRAME, GLASS, { out, bar: 0.07 });

const { foot: FOOT, storey: STOREY, bay: BAY, rows: ROWS, sill: SILL } = SLAB;
const PAIR = 2.36, SILL_IN = SILL - FOOT, HEAD_IN = SILL_IN + 1.65;
const blind = (seed: number, pitch: number): ReliefBar[] => [...bars(seed, 0, BAY, 0.05, 1.98, pitch), ...bars(seed + 40, 0, BAY, 2.08, STOREY - 0.05, pitch)];
const paired = (seed: number, pitch: number): ReliefBar[] => {
  const l = (BAY - PAIR) / 2, r = l + PAIR;
  return [
    [l - 0.14, 0.05, 0.16, 2.7 + 0.3 * (seed % 2), 0.28], [BAY / 2 - 0.12, 0.1, 0.24, 2.5 + 0.35 * (seed % 3), 0.32], [r - 0.02, 0.05, 0.16, 2.9 - 0.3 * (seed % 2), 0.28],
    ...bars(seed, 0, l - 0.16, 0.05, 1.98, pitch), ...bars(seed + 20, 0, l - 0.16, 2.08, STOREY - 0.05, pitch),
    ...bars(seed + 60, r + 0.16, BAY, 0.05, 1.98, pitch), ...bars(seed + 80, r + 0.16, BAY, 2.08, STOREY - 0.05, pitch),
    ...bars(seed + 40, l + 0.06, r - 0.06, HEAD_IN + 0.15, STOREY - 0.05, pitch),
  ];
};
const moulds = (f: (seed: number, pitch: number) => ReliefBar[], pitch: number): ReliefBar[][] => [1, 2, 3, 4, 5].map((s) => f(s, pitch));
const MOULDS = { blind: [moulds(blind, 0.33), moulds(blind, 0.5)], paired: [moulds(paired, 0.34), moulds(paired, 0.5)] } as const;

function courses(l: UV, r: UV, kind: 'blind' | 'paired', k0 = 0, n = Math.max(1, Math.round(Math.hypot(r[0] - l[0], r[1] - l[1]) / BAY))): RoofPart[] {
  const width = Math.hypot(r[0] - l[0], r[1] - l[1]) / n, split = Math.max(k0, 3);
  return ([[k0, split, 0], [split, ROWS, 1]] as const).flatMap(([a, b, m]): RoofPart[] => (b > a ? [{
    type: 'reliefPanels', from: uv(...l), to: uv(...r), y: FOOT + a * STOREY, rows: b - a, rowHeight: STOREY, width, panels: MOULDS[kind][m], colour: CAST }] : []));
}
const pairs = (l: UV, r: UV, n = 10): FacadeRule => ({
  parts: [uv(...PIECES.slab.at)], walls: [uv((l[0] + r[0]) / 2, (l[1] + r[1]) / 2)], firstSill: SILL, floorHeight: STOREY, rows: ROWS,
  window: { shape: 'rect', width: PAIR, height: 1.65, spacing: Math.hypot(r[0] - l[0], r[1] - l[1]) / n, margin: 0.3 },
});
const WINDOW_WALLS: [l: UV, r: UV, k0: number][] = [
  [[12.4, -10.1], [-26.8, -10.1], 1], [[54.1, -1.8], [16.6, -1.8], 0], [[95.8, 9.1], [58.4, 9.1], 0],
  [[-26.8, 28.5], [11.6, 28.5], 0], [[14.9, 37.8], [53.1, 37.8], 0], [[57, 47.6], [95.8, 47.6], 0],
];
const BLIND_WALLS: [l: UV, r: UV, k0?: number][] = [
  [[12.4, -7.4], [12.4, -10.1], 2], [[16.6, -1.8], [16.6, -7.4], 1], [[54.1, 1.2], [54.1, -1.8]], [[58.4, 9.1], [58.4, 1.2]],
  [[11.6, 28.5], [11.6, 34.5]], [[11.6, 34.5], [14.9, 34.5]], [[14.9, 34.5], [14.9, 37.8]], [[53.1, 37.8], [53.1, 45]], [[53.1, 45], [57, 45]], [[57, 45], [57, 47.6]],
  [[-26.8, -10.1], [-26.8, -5.3], 1], [[-30.4, -5.3], [-30.4, 11.7], 4], [[-26.8, -5.3], [-30.4, -5.3], 1], [[-26.8, 12.2], [-26.8, 28.5], 3],
  [[95.8, 47.6], [95.8, 39.7]], [[95.8, 39.7], [99.1, 39.7]], [[99.1, 39.7], [99.1, 26.2]], [[99.1, 22.3], [95.8, 22.3]], [[95.8, 17.2], [95.8, 9.1]],
];

const T = 0.17, O = 0.24;
const HOOKS: ReliefBar[][] = [
  [[0.05, 2.1, T, 1.75, O], [0.05, 3.68, 0.86, T, O], [0.74, 2.5, T, 1.18, O], [1.06, 1.85, T, 1.8, O], [1.06, 2.15, 0.8, T, O], [1.69, 2.15, T, 1.5, O],
    [0.32, 0.1, T, 1.8, O], [0.32, 0.1, 0.72, T, O], [0.87, 0.1, T, 1.3, O], [1.3, 0.35, T, 1.55, O], [1.3, 1.55, 0.62, T, O], [1.75, 0.05, T, 1.5, O]],
  [[0.1, 1.95, T, 1.7, O], [0.1, 1.95, 0.8, T, O], [0.73, 1.95, T, 1.35, O], [1.1, 2.3, T, 1.55, O], [1.1, 3.6, 0.78, T, O], [1.71, 2.0, T, 1.6, O],
    [0.42, 0.05, T, 1.7, O], [0.42, 1.55, 0.66, T, O], [0.91, 0.3, T, 1.25, O], [1.36, 0.1, T, 1.65, O], [1.36, 0.1, 0.56, T, O]],
  [[0.05, 2.35, T, 1.5, O], [0.42, 2.0, T, 1.85, O], [0.42, 3.68, 0.7, T, O], [0.95, 2.7, T, 0.98, O], [1.32, 2.05, T, 1.6, O], [1.32, 2.05, 0.6, T, O],
    [0.12, 0.05, T, 1.75, O], [0.12, 0.7, 0.62, T, O], [0.74, 0.05, T, 1.6, O], [1.1, 0.1, T, 1.7, O], [1.1, 1.63, 0.8, T, O], [1.73, 0.4, T, 1.4, O]],
];
const WINDOW_ENDS: [l: UV, r: UV][] = [
  [[12.4, -10.1], [-26.8, -10.1]], [[54.1, -1.8], [14.9, -1.8]], [[95.8, 9.1], [57, 9.1]], [[-26.8, 28.5], [12.4, 28.5]], [[14.9, 37.8], [54.1, 37.8]], [[57, 47.6], [95.8, 47.6]],
  [[-26.8, -10.1], [-26.8, 28.5]], [[95.8, 47.6], [95.8, 9.1]], [[12.4, 0.3], [12.4, -10.1]], [[54.1, 11.2], [54.1, -1.8]], [[14.9, 26.9], [14.9, 37.8]], [[57, 37], [57, 47.6]],
];
const band = (l: UV, r: UV): RoofPart => ({ type: 'reliefPanels', from: uv(...l), to: uv(...r), y: 31, width: 1.96, panels: HOOKS, colour: CAST });

function loggia(l: UV, r: UV, openings: readonly (readonly [number, number])[]): RoofPart[] {
  const F = wall(l, r), ends = [0, ...openings.flat(), F.length];
  return Array.from({ length: ends.length / 2 }, (_, i): RoofPart => F.slab(ends[i * 2]!, ends[i * 2 + 1]!, -0.9, 0, SLAB.loggia, SLAB.band - SLAB.loggia, CONCRETE));
}
const five = (length: number): [number, number][] => Array.from({ length: 5 }, (_, i): [number, number] => { const g = (length - 0.6) / 5; return [0.6 + i * g + (i ? 0.2 : 0.3), 0.6 + (i + 1) * g - (i === 4 ? 0.9 : 0.6)]; });

function slab(): RoofPart[] {
  const { west: W, middle: M, east: E, neckWest: NW, neckEast: NE } = SEGMENTS, { loggia: L, band: B, top } = SLAB;
  const inset = (o: readonly UV[], d: number): UV[] => rect(o[0]![0] + d, o[0]![1] + d, o[2]![0] - d, o[2]![1] - d);
  return [
    ...WINDOW_WALLS.flatMap(([l, r, k0]) => courses(l, r, 'paired', k0, 10)),
    ...BLIND_WALLS.flatMap(([l, r, k0]) => courses(l, r, 'blind', k0)),
    ...([[[16.6, -7.4], [12.4, -7.4]], [[58.4, 1.2], [54.1, 1.2]], [[99.1, 26.2], [99.1, 22.3]]] as [UV, UV][]).flatMap(([l, r]) => [
      ...courses(l, r, 'paired', l[0] < 20 ? 1 : 0, 1), ...Array.from({ length: ROWS }, (_, k) => pane(wall(l, r), Math.hypot(r[0] - l[0], r[1] - l[1]) / 2, SILL + k * STOREY, PAIR, 1.65, 2))]),
    ...Array.from({ length: ROWS }, (_, k): RoofPart[] => { const y = SILL + k * STOREY, F = wall([95.8, 22.3], [95.8, 17.2]); return [
      ...[0.75, 1.95, 3.15, 4.35].map((s) => pane(F, s, y, 0.95, 1.65, 1)),
      { type: 'reliefPanels', from: uv(95.8, 22.3), to: uv(95.8, 17.2), y: y - SILL_IN, width: 5.1, panels: [[0.1, 1.27, 2.47, 3.67, 4.87].map((s, i): ReliefBar => [s, 0.05, 0.16, 2.5 + 0.3 * (i % 2), 0.28]).concat(bars(k + 11, 0.2, 5, HEAD_IN + 0.15, STOREY - 0.05, 0.4))], colour: CAST },
      pane(wall([95.8, 47.6], [95.8, 39.7]), 6.9, y, 0.8, 1.65, 1),
    ]; }).flat(),
    ...[2, 3, 4].map((k) => pane(wall([-26.8, 12.2], [-26.8, 28.5]), 0.9, SILL + k * STOREY, 0.8, 1.2, 1)),
    ...[[-24.4, -7.7, 10, 26.1], [17.3, 0.6, 51.7, 35.4], [59.4, 11.5, 93.4, 45.2], [10, 2.7, 17.3, 24.5], [51.7, 13.6, 59.4, 34.6]].map(([a, b, c, d]) => block(rect(a!, b!, c!, d!), L, B - L, DARK)),
    ...loggia([12.4, -10.1], [-26.8, -10.1], five(39.2)), ...loggia([54.1, -1.8], [14.9, -1.8], five(39.2)), ...loggia([95.8, 9.1], [57, 9.1], five(38.8)),
    ...loggia([-26.8, 28.5], [12.4, 28.5], five(39.2)), ...loggia([14.9, 37.8], [54.1, 37.8], five(39.2)), ...loggia([57, 47.6], [95.8, 47.6], five(38.8)),
    ...loggia([-26.8, -10.1], [-26.8, 28.5], [[0.9, 4.4], [29, 37.6]]), ...loggia([95.8, 47.6], [95.8, 9.1], [[0.9, 7.2], [25.8, 31.2], [32, 37.6]]),
    ...loggia([12.4, 0.3], [12.4, -10.1], [[2.6, 9.5]]), ...loggia([54.1, 11.2], [54.1, -1.8], [[5.2, 12.1]]),
    ...loggia([14.9, 26.9], [14.9, 37.8], [[8.4, 10.1]]), ...loggia([57, 37], [57, 47.6], [[8.6, 9.8]]),
    ...loggia([12.4, 26.9], [14.9, 26.9], []), ...loggia([54.1, 37], [57, 37], []), ...loggia([14.9, 0.3], [12.4, 0.3], []), ...loggia([57, 11.2], [54.1, 11.2], []),
    ...[W, M, NW, NE, rect(57, 9.1, 95.8, 34.5), rect(57, 34.5, 57.5, 47.6), rect(95.3, 34.5, 95.8, 47.6), rect(57.5, 47.1, 95.3, 47.6)]  .map((o) => block(o, B, top - B, PLANT)),
    ...WINDOW_ENDS.flatMap(([l, r]) => { const F = wall(l, r); return [F.slab(0, F.length, -0.05, 0.04, B, 1.7, SMOOTH), F.slab(0, F.length, -0.05, 0.04, 35, 1, SMOOTH)]; }),
    block(rect(57.5, 34.5, 95.3, 47.1), B, 3.4, DARK),
    ...WINDOW_ENDS.map(([l, r]) => band(l, r)),
    ...[W, M].map((o) => block(inset(o, 0.45), top, 0.06, GRAVEL)), ...[NW, NE].map((o) => block(o, top, 0.05, GRAVEL)), block(rect(57.45, 9.55, 95.35, 34), top, 0.06, MEMBRANE),
    ...(['stairSW', 'stairSE', 'stairNW', 'stairNE', 'stairEast', 'stairWest'] as const).map((k) => block(PIECES[k].outline, PIECES[k].top, 0.12, k === 'stairWest' || k === 'stairEast' ? GRAVEL : MEMBRANE)),
  ];
}

function margins(): RoofPart[] {
  const strip = (l: UV, r: UV, y0: number, y1: number): RoofPart => { const F = wall(l, r); return F.slab(-0.04, F.length + 0.04, -0.05, 0.05, y0, y1 - y0, SMOOTH); };
  const top = FOOT + ROWS * STOREY, ring = (o: readonly UV[], y0: number, y1: number): RoofPart[] => o.map((r, i) => strip(o[(i + 1) % o.length]!, r, y0, y1));
  return [
    ...ring(PIECES.stairSW.outline, top, 31.35), ...ring(PIECES.stairSE.outline, top, 31.35), ...ring(PIECES.stairEast.outline, top, 31.35), ...ring(PIECES.stairWest.outline, top, 31.35),
    ...ring(PIECES.stairNW.outline, top, 27.7), ...ring(PIECES.stairNE.outline, top, 27.7), ...ring(PIECES.stairEast.outline, 1.95, FOOT), ...ring(PIECES.stairSE.outline, 0, FOOT), ...ring(PIECES.stairSW.outline, 0, FOOT), ...ring(PIECES.stairNE.outline, 3, FOOT),
    ...WINDOW_WALLS.map(([l, r]) => strip(l, r, 5.35, FOOT)), strip([95.8, 22.3], [95.8, 9.1], 5.35, FOOT), strip([95.8, 47.6], [95.8, 39.7], 0, FOOT),
  ];
}

function roofs(): RoofPart[] {
  const t = SLAB.top, cell = (u: number): RoofPart[] => [
    block(rect(u - 2, 36.4, u + 2, 45.6), 32.5, 4.4, '#565a5a'), block(rect(u - 2.1, 36.3, u + 2.1, 45.7), 36.9, 0.35, STEEL),
    { type: 'block', outline: circle(uv(u, 41), 1.75, 12), y: 37.2, height: 1.35, colour: '#b9b6a4' }, { type: 'block', outline: circle(uv(u, 41), 1.5, 12), y: 38.55, height: 0.04, colour: DARK },
  ];
  return [
    block(rect(3.8, 5.9, 12.2, 13.5), t, 11.4, SMOOTH), block(rect(4.3, 6.4, 11.7, 13), t + 11.4, 0.1, DARK),
    ...[rect(3.8, 5.9, 12.2, 6.3), rect(3.8, 13.1, 12.2, 13.5), rect(3.8, 6.3, 4.2, 13.1), rect(11.8, 6.3, 12.2, 13.1)].map((o) => block(o, t + 11.4, 0.7, SMOOTH)),
    block(rect(32.3, 15.7, 38.7, 23), t, 4.4, '#c2bfb6'), block(rect(32.1, 15.5, 38.9, 23.2), t + 4.4, 0.18, MEMBRANE),
    ...[60.2, 64.6, 69, 75.2, 79.6, 84, 88.4].flatMap(cell),
    block(rect(72.5, 16.4, 84.5, 21.6), t, 4.3, '#c4c5c2'), block(rect(73, 16.9, 77, 21.1), t + 4.3, 0.08, DARK),
    ...([[59.5, 14], [62, 13.2], [60.6, 17], [51, 6.6], [52.6, 8.8], [23, 14], [-8, 8], [-14, 18]] as UV[]).flatMap(([u, v], i): RoofPart[] => [
      block(rect(u - 0.7, v - 0.7, u + 0.7, v + 0.7), t, 0.9, '#b3b2ab'), { type: 'block', outline: circle(uv(u, v), 0.45, 8), y: t + 0.9, height: i < 5 ? 2.2 : 0.7, colour: '#c6c6c1' }]),
    block(rect(-59.9, -35.4, -31, 11.7), PIECES.lectures.top, 0.08, GRAVEL), ...[-52, -45].map((u) => block(rect(u, -8, u + 3.4, -6.6), PIECES.lectures.top, 0.5, STEEL)),
    block(rect(-15.8, -29.6, 26.8, -10.2), PIECES.auditoriums.top, 0.08, MEMBRANE), ...([[2, -22], [6, -20], [18, -16]] as UV[]).map(([u, v]) => block(rect(u, v, u + 1.6, v + 1.2), PIECES.auditoriums.top, 0.8, STEEL)),
    block(rect(-15.8, -43.4, 15.8, -30.4), PIECES.entrance.top, 0.06, MEMBRANE), block(rect(12.8, -9, 26.8, -2), PIECES.link.top, 0.06, MEMBRANE),
    block(rect(-34.7, 12.6, -27, 28), PIECES.southWest.top, 0.08, GRAVEL),
    { type: 'parapet', parts: [uv(...PIECES.low.at)], height: 0.35, depth: 0.35 }, { type: 'parapet', parts: [uv(...PIECES.lectures.at)], height: 0.3, depth: 0.4 },
    { type: 'parapet', parts: [uv(...PIECES.auditoriums.at), uv(...PIECES.lecturesWest.at), uv(...PIECES.southWest.at), uv(...PIECES.link.at)], height: 0.3, depth: 0.35 },
  ];
}

const RIBBONS = [3.2, 7.25, 11.3], RIBBON = 1.35, NORTH_BAYS = 6;
function lowBlock(): RoofPart[] {
  const F = wall([-27.2, -46.6], [-72.4, -46.6], [-50, -40]), bay = F.length / NORTH_BAYS, out = 0.5;
  const bandsOf = (G: Face, s0: number, s1: number, rows: readonly number[], t: number): RoofPart[] => [0, ...rows.map((y) => y + RIBBON)].map((y0, i): RoofPart => G.slab(s0, s1, -0.05, t, y0, (rows[i] ?? 14.85) - y0, CONCRETE));
  const W = wall([-72.4, -46.6], [-72.4, 25], [-50, 0]), S = wall([-72.4, 25], [-35.2, 25], [-50, 0]);
  return [
    ...bandsOf(F, 0, F.length + out, RIBBONS, out),
    ...nearOnly(RIBBONS.map((y) => F.slab(0, F.length + out, out - 0.02, out + 0.12, y + RIBBON, 0.14, RIM))),
    ...RIBBONS.flatMap((y) => Array.from({ length: NORTH_BAYS }, (_, i): RoofPart[] => [pane(F, (i + 0.5) * bay, y, bay - 0.7, RIBBON, 4), F.slab(i * bay - 0.35, i * bay + 0.35, 0, out - 0.12, y, RIBBON, CONCRETE)]).flat()),
    ...bandsOf(W, -out, 4.4, [11.3], out), pane(W, 2.2, 11.3, 4.2, RIBBON, 3),
    ...([[-42.1, -33.6, -76.9, 13.7, 8.4, 3.6], [-33, -19.4, -76.2, 14.1, 0, 0], [-19.4, -9.4, -77, 14.4, 0, 0], [3.6, 11.6, -76.4, 14.1, 0, 0], [12.2, 19.2, -76.7, 13.8, 3.6, 8]] as const).map(([v0, v1, u, topY, y0, y1]): RoofPart => ({
      type: 'crystal', colour: SMOOTH, corners: [[u, v0, y0], [-72.3, v0, y0], [u, v1, y1], [-72.3, v1, y1], [u, v0, topY], [-72.3, v0, topY], [u, v1, topY], [-72.3, v1, topY]].map(([a, b, y]) => { const [x, z] = uv(a!, b!); return [x, y!, z] as const; }) })),
    ...nearOnly(([[-33.5, -42.1, -76.9, 4, 13.7], [-19.4, -33, -76.2, 0, 14.1], [-9.4, -19.4, -77, 0, 14.4], [11.6, 3.6, -76.4, 0, 14.1], [19.2, 12.2, -76.7, 8, 13.8], [3.6, -9.4, -76.6, 0, 10.4]] as const).flatMap(([v1, v0, u, y0, y1]) => {
      const G = wall([u, v0], [u, v1], [-50, 0]), n = Math.round(G.length / 2.4); return Array.from({ length: n - 1 }, (_, i) => { const q = ((i + 1) * G.length) / n; return G.slab(q - 0.02, q + 0.02, -0.02, 0.012, y0 + 0.02, y1 - y0 - 0.04, RIM); });
    })),
    block(rect(-76.6, -9.4, -72.3, 3.6), 0, 10.4, SMOOTH), block(rect(-76.9, -9.4, -72.3, 3.6), 12.9, 1.9, SMOOTH), pane(wall([-72.4, -9.4], [-72.4, 3.6], [-50, 0]), 6.5, 10.5, 12.4, 2.3, 6),
    ...[-39, 16].map((v) => pane(wall([-72.4, v - 2.5], [-72.4, v + 2.5], [-50, 0]), 2.5, 3.15, 4.4, 0.8, 3)),
    ...[6, 9, 21, 24, 30].map((s) => pane(S, s, 10.4, 1.1, 1.1, 1)), ...[5, 14, 23, 32].map((s) => pane(S, s, 4.2, 2.6, 1.3, 2)),
    ...[2.2, 4.6, 7].map((s) => pane(wall([-35.2, 28.5], [-26.8, 28.5], [-30, 20]), s, 15.8, 0.9, 1.1, 1)), ...[4.4, 9].map((s) => pane(wall([-35.2, 11.7], [-35.2, 28.5], [-30, 20]), s, 15.8, 0.9, 1.1, 1)),
  ];
}

const KEYS: ReliefBar[][] = [0, 1].map((m) => ([[0.05, 0.08, 0.13, 1.74, 0.13], [1.27, 0.08, 0.13, 1.74, 0.13], [0.18, 1.68, 0.62, 0.14, 0.13], [0.67, 0.5, 0.13, 1.2, 0.13], [0.3, 0.08, 0.13, 1.35, 0.13], [0.3, 0.08, 0.4, 0.13, 0.13],
  [0.93, 0.45, 0.13, 1.37, 0.13], [0.93, 1.68, 0.36, 0.14, 0.13], [0.8, 0.08, 0.13, 0.62, 0.13]] as ReliefBar[]).map(([s, y, w, h, o]): ReliefBar => (m ? [+(1.45 - s - w).toFixed(2), y, w, h, o] : [s, y, w, h, o])));

function entrance(): RoofPart[] {
  const F = wall([16.2, -44], [-16.2, -44], [0, -34]), B = wall([8.9, -47], [-16.2, -47], [0, -34]), G = wall([16.2, PASSAGE.glass], [-16.2, PASSAGE.glass], [0, -30]);
  const floor = PASSAGE.floor, bay = 5.2, chance = (i: number) => { const x = Math.sin(i * 91.7) * 9301.3; return x - Math.floor(x); };
  const cubes: RoofPart[] = Array.from({ length: 27 * 7 }, (_, i) => { const c = i % 27, r = Math.floor(i / 27), a = 0.32 + 0.12 * chance(i); return G.slab(0.1 + c * 0.45, 0.1 + c * 0.45 + a, -0.02, 0.06 + 0.42 * chance(i + 500), floor + r * 0.45, a, i % 3 ? CAST : SMOOTH); });
  return [
    ...Array.from({ length: 7 }, (_, i): RoofPart[] => { const s = -0.4 + i * bay, w = Math.min(bay - 0.6, F.length - s - 0.35); return [pane(F, s + 0.3 + w / 2, 6.5, w, 1.95, 4), F.slab(Math.max(0, s - 0.3), s + 0.3, 0, 0.3, 6.45, 2, SMOOTH)]; }).flat(),
    F.slab(0, F.length, -0.05, 0.42, 8.45, 2.1, SMOOTH), ...nearOnly([F.slab(0, F.length, 0.4, 0.52, 10.42, 0.13, STEEL)]),
    ...nearOnly(lettering(F, 12.6, 9.15, 0.44, 'TEMERTY FACULTY OF MEDICINE', '#2c2b2a', { bold: 0.24, t: 0.4, deep: 0.1 })),
    { type: 'reliefPanels', from: uv(8.9, -47), to: uv(-16.2, -47), y: 4.12, width: 1.45, panels: KEYS, colour: CAST },
    ...nearOnly([B.slab(0, B.length, -0.02, 0.05, 6.03, 0.12, DARK), B.slab(0, B.length, -0.02, 0.2, 6.15, 0.36, SMOOTH)]),
    ...[-10.8, -6, -1.2, 3.6].map((u) => block(rect(u - 0.32, -46.6, u + 0.32, -45.96), floor - 0.05, PASSAGE.ceiling - floor + 0.05, SMOOTH)),
    ...[0, 1, 2, 3].map((i) => pane(G, 14.9 + i * 4.9, floor + 0.1, 4.6, 2.95, 4, 2, 0.1)),
    ...nearOnly(cubes),
    pane(wall([18.4, PASSAGE.glass], [16.2, PASSAGE.glass], [17, -32]), 1.1, floor + 0.1, 1.9, 2.95, 1, 2, 0.1),
  ];
}

const flight = (at: (d0: number, d1: number) => UV[], n: number, run: number): RoofPart[] =>
  Array.from({ length: n }, (_, i) => block(at(i * run, (i + 1) * run), 0, +(PASSAGE.floor * (1 - (i + 1) / (n + 1))).toFixed(3), GRANITE));

function forecourt(): RoofPart[] {
  const h = PASSAGE.floor, steps = 5, run = 0.34, north = -57, lap = 0.05, rail = (u: number): RoofPart[] => {
    const at = (v: number, y: number, r: number) => { const [x, z] = uv(u, v); return [[x - r, y - r, z], [x + r, y - r, z], [x, y + r, z]] as const; };
    return nearOnly([{ type: 'crystal', colour: STEEL, corners: [...at(north + 0.5, h + 0.95, 0.03), ...at(north - 1.9, 0.95, 0.03)] },
      ...[[north + 0.4, h], [north - 1.8, 0]].map(([v, y]) => block(rect(u - 0.025, v! - 0.025, u + 0.025, v! + 0.025), y!, 0.95, STEEL))]);
  };
  const wedge = (u0: number, u1: number, v0: number, v1: number): RoofPart => ({ type: 'crystal', colour: PAVING, corners: ([[u0, v0, 0], [u1, v0, 0], [u0, v1, 0], [u1, v1, 0], [u0, v1, h], [u1, v1, h]] as const).map(([u, v, y]) => { const [x, z] = uv(u, v); return [x, y, z] as const; }) });
  const C: LocalXZ = uv(-23, -61.3), blades = 4, parts = 26, tall = 7.4;
  const blade = (b: number, k: number): RoofPart => {
    const ring = (i: number): (readonly [number, number, number])[] => {
      const q = (2 * Math.PI * b) / blades + (Math.PI * i) / parts, r = 1.2, c = Math.cos(q), s = Math.sin(q), y = (tall * i) / parts;
      return [[C[0] - s * 0.13, y, C[1] + c * 0.13], [C[0] + s * 0.13, y, C[1] - c * 0.13], [C[0] + c * r - s * 0.07, y, C[1] + s * r + c * 0.07], [C[0] + c * r + s * 0.07, y, C[1] + s * r - c * 0.07]];
    };
    return { type: 'crystal', colour: '#a6a298', corners: [...ring(k), ...ring(k + 1)] };
  };
  return [
    block(rect(-20.92, north + 0.08, 4.32, -46.9), 0, h, PAVING), block(rect(-16.2, -47.27, PASSAGE.end - 0.08, PASSAGE.glass), 0, h, PAVING),
    ...flight((a, b) => rect(-21, north - b, -7.4, north - a + lap), steps, run),
    ...flight((a, b) => rect(-21 - b, north, -21 - a + lap, -47.2), steps, run),
    ...flight((a, b) => rect(PASSAGE.end + a - lap, -47.35, PASSAGE.end + b, PASSAGE.glass), steps, run),
    ...[-20.2, -17, -13.8, -10.6, -8].flatMap(rail),
    wedge(-6.3, 1.4, -67.1, north + 0.1),
    block(rect(-7.45, -63.55, -6.25, -56.9), 0, 0.86, GRANITE), block(rect(-7.45, -65, -6.25, -63.5), 0, 0.45, GRANITE),
    block([[-21, -58.65], [-21, -57.65], [-43.65, -62.15], [-43.65, -63.15]], 0, 0.86, GRANITE), block([[-21, -59.5], [-21, -58.6], [-43.65, -63.1], [-43.65, -64]], 0, 0.45, GRANITE),
    block([[-12.25, -64.95], [-11.45, -65.3], [-18.85, -84.35], [-19.65, -84.05]], 0, 0.54, GRANITE),
    block(rect(1.4, -66.6, 4.4, north), 0, 0.4, '#5c5346'), ...Array.from({ length: 16 }, (_, i): RoofPart => {
      const c = uv(2 + 1.8 * ((i * 0.618) % 1), -66.1 + i * 0.56), r = 0.55 + 0.2 * ((i * 0.37) % 1), h = 0.75 + 0.45 * ((i * 0.73) % 1);
      return { type: 'crystal', colour: ['#5f6d44', '#6c7549', '#7a7a4a', '#566340'][i % 4]!, corners: [...circle(c, r, 6, i).map(([x, z]) => [x, 0.35, z] as const), ...circle(c, r * 1.1, 6, i + 0.4).map(([x, z]) => [x, 0.35 + h * 0.6, z] as const), [c[0], 0.35 + h, c[1]]] };
    }),
    ...Array.from({ length: blades * parts }, (_, i) => blade(i % blades, Math.floor(i / blades))),
  ];
}

function foot(): RoofPart[] {
  const N = wall([95.8, 9.1], [58.4, 9.1]), E = wall([95.8, 22.3], [95.8, 9.1]), LOW: ReliefBar[][] = [1, 2, 3].map((s) => bars(s + 30, 0, 1.6, 0.05, 1.75, 0.27));
  const relief = (l: UV, r: UV, y: number): RoofPart => ({ type: 'reliefPanels', from: uv(...l), to: uv(...r), y, width: 1.6, panels: LOW, colour: CAST });
  return [
    ...Array.from({ length: 7 }, (_, i) => pane(N, 2.95 + i * 5.2, 2.9, 4.5, 2.35, 3)), ...[2.4, 6.6, 10.8].map((s) => pane(E, s, 2.9, 3.6, 2.35, 3)),
    ...[0.35, 4.5, 8.7, 12.9].map((s) => E.slab(s - 0.35, s + 0.35, 0, 0.18, 0, 5.3, SMOOTH)), ...Array.from({ length: 8 }, (_, i) => N.slab(i * 5.2, i * 5.2 + 0.7, 0, 0.18, 0, 5.3, SMOOTH)),
    block(rect(84.4, 7.7, 97.3, 9.2), 0.8, 1.85, SMOOTH), block(rect(95.7, 9.1, 97.3, 22.4), 0.8, 1.85, SMOOTH), block(rect(84.9, 8.2, 96.7, 9.2), 0, 0.9, RIM), block(rect(95.7, 9.1, 96.7, 22.4), 0, 0.9, RIM),
    relief([97.3, 7.7], [84.4, 7.7], 0.85), relief([97.3, 22.3], [97.3, 7.7], 0.85), relief([99.1, 39.7], [99.1, 26.4], 0.1),
    ...nearOnly(lettering(E, 2.2, 5.55, 0.42, 'TEMERTY FACULTY OF MEDICINE', '#2c2b2a', { bold: 0.24, t: 0, deep: 0.08 })),
    ...link(),
    ...([[[-26.8, 28.5], [11.6, 28.5]], [[14.9, 37.8], [53.1, 37.8]], [[57, 47.6], [95.8, 47.6]]] as [UV, UV][]).flatMap(([l, r]) => Array.from({ length: 6 }, (_, i) => pane(wall(l, r), 4 + i * 6.1, 2.6, 3.4, 1.7, 3))),
    ...Array.from({ length: 3 }, (_, i): RoofPart[] => { const G = wall([48.6, -1.8], [27.4, -1.8]); return [pane(G, 3.8 + i * 6.8, 0.3, 5.6, 3.2, 4, 2), G.slab(i * 6.8 + 0.1, i * 6.8 + 0.8, 0, 0.35, 0, 4.4, SMOOTH)]; }).flat(),
    block(rect(49, -7, 65.3, -6.6), 4.35, 1.2, SMOOTH), block(rect(64.9, -7, 65.3, 9.1), 4.35, 1.2, SMOOTH), block(rect(48.9, -7, 49.3, -1.8), 4.35, 1.2, SMOOTH),
    ...([[50, -6], [57.4, -6], [64.4, -6], [64.4, 1.4]] as UV[]).map(([u, v]) => block(rect(u - 0.28, v - 0.28, u + 0.28, v + 0.28), 0, 4.4, SMOOTH)),
  ];
}
function link(): RoofPart[] {
  const F = wall([27.2, -9.5], [16.6, -9.5], [22, -5]), E = wall([27.2, -1.8], [27.2, -9.5], [22, -5]), R = wall([27.2, -4.2], [16.6, -4.2], [22, -3]), C: [number, number] = [5.4, 1.9];
  return [
    ...[0.9, 2.15, 3.4, 4.65, 5.9, 7.15].map((s) => pane(E, s, 5.6, 1, 1.75, 1)),
    { type: 'reliefPanels', from: uv(27.2, -1.8), to: uv(27.2, -9.5), y: 3.75, width: 7.7, colour: CAST, panels: [[...[0.2, 1.45, 2.7, 3.95, 5.2, 6.45].map((s, i): ReliefBar => [s, 1.4, 0.15, 2.5 + 0.3 * (i % 2), 0.26]), ...bars(3, 0.1, 7.6, 0.05, 1.5, 0.36), ...bars(8, 0.1, 7.6, 3.75, 6.4, 0.36)]] },
    ...[[26.9, -9.2], [26.9, -4.6]].map(([u, v]) => block(rect(u! - 0.3, v! - 0.3, u! + 0.3, v! + 0.3), 0, 3.65, SMOOTH)), F.slab(0, 10.6, -0.05, 0.02, 3.6, 0.2, SMOOTH),
    ...nearOnly(Array.from({ length: 11 }, (_, i): RoofPart => { const q = (i * 2 * Math.PI) / 11, r = 0.8 + 0.5 * ((i * 7) % 3) / 2, w = 0.2; return R.solid([[C[0] + Math.cos(q + w) * 0.25, C[1] + Math.sin(q + w) * 0.25], [C[0] + Math.cos(q + w) * r, C[1] + Math.sin(q + w) * r], [C[0] + Math.cos(q - w) * r * 0.8, C[1] + Math.sin(q - w) * r * 0.8]], 0, 0.1 + 0.05 * (i % 3), i % 2 ? RIM : CAST); })),
  ];
}

export default {
  osm: 'w23433615',
  name: 'Medical Sciences Building',
  wall: CONCRETE, roof: MEMBRANE, trim: FRAME, glass: GLASS,
  style: 'blank', surface: 'panel', mortar: '#8f8b81',
  facades: WINDOW_WALLS.map(([l, r]) => pairs(l, r)),
  wallColours: [
    { parts: [uv(...PIECES.slab.at)], colour: BEHIND }, ...(['stairSW', 'stairSE', 'stairNW', 'stairNE', 'stairEast', 'stairWest'] as const).map((k) => ({ parts: [uv(...PIECES[k].at)], colour: BEHIND })),
  ],
  doors: [
    ...[-3.6, -1.6, 0.6].map((u) => ({ wall: uv(u, PASSAGE.glass), width: 1.8, height: 3.3, shape: 'rect' as const })),
    { wall: uv(27.2, -16), width: 2.4, height: 2.6, shape: 'rect' }, { wall: uv(18.6, -4.2), width: 1.8, height: 2.5, shape: 'rect' }, { wall: uv(56.2, 1.2), width: 2.8, height: 2.8, shape: 'rect' },
    { wall: uv(82, 9.1), width: 1.4, height: 2.5, shape: 'rect' }, { wall: uv(99.1, 24.6), width: 1.5, height: 2.2, shape: 'rect' },
    { wall: uv(-74.6, -39.6), width: 2.2, height: 2.5, shape: 'rect' }, { wall: uv(-74.6, 16.4), width: 2.2, height: 2.5, shape: 'rect' },
  ],
  roofParts: [...slab(), ...margins(), ...roofs(), ...lowBlock(), ...entrance(), ...foot(), ...forecourt()],
} satisfies BuildingProfile;
