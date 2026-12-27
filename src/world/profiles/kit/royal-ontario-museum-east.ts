import type { FacadeRule, LocalXZ, RoofPart, WindowShape } from '../../appearance/profile.ts';
import { lettering, textWidth } from './lettering.ts';
import { nearOnly } from './near-only.ts';
import { ARMS, bar, box, EAST, pt, range, rect, ngon, TOWER, uv, wall, type UV, type Wall } from './royal-ontario-museum-plan.ts';
import { archOutline, corbels, ringStones, shaft, type Face } from './stonework.ts';

export const STONE = '#a99e90';
export const DRESS = '#bdb4a5';
export const JOINT = '#8a8172';
const CARVED = '#998f80';
const PINK = '#9f8879';
export const SEAMED = '#5b6063';
const GUTTER = '#a7aaa8';
const SASH = '#33362f', BRONZE = '#6f5a3c', LEADED = '#2d3b46', DOOR_GLASS = '#3b3a30';
export const GLASS = '#3a4347';

interface Row { sill: number; w: number; h: number; shape?: WindowShape }
export const cut = (walls: readonly Wall[], x: number, { sill, w, h, shape = 'rect' }: Row): FacadeRule => {
  const length = walls[0]!.length;
  return {
    walls: walls.map((v) => v.at), parts: walls.map((v) => v.inside), minLength: 1, add: true, firstSill: sill, floorHeight: 50, rows: 1,
    window: { shape, width: w, height: h, spacing: x ? 2 * x : 100, margin: x ? +Math.max(0.05, (length - 2 * x - w) / 2 - 0.2).toFixed(2) : 0.2 },
  };
};
export const course = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour = STONE): RoofPart =>
  ({ type: 'wallCourse', path: [F.at(s0, out), F.at(s1, out)], y: y0, height: +(y1 - y0).toFixed(3), depth: out + 0.14, surface: 'rough-stone', mortar: JOINT, colour });

const arms = ARMS.map(({ from, to }) => wall('e', EAST.front, (from + to) / 2, to - from));
const pavilions = ARMS.map(({ from, to, end }) => { const [p, q] = end < 0 ? [end, from] : [to, end]; return wall('e', EAST.pavilion, (p + q) / 2, q - p); });
const LOW = { sill: 2.9, w: 1.02, h: 2.7 }, HIGH = { sill: 8.4, w: 1.02, h: 2.8 }, TOPS = { sill: 13.4, w: 0.66, h: 2.25, shape: 'arch' as const };
const LIGHT = 1.36, SMALL = 0.96, BAYS = range(4).map((i) => i * EAST.bay), SIGNS = [-1, 1] as const;
const triple = (k: number, pitch: number): number[] => (k === 0 ? [0, pitch] : [k - pitch, k, k + pitch]);
export const eastWindows: FacadeRule[] = [
  ...BAYS.flatMap((k) => [...triple(k, LIGHT).flatMap((x) => [cut(arms, x, LOW), cut(arms, x, HIGH)]), ...triple(k, SMALL).map((x) => cut(arms, x, TOPS))]),
  cut(pavilions, 0.78, { ...LOW, w: 1.16 }), cut(pavilions, 0.78, { ...HIGH, sill: 8, w: 1.16, h: 3.6 }), cut(pavilions, 0.52, { ...TOPS, w: 0.72 }),
];
const sash = (F: Face, s: number, w: number, y: number, h: number): RoofPart[] =>
  [bar(F, s - w / 2, s + w / 2, y + h * 0.5 - 0.05, y + h * 0.5 + 0.05, -0.16, SASH, -0.27), ...[-1, 1].map((d) => bar(F, s + (d * w) / 6 - 0.025, s + (d * w) / 6 + 0.025, y, y + h, -0.18, SASH, -0.27))];
const cellar = (F: Face, at: readonly number[], w = 1.3): RoofPart =>
  ({ type: 'stripWindows', windows: at.map((s) => ({ left: F.at(s - w / 2, 0.13), right: F.at(s + w / 2, 0.13), y: 0.4, height: 0.7, lights: [1, 1] })), glass: GLASS, colour: SASH, bar: 0.07, deep: 0.05 });
