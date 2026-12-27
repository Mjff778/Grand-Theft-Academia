import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { lettering, textWidth } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import { packGrid } from './kit/pack-grid.ts';
import { archOutline, ringStones, type Face } from './kit/stonework.ts';


const STONE = '#c0b294';
const FLUTED = '#c9bc9f';
const PANEL = '#aa9d81';
const GROOVE = '#a2947a';
const GRANITE = '#4d423a';
const COPPER = '#5d8573';
const SASH = '#3d4844', GLASS = '#49565d';
const BRONZE = '#8c6a35';
const STEEL = '#b9bcbb';
const SHADE = '#2b2926';
const PRECAST = '#b5a386';
const ROOF = '#8d897f';

const { at, wall } = packGrid(17, [992.4305, 256.1143]);
type Pt = readonly [s: number, y: number];
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, from = -0.1): RoofPart => F.slab(s0, s1, from, out, y0, y1 - y0, colour);
const rect = (s0: number, s1: number, y0: number, y1: number): Pt[] => [[s0, y0], [s1, y0], [s1, y1], [s0, y1]];
const glazed = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, panes: (readonly [number, number, number, number])[], glass = GLASS): RoofPart => ({
  ...F.solid(rect(s0, s1, y0, y1), -0.08, out, colour), glass,
  bands: panes.map(([s, w, a, b]) => ({ from: F.at3(s, out, a), to: F.at3(s, out, b), width: w })),
});

const MAIN = [0, -40] as const, SOUTHERN = [4, 60] as const;
const COLLEGE = wall([32.9, -64.4], [-42.4, -64.4], MAIN);
const YONGE = wall([32.9, -1.3], [32.9, -64.4], MAIN);
const WEST = wall([-42.4, -64.4], [-42.4, 11], MAIN);
const ATTIC_N = wall([30.7, -62.2], [-40.2, -62.2], MAIN), ATTIC_E = wall([30.7, -1.3], [30.7, -62.2], MAIN);
const WING = wall([32.9, 87.1], [32.9, -1.3], [20, 40]);
const SOUTH = wall([-5.5, 87.1], [32.9, 87.1], SOUTHERN);
const PARK = wall([-5.5, -1.3], [-5.5, 87.1], SOUTHERN);
const LINK = wall([-20, 8], [-5.5, 8], [-12, 0]);

