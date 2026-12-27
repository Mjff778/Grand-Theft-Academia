import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { arch, panel } from './kit/wall-panel.ts';
import { wallFrame } from './kit/wall-frame.ts';
import type { WallFrame } from './kit/wall-frame.ts';


const TAN = '#94664e';
const PINK = '#bd4c5e';
const NAVY = '#434a58';
const GREY = '#a7a9ab';
const CREAM = '#decba6';
const HEADS = '#d3c08d';
const SHINGLES = '#43454a';
const BOARD = '#22302a';
const BLACK = '#1e1f21';
const STONE = '#7d766a';
const STUCCO = '#9b9b98';
const WOOD = '#8a5a36';
const DECK = '#7b6149';
const WHITE = '#e4e2da';
const DARK = '#26282b';
const GLASS = '#2d353b';
const EAVE = 8.5;

const F = wallFrame([11.19, -9.56], [-15.26, -1.66], [0, 0]);
const W = wallFrame([-15.26, -1.66], [-11.09, 12.28], [0, 0]);
const B = wallFrame([-11.09, 12.28], [-6.59, 10.94], [0, 0]);
const D = wallFrame([5.62, 8.12], [11.18, 6.46], [0, 0]);

const gable = (G: WallFrame, s: number, w: number, rise: number, back: number, fill: string, board = BOARD): RoofPart[] => [
  { type: 'gableRoof', outline: G.rect(s - w / 2, s + w / 2, 0, -back), y: EAVE, height: rise, ridge: 'long', overhang: 0.3, gable: fill, colour: SHINGLES },
  ...[-1, 1].map((d): RoofPart => ({
    type: 'crystal', colour: board,
    corners: [0.24, 0.34].flatMap((t) => [G.at3(s + d * (w / 2 + 0.3), t, EAVE - 0.5), G.at3(s + d * (w / 2 + 0.3), t, EAVE - 0.2), G.at3(s, t, EAVE + rise + 0.03), G.at3(s, t, EAVE + rise - 0.3)]),
  })),
];
const half = (s: number, foot: number, rise: number, colour: string): RoofPart =>
  ({ type: 'crystal', colour, corners: [-0.04, 0.03].flatMap((t) => [F.at3(s, t, EAVE), F.at3(foot, t, EAVE), F.at3(s, t, EAVE + rise - 0.05)]) });