function bay(F: Face, s: number): RoofPart[] {
  const half = 1.5 * LIGHT + 0.02;
  return [
    ...nearOnly([
      ...SIGNS.map((d) => bar(F, s + d * (half + 0.2) - 0.2, s + d * (half + 0.2) + 0.2, 2.62, 11.5, 0.12, DRESS)),
      ...SIGNS.flatMap((d) => [LOW, HIGH].map((r) => bar(F, s + (d * LIGHT) / 2 - 0.17, s + (d * LIGHT) / 2 + 0.17, r.sill, r.sill + r.h, 0.05, DRESS))),
      bar(F, s - half - 0.45, s + half + 0.45, 2.6, 2.9, 0.2, DRESS), bar(F, s - half, s + half, 5.6, 8.4, 0.05, DRESS), bar(F, s - half, s + half, 8.2, 8.4, 0.14, DRESS), bar(F, s - half - 0.4, s + half + 0.4, 11.2, 11.5, 0.12, DRESS),
      bar(F, s - half - 0.5, s + half + 0.5, 11.72, 11.92, 0.26, DRESS), bar(F, s - 1.75, s + 1.75, 6.35, 7.65, 0.07, CARVED),
      ...range(5).map((i) => F.solid([[s - 1.4 + i * 0.7, 6.5], [s - 1.14 + i * 0.7, 7], [s - 1.4 + i * 0.7, 7.5], [s - 1.66 + i * 0.7, 7]], 0, 0.11, i % 2 ? DRESS : PINK)),
      ...[-LIGHT, 0, LIGHT].flatMap((x) => [...sash(F, s + x, LOW.w, LOW.sill, LOW.h), ...sash(F, s + x, HIGH.w, HIGH.sill, HIGH.h)]),
      bar(F, s - 1.55, s + 1.55, 13.18, 13.4, 0.14, DRESS), ...[-SMALL, 0, SMALL].flatMap((x) => [...ringStones(F, s + x, TOPS.w, 15.32, DRESS, { deep: 0.15, out: 0.1, k: 5 }), bar(F, s + x - 0.33, s + x + 0.33, 14.9, 14.98, -0.16, SASH, -0.27)]),
      ...[-1.5, -0.5, 0.5, 1.5].map((x) => bar(F, s + x * SMALL - 0.12, s + x * SMALL + 0.12, 13.4, 15.32, 0.07, DRESS)),
    ]),
    ...corbels(F, s - half - 0.45, s + half + 0.45, 11.5, 0.24, 0.16, 0.22, 0.34, DRESS),
  ];
}
export function strewn(F: Face, s0: number, s1: number, y0: number, y1: number, n: number, clear: (s: number, y: number) => boolean, colours = ['#8a7560', '#9c8c78', '#7c6854', '#c6b8a0', PINK]): RoofPart[] {
  let seed = Math.round((s1 - s0) * 97 + y1 * 13 + n) >>> 0;
  const next = (): number => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  return nearOnly(range(n).flatMap((i) => {
    const w = 0.35 + next() * 0.55, h = 0.1 + next() * 0.14, s = s0 + w / 2 + next() * (s1 - s0 - w), y = y0 + next() * (y1 - y0 - h);
    return clear(s, y) ? [bar(F, s - w / 2, s + w / 2, y, y + h, 0.09, colours[i % colours.length]!)] : [];
  }));
}
const front = ({ F, length }: Wall): RoofPart[] => {
  const e = length / 2, bays = range(7).map((i) => (i - 3) * EAST.bay), off = (s: number): number => Math.min(...bays.map((b) => Math.abs(s - b)));
  return [
    course(F, -e, e, 0, 1.95, 0.12, STONE), ...nearOnly([bar(F, -e, e, 1.95, 2.15, 0.2, DRESS), bar(F, -e, e, 0, 0.3, 0.16, STONE)]), cellar(F, bays.flatMap((s) => [s - 0.95, s + 0.95])), ...bays.flatMap((s) => bay(F, s)),
    bar(F, -e, e, EAST.top - 0.02, EAST.top + 0.14, 0.12, DRESS, -0.5), ...corbels(F, -e + 0.3, e - 0.3, EAST.top - 0.26, 0.24, 0.2, 0.12, 0.5, DRESS),
    ...range(8).map((i) => (i - 3.5) * EAST.bay).filter((s) => Math.abs(s) < e - 1).flatMap((s) => [bar(F, s - 1.45, s + 1.45, EAST.top, EAST.top + 0.42, 0.02, STONE, -0.5), bar(F, s - 1.55, s + 1.55, EAST.top + 0.42, EAST.top + 0.56, 0.12, DRESS, -0.58)]),
    ...strewn(F, -e, e, 2.4, EAST.top - 0.4, 210, (s, y) => (y > 12.2 ? off(s) > 2 || (y > 16.2 && y < 17) : off(s) > 3.1)),
  ];
};
const pavilion = ({ F, length }: Wall): RoofPart[] => {
  const e = length / 2;
  return [
    course(F, -e, e, 0, 1.95, 0.12, STONE), cellar(F, [-0.95, 0.95]), ...nearOnly([bar(F, -e - 0.1, e + 0.1, 1.95, 2.15, 0.2, DRESS)]),
    ...nearOnly([[LOW.sill, LOW.h], [8, 3.6]].flatMap(([y, h]) => [
      bar(F, -1.62, 1.62, y! - 0.3, y!, 0.18, DRESS), bar(F, -1.62, 1.62, y! + h!, y! + h! + 0.35, 0.12, DRESS), bar(F, -0.2, 0.2, y!, y! + h!, 0.05, DRESS), ...SIGNS.flatMap((d) => [bar(F, d * 1.5 - 0.14, d * 1.5 + 0.14, y!, y! + h!, 0.12, DRESS), ...sash(F, d * 0.78, 1.16, y!, h!)]),
    ])),
    ...corbels(F, -1.6, 1.6, 12, 0.24, 0.16, 0.22, 0.34, DRESS), ...nearOnly([bar(F, -1.1, 1.1, 13.18, 13.4, 0.14, DRESS), bar(F, -0.12, 0.12, 13.4, 15.3, 0.07, DRESS), ...SIGNS.flatMap((d) => ringStones(F, d * 0.52, 0.72, 15.29, DRESS, { deep: 0.17, out: 0.1, k: 5 }))]),
    bar(F, -e - 0.08, e + 0.08, EAST.end - 0.02, EAST.end + 0.2, 0.14, DRESS, -0.6), ...strewn(F, -e, e, 2.4, EAST.end - 0.3, 40, (s) => Math.abs(s) > 2.1),
  ];
};