const cresting = (F: Face, s0: number, s1: number, y: number, out: number, h: number, gap: number): RoofPart[] => {
  const n = Math.max(2, Math.round((s1 - s0) / gap));
  return [bar(F, s0, s1, y, y + h * 0.45, out, COPPER, out - 0.22), ...nearOnly(range(n).map((i) => {
    const s = s0 + ((i + 0.5) * (s1 - s0)) / n;
    return F.solid([[s - gap * 0.3, y + h * 0.4], [s + gap * 0.3, y + h * 0.4], [s, y + h]], out - 0.16, out - 0.04, COPPER);
  }))];
};
interface Shop { name?: string; sign?: string; text?: string; fill?: string; panes?: number; door?: 'left' | 'right'; size?: number }
const shop = (F: Face, s0: number, s1: number, o: Shop = {}): RoofPart[] => {
  const n = o.panes ?? Math.max(1, Math.round((s1 - s0) / 1.9)), w = (s1 - s0) / n, mid = (i: number) => s0 + (i + 0.5) * w, g = 0.62;
  const door = o.door === 'left' ? 0 : o.door === 'right' ? n - 1 : -1, size = o.size ?? 0.42;
  return [
    bar(F, s0 - g, s0, 0, 4.5, 0.14, GRANITE), bar(F, s1, s1 + g, 0, 4.5, 0.14, GRANITE), bar(F, s0 - g, s1 + g, 4.5, 5.25, 0.16, GRANITE),
    ...cresting(F, s0 - g - 0.08, s1 + g + 0.08, 5.25, 0.34, 0.42, 0.32),
    glazed(F, s0, s1, 0, 4.5, 0.06, COPPER, range(n).flatMap((i) => [[mid(i), w - 0.16, i === door ? 0.12 : 0.5, 3.3], [mid(i), w - 0.16, 3.45, 4.36]] as const), o.fill ?? GLASS),
    ...nearOnly([
      bar(F, s0 + 0.06, s1 - 0.06, 0, 0.4, 0.14, GRANITE),
      ...(o.name ? [bar(F, s0 + 0.1, s1 - 0.1, 3.4, 4.4, 0.14, o.sign ?? '#e9e6de'), ...lettering(F, (s0 + s1 - textWidth(o.name, size)) / 2, 3.9 - size / 2, size, o.name, o.text ?? SHADE, { t: 0.13, deep: 0.05, bold: 0.2 })] : []),
      ...(door >= 0 ? [bar(F, mid(door) - w * 0.42, mid(door) - w * 0.3, 0, 3.3, 0.15, COPPER), bar(F, mid(door) + w * 0.3, mid(door) + w * 0.42, 0, 3.3, 0.15, COPPER), bar(F, mid(door) - w * 0.42, mid(door) + w * 0.42, 2.45, 2.6, 0.15, COPPER), bar(F, mid(door) + w * 0.14, mid(door) + w * 0.2, 0.9, 1.5, 0.2, STEEL)] : []),
    ]),
  ];
};
const canopy = (F: Face, s: number, half: number, y: number, out: number, name: string, most: number, size = Math.min(most, (1.5 * half) / textWidth(name, 1))): RoofPart[] => [
  { type: 'block', outline: [F.at(s + half, 0), F.at(s - half, 0), ...range(7).map((i) => { const u = -1 + i / 3; return F.at(s + u * half, 0.35 + (out - 0.35) * (1 - u * u)); })], y, height: 0.26, colour: STEEL },
  ...nearOnly([...name].reduce<{ s: number; parts: RoofPart[] }>((r, c) => {
    const u = (r.s - s) / half, t = Math.max(0.3, 0.32 + (out - 0.35) * (1 - u * u) - 0.1);
    return { s: r.s + textWidth(c, size) + 0.22 * size, parts: [...r.parts, ...lettering(F, r.s, y + 0.3, size, c, '#e2e4e3', { t, deep: 0.08, bold: 0.18 })] };
  }, { s: s - textWidth(name, size) / 2, parts: [] }).parts),
];
const doors = (F: Face, s0: number, s1: number, leaves: number, top: number, out: number): RoofPart[] => {
  const w = (s1 - s0) / leaves, mid = (i: number) => s0 + (i + 0.5) * w;
  return [
    glazed(F, s0, s1, 0, top, out, BRONZE, range(leaves).flatMap((i) => [[mid(i), w - 0.3, 0.45, 2.2], [mid(i), w - 0.2, 2.6, top - 0.15]] as const), '#3a3d3b'),
    ...nearOnly(range(leaves).map((i) => bar(F, mid(i) + w * 0.18, mid(i) + w * 0.18 + 0.05, 0.95, 1.5, out + 0.12, '#d0b070'))),
  ];
};
const portal = (F: Face, s: number, name: string, size = 0.5): RoofPart[] => [
  bar(F, s - 3, s - 2.05, 0, 5.5, 0.3, FLUTED), bar(F, s + 2.05, s + 3, 0, 5.5, 0.3, FLUTED), bar(F, s - 3, s + 3, 5.5, 6.15, 0.3, FLUTED), bar(F, s - 3.15, s + 3.15, 6.15, 6.45, 0.46, FLUTED),
  bar(F, s - 2.05, s + 2.05, 0, 5.5, 0.05, SHADE), ...doors(F, s - 1.95, s + 1.95, 4, 3.4, 0.1), ...canopy(F, s, 2.0, 3.75, 1.0, name, size),
  ...nearOnly([
    ...[-2.52, 2.52].flatMap((d) => range(6).map((i) => F.solid(rect(s + d - 0.26, s + d + 0.26, 0.75 + i * 0.78, 1.35 + i * 0.78), 0.25, 0.36, STONE))),
    ...range(9).map((i) => F.solid(rect(s - 2.6 + i * 0.6, s - 2.2 + i * 0.6, 5.65, 6.0), 0.25, 0.36, STONE)),
    F.solid([[s - 0.3, 3.3], [s + 0.3, 3.3], [s + 0.2, 2.9], [s - 0.2, 2.9]], 0.4, 0.8, '#f0e6c4'),
  ]),
];

