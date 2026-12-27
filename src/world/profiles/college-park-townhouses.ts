import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { nearOnly } from './kit/near-only.ts';
import { packGrid } from './kit/pack-grid.ts';
import { archOutline, type Face } from './kit/stonework.ts';


const STONE = '#b9b2a3', PALE = '#c6c0b2', JOINT = '#a39c8d', BALCONY = '#a9aeac', RAIL = '#8f9896';
const SASH = '#4b5450', GLASS = '#46525a', WOOD = '#a5622f', TIMBER = '#6b4a35', CAP = '#d5d3cb';

const { wall } = packGrid(17.2, [901.0011, 346.8046]);
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const FRONT = wall([4.8, 40.4], [4.8, -40.4], [0, 0]);
const BACK = wall([-5.3, -40.4], [-5.3, 40.4], [0, 0]);
const UPPER = wall([2.4, 38], [2.4, -36.7], [0, 0]);
const NORTH = wall([4.8, -40.4], [-5.3, -40.4], [0, 0]), SOUTH = wall([-5.3, 40.4], [4.8, 40.4], [0, 0]);
const p = (b: number): number => 40.4 - b;
const NICHE = -1.3;
const BALCONIES: [number, number][] = [[-36.7, -30.8], [-23, -17.3], [-10.5, -3.9], [2.9, 10], [16.7, 22.8], [30.5, 36.3]];
const STONES: [number, number][] = [[-30.8, -23], [-17.3, -10.5], [-3.9, 2.9], [10, 16.7], [22.8, 30.5]];
const rect = (s0: number, s1: number, y0: number, y1: number): [number, number][] => [[s0, y0], [s1, y0], [s1, y1], [s0, y1]];

