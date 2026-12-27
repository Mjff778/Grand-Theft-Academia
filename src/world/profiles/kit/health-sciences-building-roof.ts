import type { RoofPart } from '../../appearance/profile.ts';
import type { StripWindow } from '../../appearance/parts/strip-windows.ts';
import {
  BACK, box, column, COPPER, COPPER_PALE, course, EAST, EAVES, FRAME, LEDGE, LEN, NORTH, p3, PENT, range, ROOF, ROOFING, sides, SOFFIT, SOUTH, strut, tint, TOP, WELLS, WEST, WHITE, WIDE, type Front, type Solid,
} from './health-sciences-building-plan.ts';
import { nearOnly } from './near-only.ts';

const INNER = '#b9bdae', METAL = '#c9cdca', GREY = '#8f9695', DUCT = '#d6d3c8';
type Rect = readonly [s0: number, d0: number, s1: number, d1: number];

const [NW, SW, NE, SE] = WELLS;
const SLAB: readonly Rect[] = [
  [0, 0, LEN, NW.d0], [0, NW.d0, NW.s0, NW.d1], [NW.s1, NW.d0, NE.s0, NW.d1], [NE.s1, NE.d0, LEN, NE.d1], [0, NW.d1, NE.s0, NE.d1], [0, NE.d1, LEN, SE.d0],
  [0, SE.d0, SE.s0, SW.d0], [SE.s1, SE.d0, LEN, SE.d1], [0, SW.d0, SW.s0, SW.d1], [SW.s1, SW.d0, SE.s0, SW.d1], [0, SW.d1, LEN, WIDE],
];

function terrace(): RoofPart[] {
  const parts: RoofPart[] = [], o = 0.03;
  parts.push(box(-o, -o, LEN + o, 0.4, LEDGE - 0.02, LEDGE + 0.06, COPPER), box(-o, WIDE - 0.4, LEN + o, WIDE + o, LEDGE - 0.02, LEDGE + 0.06, COPPER), box(-o, 0.38, 0.4, WIDE - 0.38, LEDGE - 0.02, LEDGE + 0.06, COPPER), box(LEN - 0.4, 0.38, LEN + o, WIDE - 0.38, LEDGE - 0.02, LEDGE + 0.06, COPPER));
  parts.push(box(0.35, 0.35, LEN - 0.35, 1.95, LEDGE - 0.3, LEDGE - 0.06, '#8d8f88'));
  const post = (s: number, d: number): RoofPart => box(s - 0.11, d - 0.2, s + 0.11, d + 0.2, LEDGE, SOFFIT + 0.02, WHITE), side = (s: number, d: number): RoofPart => box(s - 0.2, d - 0.11, s + 0.2, d + 0.11, LEDGE, SOFFIT + 0.02, WHITE);
  for (const k of range(13)) for (const d of [0.55, WIDE - 0.55]) parts.push(post(Math.min(LEN - 0.55, Math.max(0.55, column(k))), d));
  for (const s of [0.55, LEN - 0.55]) for (const i of [1, 2]) parts.push(side(s, (i * WIDE) / 3));
  const u = ROOF - 0.32;
  for (const [a, b, c, d] of SLAB) {
    const e = [a === 0 ? 0.04 : a, b === 0 ? 0.04 : b, c === LEN ? LEN - 0.04 : c, d === WIDE ? WIDE - 0.04 : d] as const;
    parts.push(box(e[0], e[1], e[2], e[3], SOFFIT, u, '#969cab'), box(e[0], e[1], e[2], e[3], u, ROOF - 0.04, ROOFING));
  }
  const edge = (y0: number, y1: number, t: number, c: string): RoofPart[] => [box(-t, -t, LEN + t, 0.3, y0, y1, c), box(-t, WIDE - 0.3, LEN + t, WIDE + t, y0, y1, c), box(-t, 0.28, 0.3, WIDE - 0.28, y0, y1, c), box(LEN - 0.3, 0.28, LEN + t, WIDE - 0.28, y0, y1, c)];
  parts.push(...edge(SOFFIT - 0.02, SOFFIT + 0.14, 0.03, WHITE), ...edge(SOFFIT + 0.14, ROOF - 0.12, 0, COPPER), ...edge(ROOF - 0.12, ROOF + 0.05, 0.05, COPPER_PALE));
  for (const w of WELLS) { const k = 0.16, y0 = SOFFIT - 0.02, y1 = ROOF + 0.2; parts.push(box(w.s0 - k, w.d0 - k, w.s1 + k, w.d0, y0, y1, COPPER_PALE), box(w.s0 - k, w.d1, w.s1 + k, w.d1 + k, y0, y1, COPPER_PALE), box(w.s0 - k, w.d0, w.s0, w.d1, y0, y1, COPPER_PALE), box(w.s1, w.d0, w.s1 + k, w.d1, y0, y1, COPPER_PALE)); }
  const windows: StripWindow[] = [], sill = LEDGE + 0.62, high = SOFFIT - 0.12 - sill;
  const ribbon = (W: Front, v0: number, v1: number, t: number, n: number, seed: number): void => { for (const i of range(n)) { const [left, right] = sides(W, v0 + ((v1 - v0) * i) / n, v0 + ((v1 - v0) * (i + 1)) / n, t); windows.push({ left, right, y: sill, height: high, glass: tint(i + seed, 1) }); } };
  ribbon(NORTH, NW.s1 + 0.3, NE.s0 - 0.3, -BACK, 40, 0); ribbon(SOUTH, SW.s1 + 0.3, SE.s0 - 0.3, -BACK, 40, 3);
  ribbon(WEST, NW.d1 + 0.3, SW.d0 - 0.3, -BACK, 10, 1); ribbon(EAST, NE.d1 + 0.3, SE.d0 - 0.3, -BACK, 6, 2);
  parts.push({ type: 'stripWindows', windows, colour: FRAME, bar: 0.08, deep: 0.09, out: 0.03 });
  return parts;
}

