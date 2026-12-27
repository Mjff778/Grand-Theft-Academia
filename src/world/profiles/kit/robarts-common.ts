import type { LocalXZ, RoofPart } from '../../appearance/profile.ts';
import { nearOnly } from './near-only.ts';
import { GLASS as PANE } from './robarts-base.ts';
import { wallFrame } from './wall-frame.ts';

const PLANT_ROOMS: LocalXZ[] = [[-28, 25], [-40, -5]];
export const COMMON: LocalXZ[] = [[-27, 40], [-45, 0], ...PLANT_ROOMS];

const GLASS = '#95b2c6';
const MULLION = '#4f5b64';
const SLAB = '#cbd0cc';
const WOOD = '#b99350';
export const METAL = '#7f7d7d';
export const SOFFIT = '#47484a';

const FOOT = 4.8;
const HEAD = 23.8;
const FLOOR = 4.3;
const NORTH = -19.95;
const SOUTH = 47.05;
const westX = (z: number): number => -53.3 + (z + 19.95) * 0.2843;

type P = [number, number, number];
const lerp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

function box(d: number) {
  const west = (y: number, z: number): P => [westX(z) - d, y, z];
  const A = west(FOOT, NORTH - d);
  const E = west(FOOT, SOUTH + d);
  const R = west(HEAD, -13);
  const S: P = [-50.6, HEAD, NORTH - d];
  const P_ = west(HEAD, 44.8);
  const Q: P = [-30.3, HEAD, SOUTH + d];
  const B0: P = [-35.6, FOOT, NORTH - d], B1: P = [-35.6, HEAD, NORTH - d];
  const D0: P = [-21.8, FOOT, SOUTH + d], D1: P = [-21.8, HEAD, SOUTH + d];
  return { A, E, R, S, P: P_, Q, west, corners: [A, E, B0, D0, R, S, P_, Q, B1, D1] };
}

type Band = { from: P; to: P; width: number };
type Box = ReturnType<typeof box>;

function course(b: Box, y: number, width: number, d: number): Band[] {
  const t = (y - FOOT) / (HEAD - FOOT);
  return [
    { from: b.west(y, NORTH - d), to: b.west(y, SOUTH + d), width },
    { from: [westX(SOUTH + d) - d, y, SOUTH + d], to: [-21.8, y, SOUTH + d], width },
    { from: lerp(b.A, b.R, t), to: lerp(b.A, b.S, t), width },
    { from: lerp(b.E, b.P, t), to: lerp(b.E, b.Q, t), width },
  ];
}

function foldVerticals(foot: P, a: P, b: P, count: number, width: number): Band[] {
  const u: P = [a[0] - foot[0], a[1] - foot[1], a[2] - foot[2]];
  const v: P = [b[0] - foot[0], b[1] - foot[1], b[2] - foot[2]];
  const n: P = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const k = n[1] / (n[0] ** 2 + n[1] ** 2 + n[2] ** 2);
  const down: P = [n[0] * k, -1 + n[1] * k, n[2] * k];
  return Array.from({ length: count }, (_, i) => {
    const top = lerp(a, b, (i + 1) / (count + 1));
    return { from: top, to: [top[0] + down[0] * 24, top[1] + down[1] * 24, top[2] + down[2] * 24] as P, width };
  });
}

const FLOORS = [1, 2, 3, 4].map((k) => FOOT + k * FLOOR);

const first = box(0);
const slabs: Band[] = [
  ...FLOORS.flatMap((y) => course(first, y, 0.4, 0)),
  ...course(first, HEAD - 0.15, 0.3, 0),
  ...[0, 1, 2].map((k): Band => ({ from: first.west(FOOT + k * FLOOR + 0.2, 41), to: first.west(FOOT + (k + 1) * FLOOR - 0.2, 34), width: 0.55 })),
];

const second = box(0.025);
const mullions: Band[] = [
  ...Array.from({ length: 44 }, (_, i): Band => {
    const z = NORTH + 0.9 + i * 1.5;
    return { from: second.west(FOOT, z), to: second.west(HEAD, z), width: 0.08 };
  }),
  ...Array.from({ length: 8 }, (_, i): Band => {
    const x = -32.9 + i * 1.45;
    return { from: [x, FOOT, SOUTH + 0.025], to: [x, HEAD, SOUTH + 0.025], width: 0.08 };
  }),
  ...foldVerticals(second.A, second.R, second.S, 4, 0.08),
  ...foldVerticals(second.E, second.P, second.Q, 3, 0.08),
  ...FLOORS.flatMap((y) => course(second, y - 0.95, 0.07, 0.025)),
  { from: second.A, to: second.R, width: 0.3 }, { from: second.A, to: second.S, width: 0.3 },
  { from: second.E, to: second.P, width: 0.3 }, { from: second.E, to: second.Q, width: 0.3 },
  { from: second.R, to: second.west(FOOT, 5.5), width: 0.35 },
  { from: second.west(FOOT, 7), to: second.P, width: 0.35 },
];

