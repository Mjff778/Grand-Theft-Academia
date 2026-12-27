import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';


const uv = (u: number, v: number): LocalXZ => [+(-19.2 + u * 0.9599 + v * 0.2852).toFixed(2), +(-7.6 - u * 0.2809 + v * 0.9584).toFixed(2)];
const rect = (u0: number, u1: number, v0: number, v1: number): LocalXZ[] => [uv(u0, v0), uv(u1, v0), uv(u1, v1), uv(u0, v1)];
const LONG = 32.4;
const SHORT = 25.2;

const NORTH_PART = uv(16, 7);
const SOUTH_PART = uv(16, 20);

const TAN = '#a39074';
const DARK_PANEL = '#5c5d59';
const CURTAIN = '#3c4a52';
const TIMBER = '#cdb187';
const CRANE = '#b8382c';

const FLOOR = 4.4;
const SOUTH_BASE = 24.4;
const floorsOnSouth = Array.from({ length: 8 }, (_, k) => 21.5 - SOUTH_BASE + (k + 1) * FLOOR);
const ledges = (below: number, above: number): [number, number][] => floorsOnSouth.map((f) => [+(f - below).toFixed(2), +(f + above).toFixed(2)]);

const joints = (from: number, to: number): [number, number][] => {
  const out: [number, number][] = [];
  for (let y = from; y + 0.08 <= to; y += FLOOR / 2) out.push([+y.toFixed(2), +(y + 0.08).toFixed(2)]);
  return out;
};

const SLAB = rect(-0.15, LONG + 0.15, -0.15, SHORT + 0.15);
const TOP_SOUTH = 19.7;
const tier = (y: number, height: number, south = true): RoofPart[] => [
  { type: 'colonnade', from: uv(0.5, 0.5), to: uv(LONG - 0.5, 0.5), count: 6, radius: 0.35, height, y, beam: 0.5, colour: TIMBER },
  ...(south ? [{ type: 'colonnade', from: uv(0.5, SHORT - 0.5), to: uv(LONG - 0.5, SHORT - 0.5), count: 6, radius: 0.35, height, y, beam: 0.5, colour: TIMBER } satisfies RoofPart] : []),
  { type: 'colonnade', from: uv(0.5, 6.55), to: uv(0.5, 18.65), count: 3, radius: 0.35, height, y, beam: 0.5, colour: TIMBER },
  { type: 'colonnade', from: uv(LONG - 0.5, 6.55), to: uv(LONG - 0.5, 18.65), count: 3, radius: 0.35, height, y, beam: 0.5, colour: TIMBER },
];

const brace = (u0: number, v0: number, u1: number, v1: number, y0: number, y1: number, steps: number): RoofPart[] =>
  Array.from({ length: steps }, (_, i) => {
    const a = i / steps, b = (i + 1) / steps;
    const ua = u0 + (u1 - u0) * a, ub = u0 + (u1 - u0) * b, va = v0 + (v1 - v0) * a, vb = v0 + (v1 - v0) * b;
    const lo = Math.min(y0 + (y1 - y0) * a, y0 + (y1 - y0) * b), hi = Math.max(y0 + (y1 - y0) * a, y0 + (y1 - y0) * b);
    const outline = u0 === u1
      ? rect(u0 - 0.25, u0 + 0.25, Math.min(va, vb), Math.max(va, vb))
      : rect(Math.min(ua, ub), Math.max(ua, ub), v0 - 0.25, v0 + 0.25);
    return { type: 'block', outline, height: +(hi - lo + 0.56).toFixed(2), y: +(lo - 0.28).toFixed(2), colour: TIMBER };
  });
const braces = (face: 'u' | 'v', at: number, posts: number[], y: number, height: number, steps: number): RoofPart[] =>
  posts.slice(1).flatMap((p, k) => {
    const q = posts[k] ?? p;
    const [y0, y1] = k % 2 === 0 ? [y + 0.3, y + height - 0.3] : [y + height - 0.3, y + 0.3];
    return face === 'u' ? brace(q, at, p, at, y0, y1, steps) : brace(at, q, at, p, y0, y1, steps);
  });