const sash = (G: WallFrame, s: number, y: number, w: number, h: number, frame: string, head: string): RoofPart[] => [
  G.window(s, y, w, h, frame, GLASS),
  G.slab(s - w / 2, s + w / 2, 0, 0.1, y + h / 2 - 0.04, 0.08, frame),
  G.slab(s - w / 2 - 0.1, s + w / 2 + 0.1, -0.02, 0.14, y - 0.14, 0.14, head), G.slab(s - w / 2 - 0.12, s + w / 2 + 0.12, -0.02, 0.07, y + h, 0.24, head),
];
const arched = (G: WallFrame, s: number, y: number, w: number, spring: number, rise: number, frame: string, ring: string, lights = 2): RoofPart[] => [
  G.window(s, y, w, spring - y, frame, GLASS), ...arch(G, s, w, spring, rise, ring, GLASS, { deep: 0.28, out: 0.09, k: 8 }),
  G.slab(s - w / 2, s + w / 2, 0, 0.1, spring - 0.05, 0.1, frame),
  ...Array.from({ length: lights - 1 }, (_, i) => { const x = s - w / 2 + ((i + 1) * w) / lights; return G.slab(x - 0.035, x + 0.035, 0, 0.1, y, spring - y, frame); }),
  G.slab(s - w / 2 - 0.12, s + w / 2 + 0.12, -0.02, 0.15, y - 0.16, 0.16, STONE),
];
const dome = (G: WallFrame, s: number, w: number, y: number, rise: number, out: number): RoofPart => ({
  type: 'crystal', colour: BLACK,
  corners: [[0, 1, 1], [out * 0.7, 0.96, 0.72], [out, 0.88, 0.12]].flatMap(([t, k, r]) =>
    Array.from({ length: 7 }, (_, i) => { const q = (Math.PI * i) / 6; return G.at3(s - (w / 2) * k! * Math.cos(q), t!, y + rise * r! * Math.sin(q)); })),
});
const door = (s: number, w: number, h: number, colour: string, treads: string, steps = true): RoofPart[] => [
  F.slab(s - w / 2 - 0.1, s + w / 2 + 0.1, -0.02, 0.07, 1.1, h + 0.12, DARK), F.slab(s - w / 2, s + w / 2, -0.02, 0.1, 1.1, h, colour),
  F.window(s, 2.0, w * 0.62, h - 1.15, colour, GLASS, { depth: 0.13, bar: 0.05 }),
  ...(steps ? [F.slab(s - w / 2 - 0.2, s + w / 2 + 0.2, 0, 0.9, 0.95, 0.15, treads),
    ...[0, 1, 2, 3].map((k) => F.slab(s - w / 2 - 0.1, s + w / 2 + 0.1, 0.9 + k * 0.28, 1.18 + k * 0.28, 0, 0.8 - k * 0.2, treads))] : []),
];
const railing = (a: number, b: number, t: number, y: number, colour: string): RoofPart[] => {
  const n = Math.round((b - a) / 0.3), gap = (b - a - 0.06) / n;
  return [
    F.slab(a, b, t - 0.06, t, y + 0.9, 0.07, colour), F.slab(a, b, t - 0.06, t, y + 0.12, 0.06, colour),
    ...Array.from({ length: n + 1 }, (_, i) => F.slab(a + i * gap, a + i * gap + 0.06, t - 0.06, t, y, 0.95, colour)),
  ];
};
const dormer = (s: number, w: number): RoofPart[] => [
  { type: 'block', outline: F.rect(s - w / 2, s + w / 2, -0.7, -3.4), y: EAVE, height: 1.75, colour: '#34373a' },
  { type: 'gableRoof', outline: F.rect(s - w / 2, s + w / 2, -0.7, -4.4), y: EAVE + 1.75, height: 0.75, ridge: 'long', overhang: 0.15, gable: '#34373a', colour: SHINGLES },
  { type: 'crystal', colour: WHITE, glass: GLASS, corners: [9.1, 10.1].flatMap((y) => [F.at3(s - 0.35, -0.72, y), F.at3(s + 0.35, -0.72, y), F.at3(s + 0.35, -0.62, y), F.at3(s - 0.35, -0.62, y)]), bands: [{ from: F.at3(s, -0.62, 9.18), to: F.at3(s, -0.62, 10.02), width: 0.54 }] },
];

const roofs: RoofPart[] = [
  { type: 'gableRoof', outline: F.rect(0, F.length, 0, -12.35), y: EAVE, height: 3.2, ridge: 'long', overhang: 0, gable: TAN, colour: SHINGLES },
  ...[[0, 2.4], [9.0, 13.7], [20.2, 22.8]].flatMap(([a, b]) => [F.slab(a!, b!, -0.1, 0.32, 8.3, 0.2, BLACK), F.slab(a!, b!, -0.5, 0.32, 8.5, 0.1, SHINGLES)]),
  ...gable(F, 5.7, 6.1, 3.0, 6.35, PINK), half(5.7, 8.75, 3.0, NAVY),
  ...gable(F, 16.95, 6.0, 3.0, 6.35, GREY), half(16.95, 19.95, 3.0, CREAM),
  ...gable(F, 25.3, 4.5, 3.1, 6.35, TAN),
  ...gable(B, 2.35, 4.6, 2.9, 8.4, STUCCO, '#3a3c3d'), ...gable(D, 2.9, 5.7, 3.0, 9.0, STUCCO, '#3a3c3d'),
  ...[1.4, 10.35, 12.9, 21.9].flatMap((s) => dormer(s, 1.3)),
  ...[[12.0, -4.6], [22.8, -6.2], [2.7, -6.2], [17.0, -8.6]].map(([s, t]) => F.slab(s! - 0.35, s! + 0.35, t! - 0.4, t! + 0.4, 9.5, 3.2, '#76503f')),
];