const window = (F: Face, s: number, y: number, w: number, h: number, arched = false): RoofPart[] => {
  const spring = y + h * 0.78, out = 0.06;
  const shape = arched ? archOutline(s, y, w, spring, h * 0.22, 6) : rect(s - w / 2, s + w / 2, y, y + h);
  return [
    { ...F.solid(shape, -0.08, out, SASH), glass: GLASS, bands: [-1, 0, 1].map((k) => ({ from: F.at3(s + (k * w) / 3, out, y + 0.08), to: F.at3(s + (k * w) / 3, out, y + h - 0.08), width: w / 3 - 0.12 })) },
    ...nearOnly([F.solid(rect(s - w / 2, s + w / 2, y + h * 0.36, y + h * 0.36 + 0.07), out, 0.15, SASH), F.solid(rect(s - w / 2 - 0.12, s + w / 2 + 0.12, y - 0.16, y), -0.05, 0.16, PALE)]),
  ];
};
const bay = (b0: number, b1: number, at: number[], w = 2.35): RoofPart[] => {
  const s0 = p(b1), s1 = p(b0), edges = at.length > 1 ? [s0 + 0.3, (s0 + s1) / 2, s1 - 0.3] : [s0 + 0.3, s1 - 0.3];
  return [
    ...at.flatMap((b) => [...window(FRONT, p(b), 1.2, w, 1.75), ...window(FRONT, p(b), 4.15, w, 2.3), ...window(FRONT, p(b), 7.35, w, 2.35, true)]),
    ...edges.map((s) => FRONT.slab(s - 0.34, s + 0.34, -0.1, 0.16, 0, 9.9, STONE)),
    FRONT.slab(s0 - 0.08, s1 + 0.08, -0.1, 0.32, 9.85, 0.5, PALE),
    ...nearOnly([FRONT.slab(s0, s1, -0.1, 0.2, 3.45, 0.22, PALE), FRONT.slab(s0, s1, -0.1, 0.2, 6.75, 0.2, PALE), FRONT.slab(s0, s1, -0.1, 0.22, 0, 0.6, JOINT), ...edges.map((s) => FRONT.slab(s - 0.42, s + 0.42, -0.1, 0.26, 9.5, 0.36, PALE))]),
  ];
};
const bow = (s0: number, s1: number, out: number, y: number, height: number, colour: string, from = NICHE - 0.1): RoofPart => ({
  type: 'block', y, height, colour, outline: [FRONT.at(s1, from), FRONT.at(s0, from), ...range(7).map((i) => { const u = -1 + i / 3; return FRONT.at((s0 + s1) / 2 + (u * (s1 - s0)) / 2, 0.15 + out * (1 - u * u)); })],
});
const balconies = (b0: number, b1: number): RoofPart[] => {
  const s0 = p(b1), s1 = p(b0), c = (s0 + s1) / 2, w = s1 - s0;
  const door = (y: number, h: number): RoofPart => ({
    ...FRONT.solid(rect(s0 + 0.3, s1 - 0.3, y, y + h), NICHE - 0.06, NICHE + 0.06, SASH), glass: GLASS,
    bands: range(5).map((i) => ({ from: FRONT.at3(s0 + 0.3 + ((i + 0.5) * (w - 0.6)) / 5, NICHE + 0.06, y + 0.08), to: FRONT.at3(s0 + 0.3 + ((i + 0.5) * (w - 0.6)) / 5, NICHE + 0.06, y + h - 0.1), width: (w - 0.6) / 5 - 0.14 })),
  });
  return [
    door(3.75, 2.6), door(7.05, 2.5), UPPER.window(c - 2.4, 10.5, w - 1.6, 2.1, SASH, GLASS, { depth: 0.06, bar: 0.12 }),
    ...[3.3, 6.6, 9.85].map((y) => bow(s0, s1, 0.95, y, y > 9 ? 0.5 : 0.62, BALCONY)),
    FRONT.slab(s0 + 0.9, s1 - 0.9, 1.75, 2.05, 0, 1.25, PALE), ...[s0 + 0.9, s1 - 1.2].map((s) => FRONT.slab(s, s + 0.3, 0.1, 1.75, 0, 1.25, PALE)),
    FRONT.slab(s0 + 0.4, s0 + 1.45, NICHE - 0.05, NICHE + 0.08, 0.2, 2.4, WOOD), FRONT.slab(s1 - 1.45, s1 - 0.4, NICHE - 0.05, NICHE + 0.08, 0.2, 2.4, WOOD),
    FRONT.window(c, 0.5, w - 3.4, 2.2, SASH, GLASS, { depth: 0.06, bar: 0.1 }),
    ...[-0.42, 0, 0.42].map((k) => FRONT.slab(c + k * w - 0.09, c + k * w + 0.09, -2.4, 0.9, 12.75, 0.24, TIMBER)),
    ...nearOnly([
      ...range(9).map((i) => FRONT.slab(s0 - 0.5, s1 + 0.5, -2.1 + i * 0.36, -1.96 + i * 0.36, 12.98, 0.14, TIMBER)),
      ...[4.45, 7.75, 10.95].flatMap((y) => range(6).map((i): RoofPart => {
        const u0 = -1 + i / 3, u1 = -1 + (i + 1) / 3, q = (u: number, d: number, v: number) => FRONT.at3(c + (u * w) / 2, 0.15 + 0.9 * (1 - u * u) - d, v);
        return { type: 'crystal', colour: RAIL, corners: [y, y + 0.07].flatMap((v) => [q(u0, 0, v), q(u1, 0, v), q(u1, 0.08, v), q(u0, 0.08, v)]) };
      })),
      ...[4.0, 7.3, 10.5].flatMap((y) => range(7).map((i) => { const u = -1 + i / 3, t = 0.12 + 0.88 * (1 - u * u); return FRONT.slab(c + (u * w) / 2 - 0.03, c + (u * w) / 2 + 0.03, t - 0.08, t - 0.02, y - 0.15, 0.62, RAIL); })),
      FRONT.slab(c - 0.05, c + 0.05, NICHE, 0, 3.9, 1.7, '#9fa8a6'), FRONT.slab(c - 0.05, c + 0.05, NICHE, 0, 7.2, 1.7, '#9fa8a6'),
      ...[s0 + 0.12, s1 - 0.86].flatMap((s) => [FRONT.slab(s, s + 0.74, 1.86, 1.94, 1.1, 0.06, SASH), ...range(5).map((i) => FRONT.slab(s + 0.06 + i * 0.16, s + 0.1 + i * 0.16, 1.87, 1.93, 0.1, 1.0, SASH))]),
    ]),
  ];
};
const halfRound = (b0: number, b1: number): RoofPart[] => {
  const c = 38 - (b0 + b1) / 2, r = (b1 - b0) / 2 - 0.5, arc = (g: number): [number, number][] => range(7).map((i) => { const q = Math.PI * (0.08 + (0.84 * i) / 6); return [c - (r + g) * Math.cos(q), (r + g) * 0.62 * Math.sin(q) - 0.4]; });
  const pts = arc(0);
  return [
    ...pts.slice(1).map((b, i): RoofPart => {
      const a = pts[i]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] as const, d = 0.12;
      const q = (u: number, t: number, y: number) => UPPER.at3(a[0] + (b[0] - a[0]) * u + n[0] * t, a[1] + (b[1] - a[1]) * u + n[1] * t, y);
      return { type: 'crystal', colour: SASH, glass: GLASS, corners: [10.3, 12.8].flatMap((y) => [q(0, 0, y), q(1, 0, y), q(1, d, y), q(0, d, y)]), bands: [{ from: q(0.5, d, 10.5), to: q(0.5, d, 12.6), width: l - 0.16 }] };
    }),
    { type: 'block', outline: [...arc(0.45), [c + r * 0.9, -0.9], [c - r * 0.9, -0.9]].map(([s, t]) => UPPER.at(s!, t!)), y: 12.8, height: 0.4, colour: CAP },
  ];
};