function plantFloor(): RoofPart[] {
  const { s0, d0, s1, d1 } = PENT, e = EAVES, y0 = ROOF - 0.05, y1 = TOP - 0.5, parts: RoofPart[] = [], fin = 0.28, deep = e - 0.03;
  parts.push(box(s0 - e, d0 - e, s1 + e, d1 + e, TOP - 0.52, TOP - 0.06, ROOFING), box(s0 - e + 0.02, d0 - e + 0.02, s1 + e - 0.02, d1 + e - 0.02, TOP - 0.56, TOP - 0.5, '#9ea394'));
  const k = 0.3, o = 0.03, rim = (a: number, b: number, c: string, t: number): RoofPart[] => [box(s0 - e - t, d0 - e - t, s1 + e + t, d0 - e + k, a, b, c), box(s0 - e - t, d1 + e - k, s1 + e + t, d1 + e + t, a, b, c), box(s0 - e - t, d0 - e + k - 0.02, s0 - e + k, d1 + e - k + 0.02, a, b, c), box(s1 + e - k, d0 - e + k - 0.02, s1 + e + t, d1 + e - k + 0.02, a, b, c)];
  parts.push(...rim(TOP - 0.55, TOP - 0.14, COPPER, 0), ...rim(TOP - 0.14, TOP + 0.03, COPPER_PALE, o));
  const row = (W: Front, a: number, b: number, t: number, n: number): void => { for (const i of range(n + 1)) { const v = a + ((b - a) * i) / n; parts.push(course(W, v - fin / 2, v + fin / 2, y0, y1, t + deep, deep + 0.1, WHITE)); } };
  row(NORTH, s0, s1, -d0, 60); row(SOUTH, s0, s1, -(WIDE - d1), 60); row(WEST, d0, d1, -s0, 27); row(EAST, d0, d1, -(LEN - s1), 27);
  for (const [s, d] of [[s0, d0], [s1, d0], [s0, d1], [s1, d1]] as const) parts.push(box(s - (s === s0 ? deep : -0.05), d - (d === d0 ? deep : -0.05), s + (s === s0 ? 0.1 : deep), d + (d === d0 ? 0.1 : deep), y0, y1, WHITE));
  const g = (s1 - s0) / 60;
  parts.push(course(SOUTH, s0 + 11 * g, s0 + 20 * g, y0, y1, -(WIDE - d1) + 0.22, 0.2, '#b9beb9'));
  parts.push({ type: 'scoreLines', faces: [[[s0 + 11 * g, y0], [s0 + 20 * g, y0], [s0 + 20 * g, y1], [s0 + 11 * g, y1]].map(([s, y]) => p3(s!, d1 + 0.22, y!))], dir: 'courses', pitch: 0.3, width: 0.09, colour: '#8d9491', out: 0.02 });
  parts.push(box(s0, d0, s1, d1, y0, y0 + 0.35, INNER));
  return parts;
}