const ROWS = [10.45, 15.6, 20.8, 26], ROW_H = 2.95;
const store = (F: Face, centres: number[], bay: number): RoofPart[] => {
  const L = F.length, pitch = bay / 3, piers = [...centres.map((c, i): [number, number] => [i ? centres[i - 1]! + bay / 2 : 0, c - bay / 2]), [centres.at(-1)! + bay / 2, L] as [number, number]];
  const panes = (c: number) => [-1, 0, 1].flatMap((k) => ROWS.map((y) => [c + k * pitch, 1.32, y, y + ROW_H] as const));
  return [
    bar(F, -0.5, L + 0.5, 8.95, 9.35, 0.34, FLUTED), bar(F, -0.6, L + 0.6, 9.35, 9.75, 0.52, FLUTED),
    ...centres.map((c) => glazed(F, c - bay / 2, c + bay / 2, 9.75, 29.9, 0.05, PANEL, panes(c))),
    ...piers.map(([a, b]) => bar(F, a === 0 ? -0.36 : a, b === L ? L + 0.36 : b, 9.75, 30.2, 0.36, FLUTED)),
    bar(F, -0.42, L + 0.42, 30.2, 31.1, 0.42, FLUTED), bar(F, -0.34, L + 0.34, 31.1, 33.7, 0.34, STONE), bar(F, -0.7, L + 0.7, 33.7, 34.3, 0.7, FLUTED), bar(F, -1.05, L + 1.05, 34.3, 35.05, 1.05, FLUTED),
    ...cresting(F, -1, L + 1, 35.05, 1.0, 0.75, 0.9),
    ...nearOnly([
      ...centres.flatMap((c) => panes(c).flatMap(([s, w, y0, y1]) => [
        F.solid(rect(s - w / 2 - 0.09, s + w / 2 + 0.09, y0 - 0.09, y1 + 0.09), 0, 0.08, SASH), F.solid(rect(s - 0.035, s + 0.035, y0, y1), 0.05, 0.15, SASH), F.solid(rect(s - w / 2, s + w / 2, y0 + 2.0, y0 + 2.08), 0.05, 0.15, SASH),
      ])),
      ...centres.flatMap((c) => [-0.5, 0.5].flatMap((k) => [-0.1, 0.1].map((d) => F.solid(rect(c + k * pitch + d - 0.05, c + k * pitch + d + 0.05, 10, 29.8), 0.04, 0.13, FLUTED)))),
      ...centres.flatMap((c) => ROWS.slice(1).map((y) => F.solid(rect(c - bay / 2, c + bay / 2, y - 0.24, y - 0.1), 0.02, 0.16, STONE))),
      ...piers.flatMap(([a, b]) => {
        const n = Math.max(5, Math.round((b - a) / 0.42)), w = (b - a) / n;
        return [
          ...range(n).map((i) => F.solid(rect(a + (i + 0.22) * w, a + (i + 0.78) * w, 10.5, 28.8), 0.33, 0.39, GROOVE)),
          F.solid(rect(a - 0.08, b + 0.08, 9.75, 10.3), 0, 0.46, FLUTED), F.solid(rect(a - 0.06, b + 0.06, 29.75, 30.2), 0, 0.52, FLUTED),
          ...[a + 0.2, b - 0.2].map((s) => F.solid(range(8).map((i): Pt => [s + 0.34 * Math.cos((i * Math.PI) / 4), 29.45 + 0.34 * Math.sin((i * Math.PI) / 4)]), 0.2, 0.5, FLUTED)),
          F.solid(rect(a + 0.2, b - 0.2, 29.2, 29.7), 0.3, 0.46, FLUTED),
          F.solid(range(8).map((i): Pt => [(a + b) / 2 + 0.62 * Math.cos((i * Math.PI) / 4), 32.4 + 0.62 * Math.sin((i * Math.PI) / 4)]), 0.3, 0.42, FLUTED),
          F.solid(range(8).map((i): Pt => [(a + b) / 2 + 0.3 * Math.cos((i * Math.PI) / 4), 32.4 + 0.3 * Math.sin((i * Math.PI) / 4)]), 0.4, 0.5, GROOVE),
          F.solid(rect((a + b) / 2 - 0.36, (a + b) / 2 + 0.36, 9.15, 9.7), 0.4, 0.8, '#3f5b4f'),
        ];
      }),
      ...centres.flatMap((c) => [bar(F, c - bay / 2 + 0.1, c + bay / 2 - 0.1, 10.35, 10.42, 0.5, '#3f5b4f', 0.42), bar(F, c - bay / 2 + 0.1, c + bay / 2 - 0.1, 9.85, 9.91, 0.5, '#3f5b4f', 0.42), ...range(12).map((i) => { const s = c - bay / 2 + 0.1 + (i * (bay - 0.2)) / 11; return F.solid(rect(s - 0.03, s + 0.03, 9.75, 10.5), 0.42, 0.49, '#3f5b4f'); })]),
      ...range(Math.round(L / 0.55)).map((i) => F.solid(rect(i * 0.55 + 0.12, i * 0.55 + 0.4, 33.4, 33.7), 0.3, 0.6, FLUTED)),
    ]),
  ];
};
const COLLEGE_BAYS = range(9).map((i) => 5.56 + 8.02 * i), YONGE_BAYS = [5.75, 14.35, 22.9, 31.5, 40.1, 48.7, 57.3];
const banner = (F: Face, s: number, colour: string): RoofPart[] => nearOnly([F.slab(s - 0.06, s + 0.06, 0.75, 1.75, 11, 6.2, colour), ...[10.9, 17.2].map((y) => F.slab(s - 0.06, s + 0.06, 0.3, 1.9, y, 0.1, '#3f5b4f'))]);