const LONG_POSTS = Array.from({ length: 6 }, (_, i) => +(0.5 + (i * (LONG - 1)) / 5).toFixed(2));
const SHORT_POSTS = [6.55, 12.6, 18.65];
const tierBraces = (y: number, height: number, steps: number, south = true): RoofPart[] => [
  ...braces('u', 0.5, LONG_POSTS, y, height, steps),
  ...(south ? braces('u', SHORT - 0.5, LONG_POSTS, y, height, steps) : []),
  ...braces('v', 0.5, SHORT_POSTS, y, height, steps),
  ...braces('v', LONG - 0.5, SHORT_POSTS, y, height, steps),
];
const RAIL = '#8fa3b0';
const rails = (u0: number, u1: number, v0: number, v1: number, y: number, sides = 'nesw'): RoofPart[] => [
  ...(sides.includes('n') ? [rect(u0, u1, v0 - 0.1, v0)] : []),
  ...(sides.includes('s') ? [rect(u0, u1, v1, v1 + 0.1)] : []),
  ...(sides.includes('w') ? [rect(u0 - 0.1, u0, v0, v1)] : []),
  ...(sides.includes('e') ? [rect(u1, u1 + 0.1, v0, v1)] : []),
].map((outline): RoofPart => ({ type: 'block', outline, height: 1, y, colour: RAIL }));
const CORE = '#2a2c2e';
const steel = (u0: number, u1: number, v0: number, v1: number, y: number, height: number): RoofPart =>
  ({ type: 'block', outline: rect(u0, u1, v0, v1), height, y, colour: CORE });

const MAST_U = LONG - 3.2, MAST_V = -1.8;
const girts = (y: number): RoofPart[] => [
  rect(MAST_U - 0.96, MAST_U + 0.96, MAST_V - 0.96, MAST_V - 0.84),
  rect(MAST_U - 0.96, MAST_U + 0.96, MAST_V + 0.84, MAST_V + 0.96),
  rect(MAST_U - 0.96, MAST_U - 0.84, MAST_V - 0.84, MAST_V + 0.84),
  rect(MAST_U + 0.84, MAST_U + 0.96, MAST_V - 0.84, MAST_V + 0.84),
].map((outline): RoofPart => ({ type: 'block', outline, height: 0.12, y, colour: CRANE }));