function services(): RoofPart[] {
  const parts: RoofPart[] = [], small: RoofPart[] = [], y = ROOF, skirt = { s0: 70.6, d0: 8.2, s1: 77.1, d1: 18.3 }, lift = { s0: 72.6, d0: 11.3, s1: 75.8, d1: 17.8 }, h = 1.5;
  parts.push({ type: 'crystal', colour: '#565e60', corners: [p3(skirt.s0, skirt.d0, y - 0.1), p3(skirt.s1, skirt.d0, y - 0.1), p3(skirt.s1, skirt.d1, y - 0.1), p3(skirt.s0, skirt.d1, y - 0.1), p3(lift.s0 - 0.2, lift.d0 - 0.2, y + h), p3(lift.s1 + 0.2, lift.d0 - 0.2, y + h), p3(lift.s1 + 0.2, lift.d1 + 0.2, y + h), p3(lift.s0 - 0.2, lift.d1 + 0.2, y + h)] });
  parts.push(box(lift.s0, lift.d0, lift.s1, lift.d1, y, y + 4, METAL), box(lift.s0 - 0.06, lift.d0 - 0.06, lift.s1 + 0.06, lift.d1 + 0.06, y + 3.85, y + 4.05, '#dfe3e2'));
  small.push(box(73.6, 17.78, 74.5, 17.86, y + 1.5, y + 3.5, '#9da5a6'), box(75.76, 13.4, 75.86, 14.3, y + 1.5, y + 3.5, '#9da5a6'), strut([74.7, 13.5, y + 4], [74.7, 13.5, y + 6.2], 0.06, GREY), strut([74.3, 13.5, y + 5.6], [75.1, 13.5, y + 5.6], 0.04, GREY));
  for (const i of range(7)) { const d = skirt.d0 + 0.8 + i * 1.4; for (const [a, b] of [[skirt.s0, lift.s0 - 0.2], [skirt.s1, lift.s1 + 0.2]] as const) small.push(strut([a, d, y - 0.05], [b, Math.min(Math.max(d, lift.d0), lift.d1), y + h + 0.04], 0.08, '#7f888a')); }
  parts.push(box(70.9, 18.3, 71.9, 25.2, y + 0.35, y + 1.05, DUCT), box(65.6, 24.5, 71.9, 25.2, y + 0.35, y + 1.05, DUCT), box(65.6, 24.5, 66.3, 25.2, y, y + 0.4, DUCT));
  small.push(...[19.4, 21.2, 23, 24.8].map((d) => box(70.8, d - 0.08, 72, d + 0.08, y, y + 0.36, GREY)), ...[67.4, 69.2].map((s) => box(s - 0.08, 24.4, s + 0.08, 25.3, y, y + 0.36, GREY)));
  parts.push(box(70.6, 4.2, 71.8, 5.3, y, y + 1.3, '#dde0dd')); small.push(box(70.5, 4.1, 71.9, 5.4, y + 1.3, y + 1.38, GREY));
  parts.push(box(PENT.s1 - 0.9, 18.6, PENT.s1 + 1.1, 20, TOP - 0.05, TOP + 0.35, '#dde0dd'), box(PENT.s1 + 0.45, 18.7, PENT.s1 + 1.05, 19.9, ROOF, TOP + 0.3, GREY));
  const m = 1.72, wire = '#4c4f4d';
  small.push(...([[m, m, LEN - m, m], [m, WIDE - m + 0.1, LEN - m, WIDE - m + 0.1], [m, m, m, WIDE - m], [LEN - m, m, LEN - m, WIDE - m]] as const).flatMap(([a, b, c, d]): Solid[] => { const l = Math.hypot(c - a, d - b), n = Math.round(l / 4.6); return [strut([a, b, y + 0.28], [c, d, y + 0.28], 0.05, wire), ...range(n + 1).map((i) => strut([a + ((c - a) * i) / n, b + ((d - b) * i) / n, y - 0.05], [a + ((c - a) * i) / n, b + ((d - b) * i) / n, y + 0.4], 0.07, '#c9cbc7'))]; }));
  const vent = (s: number, d: number, top: number): Solid => strut([s, d, top - 0.1], [s, d, top + 0.35], 0.22, '#d9dbd7');
  small.push(...([[6.4, 9.3], [9.2, 12.6], [3.4, 13.2], [11.4, 18.8], [4.9, 19.7], [10.4, 23.3], [79.3, 13.2], [69.2, 9.4], [77.6, 22.8]] as const).map(([s, d]) => vent(s, d, y)), ...([[24.4, 17.1], [28.9, 16.2], [21.6, 23.4], [34.2, 11], [38, 21], [42.1, 13.2], [31.4, 7.8], [53.6, 11.2], [49.7, 21.4], [57, 8], [63.8, 16], [45.6, 6.9], [22.4, 24.1]] as const).map(([s, d]) => vent(s, d, TOP)));
  return [...parts, ...nearOnly(small)];
}

export const roofs = (): RoofPart[] => [...terrace(), ...plantFloor(), ...services()];