const attic = (F: Face, pairs: number[], ends: number[]): RoofPart[] => [
  ...[...pairs.flatMap((s) => [s - 1.05, s + 1.05]), ...ends].map((s) => glazed(F, s - 0.72, s + 0.72, 37.1, 40.3, 0.08, SASH, [[s - 0.33, 0.52, 37.2, 40.2], [s + 0.33, 0.52, 37.2, 40.2]])),
  bar(F, -0.3, F.length + 0.3, 42.8, 43.3, 0.3, FLUTED), bar(F, -0.75, F.length + 0.75, 43.3, 44.7, 0.75, FLUTED), ...cresting(F, -0.7, F.length + 0.7, 44.7, 0.7, 0.7, 0.9),
  ...nearOnly([
    ...pairs.map((s) => F.solid(rect(s - 2, s + 2, 36.7, 36.95), 0, 0.2, FLUTED)),
    ...pairs.slice(1).map((s, i) => (s + pairs[i]!) / 2).flatMap((s) => [F.solid(range(8).map((i): Pt => [s + 0.5 * Math.cos((i * Math.PI) / 4), 38.8 + 0.5 * Math.sin((i * Math.PI) / 4)]), 0, 0.1, FLUTED), F.solid(rect(s - 0.9, s + 0.9, 39.5, 39.62), 0, 0.08, FLUTED)]),
  ]),
];
const between = (c: number[]): number[] => c.slice(1).map((s, i) => (s + c[i]!) / 2 - 2.2);

const streets: RoofPart[] = [
  ...store(COLLEGE, COLLEGE_BAYS, 5.32), ...store(YONGE, YONGE_BAYS, 5.9),
  ...attic(ATTIC_N, between(COLLEGE_BAYS), [2.4, ATTIC_N.length - 2.4]), ...attic(ATTIC_E, between(YONGE_BAYS).map((s) => s + 2.2), [1.8, ATTIC_E.length - 2.4]),
  ...shop(COLLEGE, 1.3, 9.2, { name: 'TIM HORIZONS', sign: '#3b2a22', text: '#c9372c', size: 0.5 }), ...portal(COLLEGE, 13.58, 'COLLEGE PARK', 0.31),
  ...shop(COLLEGE, 18.2, 24.8, { door: 'right' }), ...portal(COLLEGE, 29.62, 'WHINERS', 0.6),
  ...shop(COLLEGE, 34.4, 40.6, { fill: '#59646a' }), ...shop(COLLEGE, 42.3, 48.7), ...shop(COLLEGE, 50.3, 56.7, { door: 'right' }),
  ...portal(COLLEGE, 61.7, 'STUDIO TFOU', 0.45), ...shop(COLLEGE, 66.3, 73.9, { name: 'GREEN STIRRER', sign: '#2f6b4a', text: '#f2efe6', door: 'left' }),
  ...shop(YONGE, 2.4, 9.1, { fill: '#6f918c' }), ...portal(YONGE, 14.35, 'THE CARLOU', 0.55),
  ...shop(YONGE, 19.2, 26.6, { name: 'LIBERTEE MOBILE', sign: '#e2762f', text: '#f6f1e6', door: 'right' }), ...shop(YONGE, 28.3, 34.7, { fill: '#c9b04a', door: 'right' }), ...shop(YONGE, 36.4, 43.8),
  ...portal(YONGE, 48.7, 'WHINERS', 0.6), ...shop(YONGE, 53.6, 61.8, { name: 'TIM HORIZONS', sign: '#3b2a22', text: '#c9372c', size: 0.5 }),
  ...nearOnly([...lettering(YONGE, 54.1, 6.9, 0.72, 'COLLEGE PARK', '#8d8a80', { t: 0.02, deep: 0.2, bold: 0.18 }), ...lettering(COLLEGE, 1.9, 6.9, 0.72, 'COLLEGE PARK', '#8d8a80', { t: 0.02, deep: 0.2, bold: 0.18 })]),
  ...([[COLLEGE, [9.57, '#5d7367'], [17.6, '#7a2432'], [25.6, '#23262b'], [33.6, '#23262b'], [57.7, '#70406e'], [65.7, '#70406e']], [YONGE, [53, '#5d7367'], [44.4, '#7a2432'], [18.6, '#23262b'], [10, '#23262b']]] as const).flatMap(([F, ...list]) => list.flatMap(([s, c]) => banner(F as Face, s as number, c as string))),
];