const gables = [wall('n', EAST.north, EAST.axis, 19.8), wall('s', EAST.south, EAST.axis, 19.8)] as const;
const FLAT = 4.2, SHOULDER = 6.6, SHOULDER_Y = 20;
function gable(v: Wall, street: boolean): RoofPart[] {
  const { F } = v, strips = range(9).map((i) => { const y = SHOULDER_Y + i * 0.2, half = FLAT * (1 - i / 9); return { y, half }; });
  const arch = 3.2, spring = 12.8, open = 2.5;
  const lights = [-1.55, 0, 1.55], rows = street ? [[7.5, 4.25]] as const : [[4.9, 1.9], [7.5, 4.25]] as const;
  return [
    course(F, -9.9, 9.9, 0, 1.95, 0.12, STONE), ...(street ? [cellar(F, [-1.66, 0, 1.66])] : []), ...nearOnly([bar(F, -10, 10, 1.95, 2.15, 0.2, DRESS)]),
    { ...course(F, -SHOULDER, SHOULDER, EAST.end - 0.05, SHOULDER_Y, 0.02), depth: 0.75 } as RoofPart, ...strips.map(({ y, half }): RoofPart => ({ ...course(F, -half, half, y, y + 0.2, 0.02), depth: 0.75 }) as RoofPart),
    ...SIGNS.flatMap((d) => [F.solid([[d * FLAT * 1.03, SHOULDER_Y - 0.1], [d * (FLAT + 0.12), SHOULDER_Y + 0.16], [0, EAST.ridge + 0.24], [0, EAST.ridge - 0.12]], -0.85, 0.16, DRESS), bar(F, Math.min(d * FLAT, d * (SHOULDER + 0.1)), Math.max(d * FLAT, d * (SHOULDER + 0.1)), SHOULDER_Y - 0.02, SHOULDER_Y + 0.17, 0.16, DRESS, -0.85)]),
    ...SIGNS.map((d) => bar(F, d < 0 ? -9.95 : SHOULDER, d < 0 ? -SHOULDER : 9.95, EAST.end - 0.02, EAST.end + 0.2, 0.16, DRESS, -0.6)),
    ...ringStones(F, 0, 2 * open + 0.5, spring, DRESS, { deep: 0.45, out: 0.3, k: 14 }), ...nearOnly([...ringStones(F, 0, 2 * open + 0.02, spring, CARVED, { deep: 0.24, out: 0.2, k: 12 }), ...ringStones(F, 0, 2 * arch, spring, DRESS, { deep: 0.14, out: 0.36, k: 14 })]),
    F.solid(archOutline(0, spring - 0.05, 2 * open, spring, open, 12), -0.1, 0.06, CARVED),
    ...nearOnly([
      ...[-1.9, -1, 0, 1, 1.9].flatMap((x, i) => { const h = [0.75, 1.2, 1.45, 1.2, 0.75][i]!; return [...ringStones(F, x, 0.62, spring + 0.25 + h * 0.55, DRESS, { deep: 0.1, out: 0.17, k: 5 }), bar(F, x - 0.16, x + 0.16, spring + 0.15, spring + 0.15 + h * 0.62, 0.19, DRESS), F.solid(archOutline(x, spring + 0.1 + h * 0.6, 0.24, spring + 0.2 + h * 0.6, 0.14, 5), 0, 0.2, DRESS)]; }),
      bar(F, -arch - 0.15, arch + 0.15, spring - 0.62, spring - 0.05, 0.22, DRESS), ...range(18).map((i) => bar(F, -2.45 + i * 0.29, -2.3 + i * 0.29, spring - 0.52, spring - 0.16, 0.27, CARVED)),
      ...SIGNS.flatMap((d) => [bar(F, d * 2.75 - 0.32, d * 2.75 + 0.32, rows[0]![0] - 0.3, spring - 0.6, 0.14, DRESS), bar(F, d * 3.02 - 0.11, d * 3.02 + 0.11, rows[0]![0], spring - 0.6, 0.27, DRESS)]),
      ...SIGNS.map((d) => bar(F, d * 0.775 - 0.17, d * 0.775 + 0.17, rows[0]![0], spring - 0.6, 0.22, DRESS)), bar(F, -arch - 0.3, arch + 0.3, rows[0]![0] - 0.34, rows[0]![0], 0.3, DRESS),
      ...(street ? [] : [bar(F, -2.45, 2.45, 6.8, 7.5, 0.16, DRESS)]),
      ...rows.flatMap(([y, h]) => lights.flatMap((x) => sash(F, x, 1.2, y, h))),
      ...range(6).map((i) => { const q = (Math.PI / 3) * i, p = (r: number, k: number): [number, number] => [0.42 * r * Math.sin(k), 18.55 + 0.72 * r * Math.cos(k)]; return F.solid([p(1, q), p(1, q + Math.PI / 3), p(0.78, q + Math.PI / 3), p(0.78, q)], 0, 0.13, DRESS); }),
    ]),
    ...(street ? [banner(F, -7.4, 2.2, 3.6, 18.4)].flat() : []),
    ...(street ? nearOnly([bar(F, -2.6, 2.6, 5.4, 5.75, 0.16, DRESS), bar(F, -2.7, 2.7, 2.35, 2.7, 0.2, DRESS), ...SIGNS.flatMap((d) => [bar(F, d * 0.83 - 0.15, d * 0.83 + 0.15, 2.7, 5.4, 0.06, DRESS), bar(F, d * 2.4 - 0.16, d * 2.4 + 0.16, 2.7, 5.4, 0.12, DRESS)]), ...[-1.66, 0, 1.66].flatMap((x) => sash(F, x, 1.35, 2.7, 2.7))]) : southDoor(F)),
    ...strewn(F, -9.6, 9.6, 2.4, EAST.end - 0.4, 90, (s, y) => Math.abs(s) > 4 || (y > 16.8 && Math.abs(s) > 0.6)),
  ];
}
function banner(F: Face, s: number, half: number, y0: number, y1: number): RoofPart[] {
  const h = y1 - y0;
  return [bar(F, s - half, s + half, y0, y1, 0.3, '#dfdfdb', 0.2), ...nearOnly([
    bar(F, s - half + 0.3, s + half - 0.3, y0 + h * 0.4, y0 + h * 0.75, 0.33, '#77746a', 0.2), ...[0.88, 0.82].map((q) => bar(F, s - half * 0.55, s + half * 0.55, y0 + h * q, y0 + h * q + 0.42, 0.33, '#26282b', 0.2)),
    ...lettering(F, s - half * 0.82, y0 + 0.6, (half * 1.64) / textWidth('ROM', 1), 'ROM', '#1f2123', { t: 0.31, deep: 0.07, bold: 0.24 }), ...[y0 - 0.08, y1].map((y) => bar(F, s - half - 0.05, s + half + 0.05, y, y + 0.08, 0.36, SASH, 0)),
  ])];
}
const southDoor = (F: Face): RoofPart[] => [
  bar(F, -2.3, 2.3, 0, 3.4, 0.3, DRESS), { type: 'stripWindows', windows: [{ left: F.at(-1.7, 0.32), right: F.at(1.7, 0.32), y: 0.32, height: 2.55, lights: [1, 1, 1] }], glass: DOOR_GLASS, colour: BRONZE, bar: 0.1 },
  bar(F, -2.7, 2.7, 3, 3.45, 1.5, '#4d4a42'), box(rect(EAST.axis - 2.6, EAST.axis + 2.6, EAST.south + 0.05, EAST.south + 1.5), 0, 0.3, DRESS), box(rect(EAST.axis - 2.6, EAST.axis + 2.6, EAST.south + 1.4, EAST.south + 1.85), 0, 0.15, DRESS),
];
const GABLE_ROWS: FacadeRule[] = [
  ...[0, 1.55].map((x) => cut(gables, x, { sill: 7.5, w: 1.2, h: 4.25 })), ...[0, 1.66].map((x) => cut([gables[0]], x, { sill: 2.7, w: 1.35, h: 2.7 })),
  ...[0, 1.55].map((x) => cut([gables[1]], x, { sill: 4.9, w: 1.2, h: 1.9 })),
  ...[3.2, 7.6, 12.4].map((y) => cut([gables[1]], 6.2, { sill: y, w: 0.5, h: 1.7 })),
];