const front: RoofPart[] = [
  ...panel(F, 0, 5.7, 0, EAVE, PINK), ...panel(F, 5.7, 11.6, 0, EAVE, NAVY), ...panel(F, 11.6, 16.9, 0, EAVE, GREY), ...panel(F, 16.9, 19.9, 0, EAVE, CREAM),
  F.slab(0, 5.7, -0.03, 0.1, 0, 1.0, '#a9414f'), F.slab(5.7, 11.6, -0.03, 0.08, 0, 1.0, '#3a404c'), F.slab(11.6, 19.9, -0.03, 0.08, 0, 1.0, '#8d8f91'),
  F.slab(19.9, F.length, -0.03, 0.06, 0.9, 2.1, BLACK), F.slab(19.9, F.length, -0.03, 0.12, 0, 0.9, STONE),
  F.slab(0, 5.7, 0, 0.09, 4.72, 0.12, '#9d3d4d'), F.slab(5.7, 11.6, 0, 0.09, 4.72, 0.12, '#343a46'), F.slab(11.6, 14.1, 0, 0.09, 4.95, 0.12, '#8f9193'), F.slab(19.9, F.length, 0, 0.09, 4.72, 0.12, HEADS),
  ...[0.85, 2.0].flatMap((s) => sash(F, s, 5.1, 0.7, 2.2, DARK, '#9d3d4d')), ...sash(F, 4.35, 5.1, 0.75, 2.2, DARK, '#9d3d4d'),
  ...sash(F, 7.05, 5.1, 0.85, 2.2, DARK, '#343a46'), ...sash(F, 10.2, 5.1, 1.7, 2.2, DARK, '#343a46'),
  dome(F, 7.05, 1.3, 6.8, 0.7, 0.7), dome(F, 10.2, 2.1, 6.8, 0.75, 0.75),
  ...sash(F, 12.75, 5.2, 1.6, 2.1, DARK, '#6f7174'), ...sash(F, 16.05, 5.1, 0.8, 2.2, DARK, '#6f7174'), ...sash(F, 18.5, 5.1, 0.95, 2.2, DARK, '#8a6a52'),
  ...[21.15, 22.3].flatMap((s) => sash(F, s, 5.1, 0.85, 2.2, DARK, HEADS)), ...arched(F, 25.4, 5.1, 1.8, 6.8, 0.6, WHITE, HEADS),
  ...[4.95, 6.4].flatMap((s) => sash(F, s, 8.75, 0.65, 1.1, s < 5.7 ? WHITE : DARK, s < 5.7 ? '#9d3d4d' : '#343a46')),
  ...[16.2, 17.7].flatMap((s) => sash(F, s, 8.75, 0.65, 1.1, s < 16.9 ? DARK : WHITE, s < 16.9 ? '#6f7174' : '#8a6a52')), ...sash(F, 25.3, 8.8, 0.8, 1.25, DARK, HEADS),

  ...arched(F, 1.5, 1.5, 1.25, 3.3, 0.6, DARK, '#9d3d4d'), F.slab(0.5, 2.7, 0, 0.12, 4.25, 0.42, BLACK),
  ...door(4.35, 1.1, 2.2, '#2c2a2c', '#77736d'), dome(F, 4.35, 2.4, 3.6, 1.1, 1.3),
  ...door(7.1, 1.1, 2.2, '#2c2a2c', '#77736d'), dome(F, 7.1, 2.4, 3.6, 1.1, 1.3),
  ...door(9.95, 1.6, 2.0, WOOD, BLACK, false), ...arch(F, 9.95, 1.6, 3.12, 0.8, '#343a46', WOOD, { deep: 0.2, out: 0.12 }),
  ...door(12.75, 1.3, 2.0, '#55585b', BLACK, false), ...arch(F, 12.75, 1.3, 3.12, 0.65, '#6f7174', GLASS, { deep: 0.24, out: 0.12 }),
  F.slab(14.3, 17.1, 0, 0.3, 3.6, 1.25, '#e6e2d6'), F.slab(14.42, 16.98, 0.25, 0.36, 3.72, 0.3, '#b5322e'), F.slab(14.42, 15.2, 0.25, 0.36, 4.1, 0.62, '#2f5a8c'),
  F.window(15.0, 1.5, 1.1, 1.9, '#3a3c3e', GLASS), ...door(16.35, 0.95, 2.2, '#3a3c3e', DECK),
  F.window(18.6, 1.4, 2.0, 2.1, BLACK, GLASS), F.slab(18.57, 18.63, 0, 0.11, 1.4, 2.1, BLACK), dome(F, 18.6, 2.6, 3.5, 1.1, 1.2),
  F.slab(19.2, 19.8, 0, 0.12, 5.4, 0.9, '#efe6cf'), F.slab(19.25, 19.75, 0.08, 0.16, 5.9, 0.32, '#b5322e'),
  ...arched(F, 21.6, 1.5, 1.6, 3.0, 0.75, '#2b2522', HEADS), ...arched(F, 25.6, 1.5, 1.8, 3.0, 0.85, '#2b2522', HEADS),
  ...door(23.55, 1.0, 1.9, '#4a2f22', DECK), ...arch(F, 23.55, 1.0, 3.02, 0.5, HEADS, GLASS, { deep: 0.26, out: 0.12 }),
  F.slab(8.75, 15.6, 0, 1.9, 0, 1.0, BLACK), ...railing(8.75, 15.6, 1.9, 1.0, BLACK),
  ...[9.0, 10.5, 12.0].flatMap((s) => [F.slab(s, s + 1.4, 1.95, 2.4, 0, 0.6, '#2b2c2e'), F.slab(s + 0.05, s + 1.35, 2.0, 2.35, 0.6, 0.3, '#4c6238')]),
  F.slab(2.75, 3.4, 0.9, 1.5, 0, 0.8, '#2b2c2e'),
  F.slab(17.2, 22.8, 0, 2.0, 0, 0.55, DECK), F.slab(24.3, F.length, 0, 2.0, 0, 0.55, DECK),
  ...railing(17.2, 22.8, 2.0, 0.55, DECK), ...railing(24.3, F.length, 2.0, 0.55, DECK), F.slab(26.2, F.length, 2.05, 2.5, 0, 1.2, '#3f5135'),
];