const trio = (F: Face, s: number, y: number, w: number, h: number, pitch: number): RoofPart[] => [
  glazed(F, s - pitch - w / 2 - 0.1, s + pitch + w / 2 + 0.1, y - 0.1, y + h + 0.1, 0.02, STONE, [-1, 0, 1].map((k) => [s + k * pitch, w, y, y + h] as const)),
  ...nearOnly([-1, 0, 1].map((k) => F.solid(rect(s + k * pitch - w / 2 - 0.07, s + k * pitch + w / 2 + 0.07, y - 0.07, y + h + 0.07), -0.05, 0.05, SASH))),
];
const TOP = 15.6;
const upper = (F: Face, bays: number[], piers: [number, number][]): RoofPart[] => [
  ...bays.map((s) => glazed(F, s - 2.65, s + 2.65, 9.9, 14.7, 0.04, PANEL, [-1, 0, 1].map((k) => [s + k * 1.75, 1.35, 10.0, 12.55] as const))),
  ...piers.map(([a, b]) => bar(F, a, b, 9.9, 14.7, 0.32, FLUTED)),
  ...nearOnly([
    ...bays.flatMap((s) => [-1, 0, 1].flatMap((k) => [
      F.solid(rect(s + k * 1.75 - 0.74, s + k * 1.75 + 0.74, 9.92, 12.63), 0, 0.07, SASH), F.solid(rect(s + k * 1.75 - 0.03, s + k * 1.75 + 0.03, 10, 12.55), 0.04, 0.14, SASH),
      ...range(5).map((i) => F.solid(rect(s + k * 1.75 - 0.6 + i * 0.26, s + k * 1.75 - 0.46 + i * 0.26, 12.8, 14.5), 0, 0.09, STONE)),
    ])),
    ...bays.flatMap((s) => [-0.5, 0.5].map((k) => F.solid(rect(s + k * 1.75 - 0.16, s + k * 1.75 + 0.16, 9.9, 14.7), 0, 0.2, FLUTED))),
    ...piers.flatMap(([a, b]) => { const n = Math.round((b - a) / 0.42), w = (b - a) / n; return range(n).map((i) => F.solid(rect(a + (i + 0.22) * w, a + (i + 0.78) * w, 10.2, 14.5), 0.29, 0.36, GROOVE)); }),
    ...bays.map((s) => F.solid(rect(s - 0.4, s + 0.4, 9.2, 9.75), 0.1, 0.7, '#3f5b4f')),
  ]),
];
const belts = (F: Face, s0: number, s1: number, top = true): RoofPart[] => [
  bar(F, s0, s1, 9.2, 9.5, 0.2, FLUTED), bar(F, s0, s1, 9.5, 9.9, 0.4, FLUTED), ...(top ? [bar(F, s0, s1, 14.7, TOP + 0.15, 0.36, FLUTED), bar(F, s0, s1, TOP + 0.15, TOP + 0.4, 0.5, FLUTED)] : []),
];
const W = (b: number): number => 87.1 - b;
const ARCH = W(15.8);
const PAVILION: [number, number] = [W(22.4), W(9.3)];
const SPRING = 9.1;
const archway: RoofPart[] = [
  bar(WING, PAVILION[0], ARCH - 3.1, 0, 15.9, 0.35, STONE), bar(WING, ARCH + 3.1, PAVILION[1], 0, 15.9, 0.35, STONE), bar(WING, ARCH - 3.1, ARCH + 3.1, 12.6, 15.9, 0.35, STONE),
  ...([-1, 1] as const).flatMap((k) => range(4).map((i) => {
    const q0 = (Math.PI / 2) * (i / 4), q1 = (Math.PI / 2) * ((i + 1) / 4), r = 2.75;
    return WING.solid([[ARCH + k * r * Math.cos(q0), SPRING + r * Math.sin(q0)], [ARCH + k * r * Math.cos(q1), SPRING + r * Math.sin(q1)], [ARCH + k * r * Math.cos(q1), 12.7], [ARCH + k * 3.15, 12.7], [ARCH + k * 3.15, SPRING + r * Math.sin(q0)]], -0.05, 0.35, STONE);
  })),
  ...([-1, 1] as const).map((k) => bar(WING, Math.min(ARCH + k * 2.75, ARCH + k * 3.15), Math.max(ARCH + k * 2.75, ARCH + k * 3.15), 0, SPRING, 0.35, STONE)),
  bar(WING, PAVILION[0] - 0.3, PAVILION[1] + 0.3, 15.9, 16.4, 0.6, FLUTED), bar(WING, PAVILION[0] - 0.55, PAVILION[1] + 0.55, 16.4, 16.9, 0.9, FLUTED),
  ...cresting(WING, PAVILION[0] - 0.5, PAVILION[1] + 0.5, 16.9, 0.85, 0.5, 0.6),
  { ...WING.solid(archOutline(ARCH, 0, 5.5, SPRING, 2.75, 8), -0.06, 0.04, '#35302b'), glass: '#4d5f61', bands: [{ from: WING.at3(ARCH, 0.04, 5.2), to: WING.at3(ARCH, 0.04, 11.5), width: 4.1 }] },
  ...doors(WING, ARCH - 2.4, ARCH + 2.4, 6, 3.5, 0.12), ...canopy(WING, ARCH, 2.75, 4.2, 1.5, 'COLLEGE PARK SHOPS', 0.29),
  ...ringStones(WING, ARCH, 5.5, SPRING, FLUTED, { deep: 0.42, out: 0.5, k: 10, t0: 0.2 }),
  ...([-1, 1] as const).map((k) => WING.slab(ARCH + k * 2.96 - 0.21, ARCH + k * 2.96 + 0.21, 0.2, 0.5, 0.4, SPRING - 0.4, FLUTED)),
  ...nearOnly([
    ...range(30).flatMap((i) => [-1, 1].map((k) => { const y = 0.5 + i * 0.285; return WING.solid([[ARCH + k * 2.96 - 0.2, y], [ARCH + k * 2.96 + 0.2, y + 0.14], [ARCH + k * 2.96 + 0.2, y + 0.24], [ARCH + k * 2.96 - 0.2, y + 0.1]], 0.45, 0.56, GROOVE); })),
    ...[-1.36, -0.68, 0, 0.68, 1.36].map((d) => WING.solid(rect(ARCH + d - 0.04, ARCH + d + 0.04, 5.2, SPRING + Math.sqrt(Math.max(0, 2.4 ** 2 - d * d)) - 0.1), 0.05, 0.16, COPPER)),
    ...[5.2, 6.1, 7, 8.1, 9.1, 10.1].map((y) => WING.solid(rect(ARCH - 2.02, ARCH + 2.02, y - 0.04, y + 0.04), 0.05, 0.16, COPPER)), WING.solid(rect(ARCH - 2.1, ARCH + 2.1, 7.5, 7.75), 0.05, 0.2, COPPER),
    WING.solid([[ARCH - 0.4, 11.7], [ARCH + 0.4, 11.7], [ARCH + 0.55, 13], [ARCH - 0.55, 13]], 0.3, 0.75, FLUTED), WING.solid(range(8).map((i): Pt => [ARCH + 0.34 * Math.cos((i * Math.PI) / 4), 13.45 + 0.44 * Math.sin((i * Math.PI) / 4)]), 0.35, 0.95, FLUTED),
    ...[-4.4, 4.4].flatMap((d) => [WING.slab(ARCH + d - 0.04, ARCH + d + 0.04, 0.96, 1.04, 7.3, 2.7, '#3f5b4f'), WING.slab(ARCH + d - 0.05, ARCH + d + 0.05, 0.3, 1.1, 10, 0.12, '#3f5b4f'), WING.slab(ARCH + d - 0.34, ARCH + d + 0.34, 0.66, 1.34, 5.9, 1.2, '#57756a'), WING.slab(ARCH + d - 0.42, ARCH + d + 0.42, 0.58, 1.42, 7.1, 0.16, '#3f5b4f'), WING.slab(ARCH + d - 0.26, ARCH + d + 0.26, 0.74, 1.26, 5.7, 0.2, '#3f5b4f')]),
    ...[-4.4, 4.4].map((d) => WING.solid(range(8).map((i): Pt => [ARCH + d + 0.5 * Math.cos((i * Math.PI) / 4), 12.6 + 0.5 * Math.sin((i * Math.PI) / 4)]), 0.3, 0.44, FLUTED)),
  ]),
];
const wingFront: RoofPart[] = [
  ...belts(WING, -0.4, PAVILION[0]), ...belts(WING, PAVILION[1], WING.length),
  ...upper(WING, [81.8, 73.4, 64.8, 56.1, 47.6, 39.2].map(W), [[-0.32, 2.5], [W(79.2), W(76.1)], [W(70.6), W(67.5)], [W(62.1), W(58.8)], [W(53.4), W(50.3)], [W(44.9), W(42)], [W(36.5), W(34.9)]]),
  ...upper(WING, [W(26.1), W(6.1)], []),
  ...[81.8, 73.4, 64.8, 56.1, 47.6, 39.2, 26.1, 6.1].flatMap((b) => trio(WING, W(b), 7.35, 0.82, 1.8, 1.35)),
  ...[32.2, 0.8].flatMap((b) => [glazed(WING, W(b) - 0.6, W(b) + 0.6, 7.3, 9.1, 0.05, SASH, [[W(b), 1.0, 7.4, 9]]), glazed(WING, W(b) - 0.6, W(b) + 0.6, 10.2, 13, 0.05, SASH, [[W(b), 1.0, 10.3, 12.9]]), bar(WING, W(b) - 2, W(b) - 1.5, 9.9, 14.7, 0.1, FLUTED), bar(WING, W(b) + 1.5, W(b) + 2, 9.9, 14.7, 0.1, FLUTED)]),
  ...shop(WING, 1.4, 8.6, { name: 'DING MOBILITY', sign: '#24509a', text: '#f3f4f4', size: 0.46, door: 'right' }), ...portal(WING, W(73.4), 'COMET FITNESS', 0.4),
  ...shop(WING, W(64.8) - 3.4, W(64.8) + 3.2, { fill: '#5d3270', name: 'JUDGEMENT-ISH ZONE', sign: '#6b2f85', text: '#f3d64a', size: 0.3 }), ...shop(WING, W(56.1) - 3.2, W(56.1) + 3.2, { fill: '#5d3270', door: 'right' }),
  ...portal(WING, W(47.6), '424 YONGE', 0.55), ...shop(WING, W(39.2) - 3.3, W(39.2) + 3.3, { name: 'THE BRIC', sign: '#26282a', text: '#d8402f', size: 0.6 }),
  ...shop(WING, W(32.2) - 1.6, W(32.2) + 1.6, { panes: 2 }), ...shop(WING, W(26.1) - 2.9, W(26.1) + 2.9, { door: 'right' }),
  ...shop(WING, W(6.1) - 2.5, W(6.1) + 2.5, { name: 'ALL BLINDS', sign: '#d4793a', text: '#2d4d38', size: 0.4, door: 'right' }), ...shop(WING, W(0.8) - 1.4, W(0.8) + 1.3, { panes: 1, sign: '#d4793a' }),
];
const S = (a: number): number => a + 5.5;
const southFront: RoofPart[] = [
  ...belts(SOUTH, -0.3, SOUTH.length + 0.4, false), bar(SOUTH, S(7.1), SOUTH.length + 0.36, 14.7, TOP + 0.15, 0.36, FLUTED), bar(SOUTH, S(7.1), SOUTH.length + 0.5, TOP + 0.15, TOP + 0.4, 0.5, FLUTED),
  ...upper(SOUTH, [11.1, 19.5, 28.1].map(S), [[S(13.8), S(16.7)], [S(22.4), S(25.3)], [S(30.9), SOUTH.length + 0.32]]),
  ...[1.6, 10.9, 20.2, 29.7].flatMap((a) => trio(SOUTH, S(a), 7.35, 0.82, 1.8, 1.4)),
  ...shop(SOUTH, S(-3.4), S(5.0), { fill: '#5d3270' }), ...shop(SOUTH, S(6.6), S(15.2), { fill: '#5d3270', name: 'COMET FITNESS', sign: '#6b2f85', text: '#f3d64a', door: 'right' }),
  ...portal(SOUTH, S(20.4), 'COLLEGE PARK SHOPS', 0.21), ...shop(SOUTH, S(25.9), S(31.8), { name: 'DING MOBILITY', sign: '#24509a', text: '#f3f4f4', size: 0.4 }),
  ...nearOnly(lettering(SOUTH, S(25.9), 5.95, 0.66, 'COLLEGE PARK', '#8d8a80', { t: 0.02, deep: 0.2, bold: 0.18 })),
];