const roof = (v0: number, v1: number): RoofPart[] => {
  const edge = [[32.9, 19.2], [EAST.axis, EAST.ridge - 0.15], [43, 18.9]] as const, foot = 16.8;
  const n = Math.round((v1 - v0) / 0.62);
  return [
    { type: 'crystal', colour: SEAMED, corners: [v0, v1].flatMap((v) => [pt(32.9, v, foot), pt(43, v, foot), ...edge.map(([u, h]) => pt(u, v, h))]) },
    ...nearOnly(range(n + 1).flatMap((i) => { const v = v0 + 0.05 + (i * (v1 - v0 - 0.1)) / n; return ([[0, 1], [1, 2]] as const).map(([p, q]): RoofPart => ({ type: 'crystal', colour: '#4c5154', corners: [edge[p], edge[q]].flatMap(([u, h]) => [-0.03, 0.03].flatMap((k) => [pt(u, v + k, h - 0.05), pt(u, v + k, h + 0.07)])) })); })),
    ...nearOnly(([[43, 46.8], [28.3, 32.9]] as const).map(([p, q]) => box(rect(p, q, v0, v1), 15.4, EAST.top + 0.04, GUTTER))),
  ];
};
const fins = (from: number, to: number): RoofPart[] => {
  const mid = (from + to) / 2;
  return nearOnly(range(6).flatMap((i) => { const v = mid + (i - 2.5) * EAST.bay; return ([[42.9, 46.9, 18.85, 17.7], [33, 28.2, 19.1, 17.9]] as const).map(([p, q, h, l]): RoofPart => ({ type: 'crystal', colour: STONE, corners: [v - 0.25, v + 0.25].flatMap((k) => [pt(p, k, 17), pt(q, k, 17), pt(p, k, h), pt(q, k, l)]) })); }));
};