const ends: RoofPart[] = [
  ...bay(-40.4, -36.7, [-38.5], 2.0), ...bay(36.3, 40.4, [38.4], 2.0),
  ...[[0, 0.6], [3.1, 3.7]].flatMap(([a, b]) => [FRONT.slab(FRONT.length - b!, FRONT.length - a!, -0.6, 0, 10.3, 2.6, STONE), FRONT.slab(FRONT.length - b!, FRONT.length - a!, -3.6, -3, 10.3, 2.6, STONE)]),
  FRONT.slab(FRONT.length - 3.8, FRONT.length + 0.1, -0.65, 0.1, 12.5, 0.6, PALE), FRONT.slab(FRONT.length - 3.8, FRONT.length + 0.1, -3.7, -3, 12.5, 0.6, PALE), FRONT.slab(FRONT.length - 0.65, FRONT.length + 0.1, -3, -0.6, 12.5, 0.6, PALE), FRONT.slab(FRONT.length - 3.8, FRONT.length - 3.1, -3, -0.6, 12.5, 0.6, PALE),
  ...[NORTH, SOUTH].flatMap((F) => [...[4.15, 7.45].flatMap((y) => [...window(F, 3, y, 1.8, 1.9), ...window(F, 7.2, y, 1.8, 1.9)]), F.slab(-0.1, F.length + 0.1, -0.1, 0.25, 9.85, 0.5, PALE), ...nearOnly([F.slab(0, F.length, -0.1, 0.16, 3.45, 0.22, PALE), F.slab(0, F.length, -0.1, 0.16, 6.75, 0.2, PALE)])]),
];
const back: RoofPart[] = [
  ...range(12).map((i) => 3.6 + i * 6.7).flatMap((s) => [BACK.slab(s - 1.35, s + 1.35, -0.05, 0.06, 0, 2.5, '#8d8c86'), ...nearOnly([0.62, 1.25, 1.88].map((y) => BACK.slab(s - 1.35, s + 1.35, 0.05, 0.08, y, 0.05, '#6f6e69')))]),
  ...range(11).map((i) => 7 + i * 6.7).map((s) => BACK.slab(s - 0.5, s + 0.5, -0.05, 0.06, 0, 2.2, SASH)),
  BACK.slab(0, BACK.length, -0.1, 0.25, 9.85, 0.5, PALE), ...nearOnly([BACK.slab(0, BACK.length, -0.1, 0.14, 3.45, 0.22, PALE)]),
];

export default {
  osm: 'w979739707',
  name: 'College Park Townhouses',
  style: 'blank', wall: STONE, roof: '#85827b', trim: SASH, glass: GLASS, surface: 'stone', mortar: JOINT,
  facades: [{ walls: [BACK.at(40, 0)], window: { shape: 'rect', width: 1.7, height: 1.7, spacing: 3.35, margin: 1 }, firstSill: 4.2, floorHeight: 3.25, rows: 2 }],
  roofParts: [
    ...STONES.flatMap(([n, s]) => [...bay(n, s, [(n + s) / 2 - (s - n) / 4 + 0.06, (n + s) / 2 + (s - n) / 4 - 0.06]), ...halfRound(n, s)]),
    ...BALCONIES.flatMap(([n, s]) => balconies(n, s)), ...ends, ...back,
  ],
} satisfies BuildingProfile;
