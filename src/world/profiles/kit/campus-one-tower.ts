import type { RoofPart } from '../../appearance/profile.ts';
import { bar, nearOnly, range, type P3, type Side } from './baldwin-north-pieces.ts';
import { rect, type AB } from './baldwin-north-plan.ts';
import { at, C1, CORE, NORTH, SOUTH } from './campus-one-plan.ts';
import { clad, columns, curtain, handler, K, PANEL, roof, SOFFIT, strips, type Strip } from './campus-one-pieces.ts';

const { top, core, north: N, south: S, nw, ne, box, stair, west, east } = C1, MINT = '#87948d', STEEL = '#737a7f', LIFT = '#77797d';
const { front, back, west: w, east: e } = K, roofs = { colour: PANEL, surface: 'metal' as const };
const wall = (s: Side, y0: number, ...parts: (RoofPart | RoofPart[])[]): RoofPart[] => [...clad(s, y0, top + 0.45), ...parts.flat()];
const slots = (): RoofPart[] => {
  const lane = front(S.west.a1, S.east.a0, S.slot), college = back(N.slot.a0, N.slot.a1, N.slot.b), side = w(core.a0, core.b1 - 0.3, S.west.b0);
  return [
    curtain(lane, S.west.a1 + 0.05, S.east.a0 - 0.05, at(2) - 0.2, top, 1.05, STEEL, 2.28), ...clad(lane, top, top + 0.45),
    curtain(college, N.slot.a0 + 0.05, N.slot.a1 - 0.05, box.top - 0.6, top, 1.05, STEEL, 2.28), ...clad(college, top, top + 0.45),
    curtain(side, core.b1, S.west.b0, west.top, top, 1.05, STEEL, 2.28), ...clad(side, top, top + 0.45),
  ];
};
const EAST_ARM: Strip[] = [
  [26.0, 24, 26], [27.6, 24, 26], [26.0, 23, 24], [30.6, 24, 26], [33.9, 23, 26], [37.1, 23, 26], [26.8, 21, 23], [29.0, 21, 24], [31.1, 22, 24], [33.6, 21, 23], [36.7, 21, 23], [26.3, 18, 21], [29.0, 18, 21], [31.5, 18, 22], [33.2, 19, 21], [37.4, 18, 21],
  [34.0, 17, 19], [27.2, 16, 18], [28.7, 16, 18], [32.0, 16, 18], [34.6, 15, 17], [37.0, 15, 18], [26.6, 13, 16], [29.4, 12, 16], [31.4, 12, 16], [35.0, 12, 15], [37.7, 13, 15], [27.2, 11, 13], [28.9, 10, 12], [31.7, 10, 12], [34.4, 10, 12], [36.9, 10, 13], [26.5, 10, 11], [26.5, 8, 10], [29.4, 8, 10], [32.2, 8, 10], [35.0, 8, 10], [37.5, 8, 10],
];
const WEST_ARM: Strip[] = [[4.9, 23, 26], [5.7, 20, 23], [5.0, 17, 20], [5.8, 15, 17], [4.9, 12, 15], [5.8, 10, 12], [5.1, 8, 10]];
const lane = (): RoofPart[] => {
  const a = front(S.a0, S.west.a1, S.west.b1), b = front(S.east.a0, S.a1, S.east.b1), high = at(26), lounge = (s: Side, p: number, q: number, blank: readonly (readonly [number, number])[]): RoofPart[] => [
    curtain(s, p, q, high + 0.1, top - 0.1, 1.05, '#8d9797', 2.35), ...blank.map(([u, v]) => bar(s.F, u, v, high + 0.1, top - 0.1, 0.17, '#929e9b')),
  ];
  return [
    ...wall(a, at(8), strips(a, WEST_ARM), curtain(a, 8, 12.3, at(8), high, 0.72, STEEL, 2.3), lounge(a, 2.7, S.west.a1 - 0.25, [[0.7, 3.3], [6.5, 7.8], [12.2, 13.4]])),
    ...wall(b, at(8), strips(b, EAST_ARM), lounge(b, S.east.a0 + 0.6, S.a1 - 0.8, [[5, 6.2], [7.3, 8.6]])),
  ];
};
const south = (): RoofPart[] => {
  const a = w(S.a0, S.west.b0, S.west.b1), n = back(S.a0, core.a0, S.west.b0), c = e(S.west.a1, S.slot, S.west.b1), d = w(S.east.a0, S.slot, S.east.b1), f = e(S.a1, S.east.b0, S.east.b1), g = back(core.a1, S.a1, S.east.b0);
  return [
    ...wall(a, at(4), columns(a, [46.9, 49.9], 8, 26, 3), columns(a, [46.9, 49.9], 4, 8, 4)), ...wall(n, at(4)), ...wall(c, at(8), columns(c, [50.2], 8, 26, 5)), ...wall(d, at(8)),
    ...wall(f, at(2)), ...wall(g, east.top, columns(g, [33.2, 37], 5, 26, 6)),
  ];
};
const north = (): RoofPart[] => {
  const a = back(N.a0, N.slot.a0, N.b), b = back(N.slot.a1, N.a1, N.b), c = e(N.a1, N.b, N.b1), bay = w(N.bay.a, N.bay.b0, N.bay.b1), side = w(N.a0, N.bay.b1, N.b1), corner = w(N.a0, N.b, N.bay.b0), rear = front(N.a0, N.a1, N.b1), low = nw.top, y = at(22), high = nw.high;
  return [
    ...wall(a, low, columns(a, [14.2, 11.8, 9.3, 7.2], 8, 27, 7)), ...wall(e(N.slot.a0, N.b, N.slot.b), stair.top), ...wall(w(N.slot.a1, N.b, N.slot.b), stair.top),
    ...wall(b, ne.top, columns(b, [22.7, 25.6], 11, 27, 8), columns(b, [28.6, 31.6], 11, 22, 9), curtain(b, 28.2, N.a1, y, top + 0.45, 0.9, MINT, 1.7)),
    ...wall(c, east.top, curtain(c, N.b, 9.5, y, top + 0.45, 0.95, MINT, 1.7)),
    curtain(bay, N.bay.b0, N.bay.b1, high, top + 0.45, 0.88, MINT, 2.05, 0.06), ...columns(bay, [10.4], 11, 27, 10, 0.3), curtain(back(N.bay.a, N.a0, N.bay.b0), N.bay.a, N.a0, high, top + 0.45, 0.6, MINT, 1.75, 0.06), ...clad(front(N.bay.a, N.a0, N.bay.b1), high, top + 0.45),
    ...wall(corner, high, columns(corner, [5.1], 11, 27, 11)), ...wall(side, at(4), columns(side, [14.4], 11, 27, 12)), ...wall(rear, at(4), columns(rear, [7.4, 9.0], 5, 27, 13, 0.2), columns(rear, [31.7], 5, 26, 14)),
  ];
};
const middle = (): RoofPart[] => {
  const a = w(core.a0, core.b0, core.b1), b = e(core.a1, core.b0, core.b1), tall = core.top + 0.45, over = (s: Side, colour = PANEL): RoofPart[] => clad(s, top, tall, colour), n = core.north, m = core.south;
  return [
    ...clad(a, at(4), tall), ...columns(a, [18.4, 21.2, 24, 26.8, 29.6, 32.4, 35.2, 38.2], 4, 25, 15), ...[21.5, 30, 37.4].map((c) => bar(a.F, a.s(c) - 0.75, a.s(c) + 0.75, 71.3, 73.4, 0.09, '#5d5a57')),
    ...clad(b, east.top, tall), ...columns(b, [22.4, 25.6, 28.4, 31.2, 34, 36.8], 5, 25, 16),
    ...over(back(core.a0, n.a0, core.b0)), ...over(back(n.a1, core.a1, core.b0)), ...over(front(core.a0, m.a0, core.b1), LIFT), ...over(front(m.a1, core.a1, core.b1), LIFT),
    ...over(back(n.a0, n.a1, n.b), LIFT), ...over(w(n.a0, n.b, core.b0), LIFT), ...over(e(n.a1, n.b, core.b0), LIFT), ...over(front(m.a0, m.a1, m.b), LIFT), ...over(w(m.a0, core.b1, m.b), LIFT), ...over(e(m.a1, core.b1, m.b), LIFT),
  ];
};
const tops = (): RoofPart[] => {
  const paver = (list: readonly AB[], y: number): RoofPart[] => nearOnly(list.map(([a, b]) => K.slab(a, b, a + 0.9, b + 0.9, y, y + 0.14, '#c0c0bb'))), y = core.top, t = top;
  const duct = (a: number, b: number, k: number): RoofPart => K.hull('#8f979c', ...range(7).flatMap((i): P3[] => { const v = (i * Math.PI) / 6; return [0, 1.3].map((d): P3 => [a + d, b + k * 1.5 * Math.cos(v), y + 0.2 + 1.7 * Math.sin(v)]); }));
  return [
    ...roof(NORTH, t, [[6.8, 3.8, 8.6, 15.2], [21.8, 3.8, 32.6, 15]], roofs), ...roof(SOUTH, t, [[3.2, 46.2, 16, 50.4], [11, 44.2, 16, 46.2], [31, 41.4, 38.6, 47]], roofs),
    ...roof(CORE, y, [[10.9, 17.4, 18, 28], [10.9, 29, 18, 39.4], [19.4, 17.4, 28.4, 28], [19.4, 29, 28.4, 39.4]], { ...roofs, fill: '#665546' }),
    ...handler(12, 19, 2.2, 6, y, 3), ...handler(25, 18, 2.2, 6, y, 3), ...handler(13.6, 31, 2.2, 6.4, y, 3), ...handler(19.8, 31, 2.2, 6, y, 3), duct(21.2, 15.6, 1), duct(22, 41.6, 1), ...nearOnly([K.slab(20.4, 23, 21.6, 24.2, y, y + 0.9, '#9a9d9c')]),
    K.slab(9.2, 5, 15, 9.6, t, t + 2.4, '#4c5256'), ...nearOnly([10.8, 13.4].flatMap((a) => [K.hull('#23272a', ...range(10).flatMap((k): P3[] => [2.4, 2.55].map((v): P3 => [a + 1.1 * Math.cos(k * 0.628), 7.3 + 1.1 * Math.sin(k * 0.628), t + v]))), K.slab(a - 1.05, 7.22, a + 1.05, 7.38, t + 2.55, t + 2.6, '#8f979c'), K.slab(a - 0.08, 6.25, a + 0.08, 8.35, t + 2.55, t + 2.61, '#8f979c')])),
    K.slab(10.6, 47.5, 12, 49, t, t + 1.6, '#c3c4bc'), K.slab(33.6, 43, 35, 44.4, t, t + 1.6, '#c3c4bc'),
    ...paver([[4, 48], [5.8, 48], [7.6, 48], [32, 46], [36, 42], [37.2, 45]], t), ...paver([[12, 27.5], [16.4, 22], [27, 27], [16.5, 36], [24.6, 34], [27, 38]], y),
  ];
};
export const ceiling = (r: readonly [number, number, number, number], y: number): RoofPart => ({ type: 'block', outline: rect(...r).map(([a, b]) => K.ab(a, b)), y: y - 0.05, height: 0.07, colour: SOFFIT });
export const tower = (): RoofPart[] => [...slots(), ...lane(), ...south(), ...north(), ...middle(), ...tops()];