const T = TOWER, tower = wall('e', T.front, T.mid, T.south - T.north), towerSides = [wall('n', T.north, 47.9, 5), wall('s', T.south, 47.9, 5)];
const centre = wall('e', T.front + 0.1, T.mid, 2 * T.half);
const DOORS = [-1.95, 0, 1.95] as const, MULLION = 1.78;
export const towerWindows: FacadeRule[] = [...towerSides.map((v) => cut([v], 0, { sill: 14.5, w: 0.7, h: 2.2, shape: 'arch' })), ...towerSides.map((v) => cut([v], 0, { sill: 5, w: 0.6, h: 1.5 }))];
const portal = (): RoofPart[] => {
  const { F } = centre, spring = 13.9, open = 2.95;
  const eagle = (s: number): RoofPart[] => [F.solid([[s - 0.2, 6.42], [s + 0.2, 6.42], [s + 0.26, 6.85], [s - 0.26, 6.85]], 0.45, 0.85, DRESS), F.solid([[s - 0.1, 6.8], [s + 0.1, 6.8], [s + 0.08, 7.08], [s - 0.08, 7.08]], 0.55, 0.95, DRESS)];
  return [
    ...ringStones(F, 0, 2 * open + 1.1, spring, DRESS, { deep: 0.5, out: 0.42, k: 16 }), ...ringStones(F, 0, 2 * open + 0.4, spring, CARVED, { deep: 0.36, out: 0.3, k: 14 }), ...nearOnly([...ringStones(F, 0, 2 * open, spring, DRESS, { deep: 0.2, out: 0.2, k: 14 }), ...ringStones(F, 0, 2 * open + 2.1, spring, DRESS, { deep: 0.16, out: 0.5, k: 16 })]),
    F.solid(archOutline(0, spring - 0.05, 2 * open, spring, open, 12), -0.1, 0.05, CARVED),
    ...nearOnly([
      F.solid([[-0.6, 14], [0.6, 14], [0.6, 15.5], [0.35, 15.8], [-0.35, 15.8], [-0.6, 15.5]], 0, 0.14, DRESS), F.solid([[-0.28, 14.2], [0.28, 14.2], [0.24, 15.3], [-0.24, 15.3]], 0.1, 0.3, DRESS), F.solid(archOutline(0, 15.28, 0.34, 15.45, 0.18, 6), 0.1, 0.28, DRESS),
      ...ringStones(F, 0, 1.7, 15.2, DRESS, { deep: 0.12, out: 0.13, k: 10 }), ...SIGNS.flatMap((d) => [[1, 14.05, 0.42, 1.35], [1.55, 14.05, 0.5, 0.95], [2.2, 14.05, 0.55, 0.55], [1.35, 15.35, 0.4, 0.55]].map(([x, y, w, h]) => F.solid([[d * x! - w! / 2, y!], [d * x! + w! / 2, y!], [d * x! + w! * 0.36, y! + h!], [d * x! - w! * 0.36, y! + h!]], 0, 0.17, DRESS))),
      bar(F, -4.25, 4.25, 13.32, 13.9, 0.34, DRESS), ...range(24).map((i) => bar(F, -2.8 + i * 0.236, -2.68 + i * 0.236, 13.42, 13.8, 0.39, CARVED)),
    ]),
    ...SIGNS.flatMap((d) => [bar(F, d * 3.35 - 0.36, d * 3.35 + 0.36, 6.5, 13.35, 0.14, CARVED), ...[2.95, 3.35, 3.75].flatMap((x, i) => shaft(F, d * x, 6.5, 13.36, 0.13, 0.34 + 0.05 * i, DRESS)), ...nearOnly(range(9).map((i) => bar(F, d * 3.55 - 0.14, d * 3.55 + 0.14, 6.9 + i * 0.7, 7.25 + i * 0.7, 0.2, DRESS)))]),
    { type: 'stripWindows', windows: [-MULLION, 0, MULLION].map((x) => ({ left: F.at(x - 0.66, 0.02), right: F.at(x + 0.66, 0.02), y: 6.5, height: 6.82, lights: [1, 1, 1] })), glass: LEADED, colour: '#4a5358', bar: 0.06, deep: 0.1 },
    ...[-2.67, -0.89, 0.89, 2.67].map((x) => bar(F, x - 0.21, x + 0.21, 6.5, 13.35, 0.24, DRESS)),
    ...nearOnly([-MULLION, 0, MULLION].flatMap((x) => range(9).map((i) => bar(F, x - 0.66, x + 0.66, 7.15 + i * 0.68, 7.21 + i * 0.68, 0.14, '#4a5358', 0)))),
    bar(F, -5.05, 5.05, 1.5, 5.95, 0.36, DRESS), bar(F, -5.3, 5.3, 5.95, 6.42, 0.62, DRESS), ...corbels(F, -5, 5, 5.72, 0.24, 0.2, 0.55, 0.5, DRESS),
    ...[-2.95, -0.975, 0.975, 2.95].flatMap((x) => [bar(F, x - 0.27, x + 0.27, 1.5, 6.42, 0.72, DRESS), ...nearOnly([...eagle(x), bar(F, x - 0.35, x + 0.35, 4.3, 4.6, 0.78, DRESS), bar(F, x - 0.34, x + 0.34, 1.5, 1.85, 0.78, DRESS)])]),
    ...nearOnly([...DOORS.flatMap((x) => [bar(F, x - 0.64, x + 0.64, 4.5, 5.6, 0.41, CARVED), ...range(4).map((i) => bar(F, x - 0.5 + i * 0.28, x - 0.34 + i * 0.28, 4.7, 5.4, 0.45, DRESS))]), ...SIGNS.flatMap((d) => range(5).flatMap((i) => [bar(F, d * 4.15 - 0.42, d * 4.15 + 0.42, 1.7 + i * 0.85, 2.4 + i * 0.85, 0.4, CARVED), F.solid([[d * 4.15, 1.76 + i * 0.85], [d * 4.15 + 0.3, 2.05 + i * 0.85], [d * 4.15, 2.34 + i * 0.85], [d * 4.15 - 0.3, 2.05 + i * 0.85]], 0.3, 0.45, DRESS)]))]),
    { type: 'stripWindows', windows: DOORS.map((x) => ({ left: F.at(x - 0.68, 0.38), right: F.at(x + 0.68, 0.38), y: 1.52, height: 2.72, lights: [1, 1] })), glass: DOOR_GLASS, colour: BRONZE, bar: 0.13, deep: 0.1 },
    ...nearOnly(DOORS.flatMap((x) => [bar(F, x - 0.68, x + 0.68, 3.62, 3.72, 0.5, BRONZE, 0.3), bar(F, x - 0.68, x + 0.68, 1.52, 1.85, 0.5, BRONZE, 0.3), ...SIGNS.map((d) => bar(F, x + d * 0.1 - 0.03, x + d * 0.1 + 0.03, 2.3, 2.8, 0.54, '#b99a5e', 0.4))])),
  ];
};
const LETTER = 0.165, NAMES = [['WESTON FAMILY WING', 'AILE DE LA FAMILLE WESTON'], ['HILARY AND GALEN WESTON WING', 'AILE HILARY ET GALEN WESTON']] as const;
const towerFront = (): RoofPart[] => {
  const { F } = tower, e = (T.south - T.north) / 2, G = centre.F;
  return [
    course(F, -e, e, 0, 2.2, 0.16, DRESS), ...SIGNS.flatMap((d) => [bar(F, d < 0 ? -e : T.half, d < 0 ? -T.half : e, 6.4, 6.6, 0.12, DRESS)]),
    bar(G, -T.half, T.half, T.high - 0.02, T.high + 0.24, 0.2, DRESS, -0.7), ...SIGNS.map((d) => bar(F, d < 0 ? -e - 0.12 : T.half, d < 0 ? -T.half : e + 0.12, T.low - 0.02, T.low + 0.22, 0.16, DRESS, -0.7)),
    ...nearOnly([bar(G, -4.7, 4.7, 20.55, 21.95, 0.1, PINK), bar(G, -4.8, 4.8, 21.95, 22.1, 0.16, DRESS), bar(G, -4.8, 4.8, 20.4, 20.55, 0.16, DRESS), ...range(5).map((i) => bar(G, -2 + i * 0.82, -1.35 + i * 0.82, 20.7, 21.8, 0.17, DRESS)), ...SIGNS.flatMap((d) => range(3).flatMap((i) => ringStones(G, d * (2.75 + i * 0.75), 0.5, 21.1, DRESS, { deep: 0.1, out: 0.16, k: 6 })))]),
    ...SIGNS.flatMap((d, i) => { const s = d * 7.35; return [
      ...banner(F, s, 1.7, 7, 19.5), bar(F, s - 2, s + 2, 4.7, 5.75, 0.2, '#d8d0bf'), ...nearOnly(NAMES[i]!.flatMap((t, k) => lettering(F, s - textWidth(t, LETTER) / 2, 5.32 - k * 0.42, LETTER, t, '#8a7450', { t: 0.19, deep: 0.06, bold: 0.2 }))),
      bar(F, s - 1.75, s + 1.75, 1.5, 3.35, 0.95, DRESS), bar(F, s - 1.9, s + 1.9, 3.35, 3.6, 1.1, DRESS), ...nearOnly([bar(F, s - 1.45, s + 1.45, 1.85, 3.1, 1, CARVED, 0.9), ...[-0.72, 0.72].flatMap((x) => range(8).map((k) => { const q = (Math.PI / 4) * k, p = (r: number, a: number): [number, number] => [s + x + r * Math.cos(a), 2.47 + r * Math.sin(a)]; return F.solid([p(0.5, q), p(0.5, q + Math.PI / 4), p(0.38, q + Math.PI / 4), p(0.38, q)], 0.95, 1.05, DRESS); }))]),
    ]; }),
    ...strewn(F, -e, e, 7, T.low - 0.4, 90, (s) => Math.abs(s) > 9.15 || (Math.abs(s) > 5.1 && Math.abs(s) < 5.6)), ...strewn(G, -T.half, T.half, 14, 23.4, 60, (s, y) => Math.hypot(s, Math.max(0, y - 13.9)) > 4.6 && (y < 20.2 || y > 22.3)),
  ];
};
const towerTop = (): RoofPart[] => {
  const R = T.room, eight = (r: number): UV[] => ngon(R.u, R.v, r / Math.cos(Math.PI / 8), 8, Math.PI / 8), p = (o: readonly UV[], h: number) => o.map(([u, v]) => pt(u, v, h));
  const body = [wall('n', T.north, 36.7, 17.4), wall('s', T.south, 36.7, 17.4)];
  return [
    ...body.map(({ F }) => bar(F, -8.7, 8.7, T.body - 0.02, T.body + 0.22, 0.12, DRESS, -0.6)), ...body.flatMap(({ F }) => strewn(F, -8.6, 8.6, 18.6, T.body - 0.4, 24, () => true)),
    { type: 'crystal', colour: DRESS, corners: [...p(eight(R.r + 0.18), R.top - 0.3), ...p(eight(R.r + 0.18), R.top)] }, { type: 'crystal', colour: SEAMED, corners: [...p(eight(R.r - 0.5), R.top - 0.05), ...p(eight(0.5), R.apex - 0.3)] },
    { type: 'crystal', colour: SEAMED, corners: [...p(eight(0.6), R.apex - 0.4), ...p(eight(0.6), R.apex), pt(R.u, R.v, R.apex + 0.5)] },
    ...nearOnly(range(16).map((i): RoofPart => { const q = (Math.PI / 8) * i, c = Math.cos(q), s = Math.sin(q), r = i % 2 ? (R.r - 0.5) / Math.cos(Math.PI / 8) : R.r - 0.5; return { type: 'crystal', colour: '#4c5154', corners: ([[0.5, R.apex - 0.3], [r, R.top - 0.05]] as const).flatMap(([k, h]) => [-0.05, 0.05].flatMap((w) => [pt(R.u + c * k - s * w, R.v + s * k + c * w, h - 0.05), pt(R.u + c * k - s * w, R.v + s * k + c * w, h + 0.1)])) }; })),
    { type: 'stripWindows', windows: (['n', 'e', 's', 'w'] as const).flatMap((w) => { const { F } = wall(w, w === 'n' ? R.v - R.r : w === 's' ? R.v + R.r : w === 'e' ? R.u + R.r : R.u - R.r, w === 'n' || w === 's' ? R.u : R.v, 5); return [{ left: F.at(-2, 0.08), right: F.at(2, 0.08), y: 25.3, height: 1.5, lights: [1, 1, 1, 1, 1] }]; }), glass: GLASS, colour: '#8f9290' },
    { type: 'block', outline: ngon(47.9, 0.8, 0.07, 6).map(([u, v]) => uv(u, v)), y: T.high, height: 9, colour: '#d9dbd8' },
    ...nearOnly([{ type: 'crystal', colour: '#c0392f', corners: ([[0, 0], [0.85, 0]] as const).flatMap(([k]) => [0, 0.03].flatMap((w) => [pt(47.98 + k, 0.8 + w, 31), pt(47.98 + k, 0.8 + w, 32.6)])) }, { type: 'crystal', colour: '#eceae4', corners: [0.85, 1.9].flatMap((k) => [0, 0.03].flatMap((w) => [pt(47.98 + k, 0.8 + w, 31), pt(47.98 + k, 0.8 + w, 32.6)])) }, { type: 'crystal', colour: '#c0392f', corners: [1.9, 2.75].flatMap((k) => [0, 0.03].flatMap((w) => [pt(47.98 + k, 0.8 + w, 31), pt(47.98 + k, 0.8 + w, 32.6)])) }]),
  ];
};

export const eastFacades: FacadeRule[] = [...eastWindows, ...GABLE_ROWS, ...towerWindows];
export const eastParts = (): RoofPart[] => [
  ...arms.flatMap(front), ...pavilions.flatMap(pavilion), ...gable(gables[0], true), ...gable(gables[1], false),
  ...ARMS.flatMap(({ from, to, end }) => { const [p, q] = end < 0 ? [end + 0.7, to] : [from, end - 0.7]; return [...roof(p, q), ...fins(from, to)]; }),
  ...portal(), ...towerFront(), ...towerTop(),
];
export const eastDoors = (): LocalXZ[] => [centre.at, gables[1].at];