const FRAMES: [number, number, number, number][] = [
  [-3.9, 1.5, 12.8, 18.3], [10.8, 15.4, 12.8, 18.3], [29.5, 33.5, 13.2, 18.3], [-12.5, -8, 8.6, 13.8], [20, 25, 8.6, 13.8],
  [5.6, 10.5, 4.3, 9.8], [29.5, 33.5, 4.3, 9.8], [-12, -7, 0.4, 5.3], [-3.6, 1, 0.4, 5.3], [20, 25, 0.4, 5.3],
];
const HALF = 0.17;
const bar = (z0: number, z1: number, y0: number, y1: number) => ({
  type: 'crystal' as const,
  colour: WOOD,
  corners: [y0, y1].flatMap((y): P[] => [z0, z1].flatMap((z): P[] => [[westX(z) - 0.11, y, z], [westX(z), y, z]])),
});
const frames = FRAMES.flatMap(([z0, z1, h0, h1]) => {
  const y0 = FOOT + h0, y1 = FOOT + h1;
  return [
    bar(z0, z1, y0 - HALF, y0 + HALF), bar(z0, z1, y1 - HALF, y1 + HALF),
    bar(z0 - HALF, z0 + HALF, y0, y1), bar(z1 - HALF, z1 + HALF, y0, y1),
  ];
});

const northPanel = {
  corners: ([FOOT, HEAD] as const).flatMap((y): P[] => [[-50.6, y, NORTH - 0.09], [-35.55, y, NORTH - 0.09], [-35.55, y, -19.7], [-50.6, y, -19.7]]),
  bands: Array.from({ length: 11 }, (_, i): Band => ({ from: [-49.6 + i * 1.3, FOOT, NORTH - 0.09], to: [-49.6 + i * 1.3, HEAD, NORTH - 0.09], width: 0.06 })),
};

const SOUTH_DOORS = wallFrame([-30.3, 46.9], [-21.5, 46.9], [-26, 40]);
const SILVER = '#8f999f', BAY = 1.74;
const commonEntrance: RoofPart[] = Array.from({ length: 5 }, (_, i) => 0.92 + i * BAY).flatMap((s, i): RoofPart[] => [
  SOUTH_DOORS.window(s, 2.6, BAY, 1.9, SILVER, PANE, { depth: 0.14, bar: 0.07 }),
  ...(i === 1 || i === 2 || i === 4
    ? [-0.42, 0.42].map((d) => SOUTH_DOORS.window(s + d, 0.04, 0.84, 2.5, '#59626a', PANE, { depth: 0.2, bar: 0.1 }))
    : [SOUTH_DOORS.window(s, 0.04, BAY, 2.56, SILVER, PANE, { depth: 0.14, bar: 0.07 })]),
  ...(i === 1 || i === 2 || i === 4 ? nearOnly([-0.08, 0.08].map((d) => SOUTH_DOORS.slab(s + d - 0.03, s + d + 0.03, 0.24, 0.32, 0.8, 0.7, '#c9cdcf'))) : []),
]);

export const common = (): RoofPart[] => [
  ...commonEntrance,
  { type: 'crystal', corners: first.corners, bands: slabs, colour: GLASS, glass: SLAB },
  { type: 'crystal', corners: second.corners, bands: mullions, colour: GLASS, glass: MULLION },
  ...frames,
  { type: 'crystal', corners: northPanel.corners, bands: northPanel.bands, colour: METAL, glass: MULLION },
  { type: 'block', outline: [[-53.35, -20], [-35.6, -20], [-21.8, 47.1], [-34.3, 47.1]], y: FOOT - 0.3, height: 0.35, colour: SOFFIT },
  {
    type: 'block', outline: [[westX(-13), -13], [-50.6, -19.95], [-35.6, -19.95], [-21.8, 47.05], [-30.3, 47.05], [westX(44.8), 44.8]],
    y: HEAD - 0.05, height: 0.2, colour: '#d0d2ce',
  },
  { type: 'block', outline: [[westX(-6) + 1.2, -6], [westX(-6) + 2, -6], [westX(22) + 2, 22], [westX(22) + 1.2, 22]], y: 0, height: 2, colour: '#aaa293' },
  { type: 'wallRibs', walls: [[-19.6, 43.5], [-17.8, 39.9]], width: 0.07, depth: 0.04, spacing: 1.2, margin: 0.4, colour: MULLION },
  { type: 'parapet', parts: PLANT_ROOMS, height: 0.5, depth: 0.35, colour: '#a9a8a4' },
  { type: 'block', outline: [[-27.2, 11.5], [-20.2, 36.3], [-29, 36.4], [-30.5, 33.5], [-35.4, 16.2]], height: 0.3, colour: '#728a4a' },
  { type: 'block', outline: [[-29.4, 2], [-39.8, 2.1], [-41.6, -4.8], [-41.8, -13], [-34, -13.1]], height: 0.3, colour: '#728a4a' },
];