export default {
  osm: 'w1500315033',
  name: 'Academic Wood Tower',
  wall: TAN,
  roof: '#6b6862',
  trim: '#3a3d3f',
  glass: '#86a0ad',
  style: 'blank',
  wallColours: [
    { parts: [NORTH_PART], sides: ['n', 'e'], colour: CURTAIN },
    { parts: [SOUTH_PART], sides: ['e', 's'], colour: DARK_PANEL },
  ],
  facades: [
    { parts: [NORTH_PART], sides: ['n', 'e'], window: { shape: 'rect', width: 2.75, height: 4.1, spacing: 3, margin: 0.3 }, firstSill: 17.45, floorHeight: FLOOR },
    { parts: [NORTH_PART], sides: ['n', 'e'], window: { shape: 'rect', width: 2.75, height: 3.35, spacing: 3, margin: 0.3 }, firstSill: 57.05, floorHeight: FLOOR, rows: 1, add: true },
    { parts: [NORTH_PART], sides: ['n', 'e'], window: { shape: 'rect', width: 2.75, height: 5.3, spacing: 3, margin: 0.3 }, firstSill: 0.3, floorHeight: 5.6, rows: 3, add: true },
    { parts: [SOUTH_PART], sides: ['e'], window: { shape: 'rect', width: 2.6, height: 2.2, spacing: 3, margin: 0.8 }, firstSill: 1.9, floorHeight: FLOOR },
  ],
  roofParts: [
    { type: 'wallBands', parts: [SOUTH_PART], sides: ['e', 's'], bands: ledges(0.12, 0.11), depth: 1.15, colour: TIMBER },
    { type: 'wallBands', parts: [SOUTH_PART], sides: ['e', 's'], bands: ledges(0.1, 0.13), depth: 1.2, colour: '#3e3f3c' },
    { type: 'wallBands', parts: [NORTH_PART], sides: ['w'], bands: joints(17.1, 60.5), depth: 0.05, colour: '#85765f' },
    { type: 'wallBands', parts: [SOUTH_PART], sides: ['w'], bands: joints(25.9 - SOUTH_BASE, 61 - SOUTH_BASE - 0.5), depth: 0.05, colour: '#85765f' },
    { type: 'block', outline: SLAB, height: 0.5, y: 61, colour: TIMBER },
    ...tier(61.5, 3.5),
    { type: 'block', outline: SLAB, height: 0.4, y: 65.5, colour: TIMBER },
    ...tier(65.9, 3.5),
    { type: 'block', outline: SLAB, height: 0.4, y: 69.9, colour: TIMBER },
    ...tier(70.3, 1.9, false),
    { type: 'block', outline: rect(-0.15, LONG + 0.15, -0.15, TOP_SOUTH), height: 0.3, y: 71.9, colour: TIMBER },
    ...tierBraces(61.5, 3.5, 10),
    ...tierBraces(65.9, 3.5, 10),
    ...tierBraces(70.3, 1.9, 6, false),
    ...rails(-0.05, LONG + 0.05, -0.05, TOP_SOUTH - 0.1, 72.2),
    ...rails(-0.05, LONG + 0.05, TOP_SOUTH, SHORT + 0.05, 70.3, 'esw'),
    steel(17, 22, 13, 18, 61, 11.2),
    ...([[17, 13], [21.7, 13], [21.7, 17.7], [17, 17.7]] as const).map(([u, v]) => steel(u, u + 0.3, v, v + 0.3, 72.2, 4.3)),
    ...[74.2, 76.2].flatMap((y) => [steel(17, 22, 13, 13.3, y, 0.3), steel(17, 22, 17.7, 18, y, 0.3), steel(17, 17.3, 13.3, 17.7, y, 0.3), steel(21.7, 22, 13.3, 17.7, y, 0.3)]),
    { type: 'block', outline: rect(-0.25, 0.1, 13.9, 16.7), height: 32.4, y: 28.6, colour: '#3a4248' },
    { type: 'block', outline: rect(-0.25, 0.1, 13.9, 16.7), height: 4.2, y: 24.4, colour: '#86a0ad' },
    { type: 'block', outline: rect(0.3, LONG - 2, 13.5, SHORT - 2), height: 4.1, y: 20.3, colour: '#2a2c2e' },
    { type: 'block', outline: rect(0.05, LONG - 0.05, 13.8, SHORT - 0.05), height: 0.3, y: 24.1, colour: TIMBER },
    ...([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([du, dv]): RoofPart => ({ type: 'block',
      outline: rect(MAST_U + du * 0.9 - 0.11, MAST_U + du * 0.9 + 0.11, MAST_V + dv * 0.9 - 0.11, MAST_V + dv * 0.9 + 0.11), height: 87, y: 0, colour: CRANE })),
    { type: 'block', outline: rect(MAST_U - 0.9, MAST_U + 0.9, MAST_V - 0.9, MAST_V + 0.9), height: 0.4, y: 86.6, colour: CRANE },
    { type: 'block', outline: rect(MAST_U - 2.6, MAST_U - 1.1, MAST_V - 0.9, MAST_V + 0.9), height: 2.3, y: 84.4, colour: '#e2e2dc' },
    { type: 'block', outline: rect(MAST_U - 0.5, MAST_U + 0.5, MAST_V - 0.5, MAST_V + 0.5), height: 6, y: 88.8, colour: CRANE },
    { type: 'skybridge', from: uv(MAST_U, MAST_V - 0.6), to: uv(MAST_U - 52, MAST_V - 0.6), width: 0.2, y: 87, height: 0.2, colour: CRANE },
    { type: 'skybridge', from: uv(MAST_U, MAST_V + 0.6), to: uv(MAST_U - 52, MAST_V + 0.6), width: 0.2, y: 87, height: 0.2, colour: CRANE },
    { type: 'skybridge', from: uv(MAST_U, MAST_V), to: uv(MAST_U - 52, MAST_V), width: 0.2, y: 88.5, height: 0.2, colour: CRANE },
    ...Array.from({ length: 28 }, (_, k) => girts(3 + 3 * k)).flat(),
    ...[-0.6, 0.6].map((dv): RoofPart => ({ type: 'skybridge', from: uv(MAST_U, MAST_V + dv), to: uv(MAST_U + 13, MAST_V + dv), width: 0.2, y: 87, height: 0.2, colour: CRANE })),
  ],
} satisfies BuildingProfile;