const threes = (F: Face, s: number, y: number): RoofPart[] => trio(F, s, y, 1.35, 2.4, 1.65);
const backs: RoofPart[] = [
  ...[10, 27, 37].flatMap((s, i) => range(i ? 8 : 5).flatMap((k) => threes(WEST, s, 10.4 + k * 5.15))),
  bar(WEST, -0.6, 17.4, 33.7, 35.05, 0.6, FLUTED), bar(WEST, -0.5, 75.6, 9.0, 9.7, 0.3, FLUTED),
  ...nearOnly(lettering(WEST, 3.2, 6.7, 1.1, 'COLLEGE PARK', '#8d8a80', { t: 0.02, deep: 0.16, bold: 0.18 })),
  ...range(19).map((i) => 12 + i * 3.95).map((s) => glazed(PARK, s - 1.15, s + 1.15, 10.9, 13.3, 0.05, SASH, [[s - 0.56, 0.96, 11, 13.2], [s + 0.56, 0.96, 11, 13.2]])),
  glazed(PARK, 11, 62, 0, 4.4, 0.06, SASH, range(17).map((i) => [12.5 + i * 3, 2.8, 0.4, 4.2] as const), '#3e4f5c'),
  ...range(6).map((i) => 66 + i * 3.4).slice(0, 3).map((s) => glazed(PARK, s - 1.3, s + 1.3, 4.6, 6.4, 0.05, SASH, [[s, 2.4, 4.7, 6.3]])),
  {
    type: 'crystal', colour: '#39424a', glass: '#4a6fa3', corners: [22, 52].flatMap((s) => [PARK.at3(s, 0, 4.3), PARK.at3(s, 0, 7.6), PARK.at3(s, 2.9, 4.4), PARK.at3(s, 2.9, 4.2)]),
    bands: range(15).map((i) => ({ from: PARK.at3(23 + i * 2, 2.8, 4.5), to: PARK.at3(23 + i * 2, 0.1, 7.5), width: 1.86 })),
  },
  ...nearOnly(range(11).map((i) => PARK.slab(22 + i * 3 - 0.06, 22 + i * 3 + 0.06, 2.75, 2.88, 0, 4.3, SASH))),
  glazed(LINK, 0.3, LINK.length - 0.3, 0, 13, 0.06, SASH, range(6).flatMap((i) => [0.4, 4.8, 9.2].map((y) => [1.5 + i * 2.3, 2.15, y, y + 3.6] as const)), '#46617a'),
];