const side: RoofPart[] = [
  W.slab(0, W.length, -0.03, 0.12, 0, 1.6, STONE), W.slab(0, W.length, -0.03, 0.05, 1.6, 2.9, BLACK),
  ...[3.2, 7.5, 12.6].map((s) => W.slab(s - 0.45, s + 0.45, 0, 0.16, 0.6, 0.6, '#a9b3b1')),
  W.slab(0.4, 3.6, 0, 0.16, 3.2, 4.0, '#dcdcd8'), W.slab(0.55, 3.45, 0.1, 0.2, 3.4, 1.4, '#3f8f93'), W.slab(0.55, 3.45, 0.1, 0.2, 4.95, 0.6, '#a78fb0'),
  ...[7.5, 9.8, 13.0].flatMap((s) => [W.window(s, 2.4, 0.9, 1.9, '#2b2522', GLASS), dome(W, s, 1.3, 4.1, 0.8, 0.7)]),
  ...[9.8, 13.0].flatMap((s) => arched(W, s, 5.6, 0.9, 7.3, 0.35, WHITE, HEADS, 1)),
  ...[5.3, 7.1].flatMap((s) => sash(W, s, 9.0, 0.65, 1.1, WHITE, HEADS)),
];

const rear: RoofPart[] = [
  ...[B, D].flatMap((G): RoofPart[] => [
    G.slab(0, G.length, -0.03, 0.05, 0, 3.3, '#d9d8d2'),
    ...sash(G, G.length / 2, 8.8, 0.7, 1.0, WHITE, STUCCO),
    ...[0.28, 0.72].flatMap((k) => sash(G, G.length * k, 5.0, 0.9, 1.7, WHITE, '#84847f')),
    G.window(G.length * 0.28, 1.2, 1.0, 1.4, WHITE, GLASS), G.slab(G.length * 0.72 - 0.45, G.length * 0.72 + 0.45, -0.02, 0.1, 0.1, 2.1, '#8e2f2b'),
  ]),
  ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => D.slab(4.3 - k * 0.3, 4.6 - k * 0.3, 0.1, 1.0, 0.25 + k * 0.31, 0.08, BLACK)),
  D.slab(0.2, 1.6, 0.1, 1.2, 3.3, 0.1, BLACK), D.slab(0.2, 1.6, 1.14, 1.2, 4.25, 0.07, BLACK),
  ...[0.2, 0.9, 1.54].map((s) => D.slab(s, s + 0.07, 1.13, 1.2, 0, 4.3, BLACK)),
];

const profile: BuildingProfile = {
  osm: 'w151633613',
  name: '5-15 Charles Street West',
  wall: TAN,
  roof: SHINGLES,
  trim: WHITE,
  glass: GLASS,
  style: 'blank',
  surface: 'brick',
  mortar: '#b39c88',
  wallColours: [
    { walls: [B.at(2.3, 0), D.at(2.9, 0), [-6.87, 9.98], [10.72, 4.93], [5.45, 7.55], [12.62, 2.9]], colour: STUCCO },
    { walls: [[-1.24, 8.92]], colour: '#d9d8d2' },
  ],
  facades: [
    { walls: [[-1.24, 8.92]], window: { shape: 'rect', width: 0.9, height: 1.2, spacing: 2.8, margin: 1 }, firstSill: 1.3, floorHeight: 3, rows: 1 },
  ],
  roofParts: [...roofs, ...front, ...side, ...rear],
};

export default profile;