const box = (a0: number, b0: number, a1: number, b1: number, y: number, height: number, colour: string): RoofPart => ({ type: 'block', outline: [at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1)], y, height, colour });
const roofs: RoofPart[] = [
  box(-38, -33, -31, -28, 54.5, 3.4, '#a99a80'), box(-36, -17, -29, -12, 54.5, 3, '#a99a80'), box(19, -32, 26, -24, 47.4, 2.2, '#9d9688'),
  ...[[2.2, 21], [2.2, 24], [6, 45]].map(([a, b]) => box(a!, b!, a! + 0.9, b! + 0.9, 50, 3.2, '#8d8c88')), ...[12, 34, 58, 72].map((b) => box(4, b + 1, 7, b + 3.4, 44.4, 1.4, '#a6a197')),
  ...[60, 70, 78].map((b) => box(19, b, 23, b + 4, TOP, 1.5, '#a6a197')),
  { type: 'block', outline: [at(29.6, -60.6), at(29.8, -60.6), at(29.8, -60.4), at(29.6, -60.4)], y: 44.6, height: 11, colour: '#d8d6cf' },
];

const SLAB_W: LocalXZ = at(-5.5, 45), SLAB_E: LocalXZ = at(13.5, 45);
export default {
  osm: 'w305364537',
  name: 'College Park',
  style: 'blank', wall: STONE, roof: ROOF, trim: SASH, glass: GLASS, surface: 'stone', mortar: '#a99b7f',
  wallColours: [{ parts: [at(5, 10), at(5, 35)], colour: PRECAST }, { parts: [at(-30, -20)], colour: '#bbaa8b' }],
  facades: [
    { walls: [SLAB_W], window: { shape: 'rect', width: 2.7, height: 1.55, spacing: 3.95, margin: 1 }, firstSill: 15.3, floorHeight: 2.82, rows: 10 },
    { walls: [SLAB_E], window: { shape: 'rect', width: 2.7, height: 1.55, spacing: 3.95, margin: 1 }, firstSill: 18.1, floorHeight: 2.82, rows: 9 },
  ],
  roofParts: [
    ...streets, ...archway, ...wingFront, ...southFront, ...backs, ...roofs,
    { type: 'parapet', parts: [at(5, 10), at(23, 70)], height: 0.6, depth: 0.3, colour: PRECAST },
  ],
} satisfies BuildingProfile;
