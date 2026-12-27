import type { RoofPart } from '../appearance/profile.ts';
import type { FloorSpec, StreetEntry, WindowAt } from '../appearance/street-profile.ts';
import { bayColumn, fineNear, gridWindow, precastGrid, shade, surround } from '../profiles/kit/facade-pieces.ts';
import { wallFrame } from '../profiles/kit/wall-frame.ts';
import { panel, type Hole } from '../profiles/kit/wall-panel.ts';

const hole = (s0: number, s1: number, y0: number, y1: number): Hole => ({ at: (s0 + s1) / 2, width: s1 - s0, y0, y1 });

const PRECAST = '#b5ad9f';
const REVEAL = '#8d867a';
const CROWN = '#aca697';
const SLATE = '#4b515b';
const FASCIA = '#5d636a';
const GREEN = '#3fa535';
const PANE = '#2c343c';
const BASE = 10, ROW = 3.3, ROWS = 19, GRID = 2.71, GRID_TOP = BASE + ROWS * ROW, TOP_77 = 80.8;
const N77 = wallFrame([10.29, -31.65], [-26.31, -21.25], [0, 0]), E77 = wallFrame([25.79, 19.15], [10.29, -31.65], [0, 0]);
const S77 = wallFrame([-11.01, 30.25], [25.79, 19.15], [0, 0]), W77 = wallFrame([-26.31, -21.25], [-11.01, 30.25], [0, 0]);
const grid = [N77, E77, S77, W77].flatMap((F) => precastGrid(F, Math.floor(F.length / GRID), GRID, 0.6, BASE, TOP_77, Array.from({ length: ROWS + 1 }, (_, i) => BASE - 0.25 + i * ROW), 0.65, 0.32, PRECAST));
const bankBay = (F: typeof N77, s0: number, s1: number, y0: number, door = false): RoofPart[] => [
  ...(door ? [F.window((s0 + s1) / 2, 5.25, s1 - s0, 1.15, GREEN, '#3d5a52', { depth: 0.1, bar: 0.1 })] : [F.window((s0 + s1) / 2, y0, s1 - s0, 6.4 - y0, GREEN, '#3d5a52', { depth: 0.1, bar: 0.1 }), F.slab((s0 + s1) / 2 - 0.05, (s0 + s1) / 2 + 0.05, 0.05, 0.16, y0, 6.4 - y0, '#39433f')]),
  ...surround(F, s0, s1, door ? -0.3 : y0, 6.5, 0.28, 0.34, GREEN),
  ...gridWindow(F, (s0 + s1) / 2, 6.7, s1 - s0, 1.4, 2, 1, '#2d3136', PANE), ...(y0 > 0.5 && !door ? [F.slab(s0 - 0.2, s1 + 0.2, -0.03, 0.14, 0, y0, '#b3a793')] : []),
];
const BAY_PITCH = E77.length / 10;
const bloorPiers = [0.45, 6.25, 12.2, 18.1, 24.05, 30.95, 37.6];
const tower: RoofPart[] = [
  ...grid,
  N77.slab(-1.6, N77.length, -0.05, 1.6, 8.95, 0.75, FASCIA), E77.slab(0, E77.length, -0.05, 1.6, 8.95, 0.75, FASCIA),
  ...bloorPiers.map((s) => N77.slab(s - 0.45, s + 0.45, -0.05, 0.3, 0, 8.95, SLATE)),
  ...Array.from({ length: 11 }, (_, i) => Math.min(E77.length - 0.45, Math.max(0.45, i * BAY_PITCH))).map((s) => E77.slab(s - 0.45, s + 0.45, -0.05, 0.3, 0, 8.95, SLATE)),
  ...bloorPiers.slice(0, 4).flatMap((s, i) => bankBay(N77, s + 0.55, bloorPiers[i + 1]! - 0.55, 0.15, i === 1)),
  ...Array.from({ length: 10 }, (_, i) => bankBay(E77, Math.max(0.9, i * BAY_PITCH + 0.5), Math.min(E77.length - 0.9, (i + 1) * BAY_PITCH - 0.5), 1.0, i === 4)).flat(),
  N77.slab(0.2, 1.3, 0.3, 1.2, 6.9, 1.1, GREEN), E77.slab(51.8, 52.9, 0.3, 1.2, 6.9, 1.1, GREEN), N77.slab(23.6, 24.4, 0.3, 1.1, 5.6, 1.5, GREEN),
  ...surround(N77, 24.7, 30.3, 0, 7.4, 0.5, 0.9, '#c9c5bb'), ...gridWindow(N77, 27.5, 3.4, 4.6, 3.6, 4, 1, '#3a3f43', PANE), N77.slab(25.1, 29.9, 0.1, 0.5, 3.2, 0.25, '#c9c5bb'),
  ...gridWindow(N77, 34.2, 4.0, 5.6, 4.8, 4, 1, '#24272a', PANE),
  ...[31.3, 37.1].flatMap((s) => [0, 1, 2, 3].map((i) => N77.slab(s - 0.2, s + 0.2, 0.02, 0.36, 0.4 + i * 0.9, 0.45, '#eceae4'))),
  S77.window(S77.length / 2, 5.4, S77.length - 2, 3.2, '#3a3f43', PANE),
];
const floors77: FloorSpec[] = [
  { height: BASE, windows: [] },
  ...[0, 1, 2].map((): FloorSpec => ({ height: ROW, sill: 0.62, frame: '#34393e', lintel: 'none', windows: { count: 14, width: 1.75, height: 1.85, panes: [2, 1] } })),
];

const N83 = wallFrame([-1.38, -28.62], [-14.48, -24.92], [0, 0]), S83 = wallFrame([2.12, 30.58], [14.92, 26.48], [0, 0]);
const W83 = wallFrame([-6.78, 1.18], [2.12, 30.58], [4, 14]);
const CONCRETE = '#b3a999', BLACK = '#232527', DOCK = '#b8ae9e';
const wing: RoofPart[] = [
  N83.slab(0, 13.61, -0.05, 1.6, 8.95, 0.95, FASCIA),
  ...[0.2, 5.75, 10.35].flatMap((s) => [N83.slab(s - 0.22, s + 0.22, -0.05, 0.22, 0, 8.95, BLACK), ...[0, 1, 2, 3].map((i) => N83.slab(s - 0.24, s + 0.24, 0, 0.28, 0.4 + i * 0.9, 0.45, '#eceae4'))]),
  ...gridWindow(N83, 2.98, 4.0, 5.0, 4.8, 5, 1, BLACK, PANE), ...gridWindow(N83, 8.05, 4.0, 4.1, 4.8, 4, 1, BLACK, PANE),
  N83.slab(10.7, 11.75, -0.05, 1.9, 0, 10.2, CONCRETE), N83.slab(12.5, 13.6, -0.05, 1.9, 0, 10.2, CONCRETE), shade(N83, 11.75, 12.5, 0, 9.6),
  ...panel(S83, 0, S83.length, 0, 7, DOCK, [hole(1.4, 6.2, 0.9, 4.7)], 0.05), shade(S83, 1.4, 6.2, 0.9, 4.7, '#3b322f', 0.0), S83.slab(1.2, 6.4, 0, 1.0, 0, 0.9, '#8f887b'),
  ...gridWindow(S83, 9.1, 2.7, 4.6, 2.0, 10, 4, '#cfcbb8', '#a5a78e'), S83.slab(6.6, 11.6, 0, 0.08, 0.9, 1.7, '#dcdad3'), S83.slab(11.9, 12.8, 0, 0.08, 0.1, 2.2, '#2f3336'),
  S83.slab(0, S83.length, -0.05, 0.16, 6.8, 0.3, '#4a4d4f'),
  W83.slab(0.2, W83.length, -0.04, 0.05, 0, 6.8, DOCK),
];

const N85 = wallFrame([0.76, -16.31], [-9.74, -13.41], [0, 0]);
const ASHLAR = '#bab7ae', TOP_85 = 12.1;
const board = (a: [number, number], b: [number, number], colour: string): RoofPart[] => {
  const F = wallFrame(a, b, [0, 5]);
  return [F.slab(0, F.length, -0.12, 0.12, 13.6, 3.2, colour), ...[0.8, F.length - 0.8].map((s) => F.slab(s - 0.1, s + 0.1, -0.4, -0.2, 11.1, 5.4, '#3a3f45')), F.slab(0, F.length, -0.5, 0.5, 13.35, 0.1, '#3a3f45')];
};
const stone: RoofPart[] = [
  N85.slab(0, N85.length, -0.5, 0.0, 11.1, TOP_85 - 11.1, ASHLAR), N85.slab(-0.02, N85.length + 0.02, -0.55, 0.05, TOP_85, 0.08, '#8d8b85'),
  ...surround(N85, 2.3, 7.6, 4.0, 7.45, 0.12, 0.1, '#3a3d40'), N85.slab(2.42, 4.95, 0, 0.07, 4.12, 3.2, '#2b2f33'), N85.slab(4.95, 7.48, 0, 0.07, 4.12, 3.2, '#e2e3e1'),
  N85.slab(5.4, 7.0, 0.05, 0.09, 6.3, 0.12, '#55595c'), N85.slab(5.4, 6.6, 0.05, 0.09, 5.9, 0.12, '#55595c'), N85.slab(2.7, 3.9, 0.05, 0.09, 4.4, 0.25, '#e2e3e1'),
  ...[3.15, 3.65].flatMap((y) => [N85.slab(1.0, 9.9, -0.02, 0.03, y, 0.03, '#8d8b85')]),
  ...board([-3.2, -9.6], [0.2, -13.6], '#2f5c96'), ...board([-3.6, -9.6], [-8.2, -11.2], '#93503f'),
];
const pane85 = (at: number, width: number, height: number): WindowAt => ({ at, width, height, panes: [2, 1] });

const N87 = wallFrame([0.57, -16.49], [-9.43, -13.69], [0, 0]);
const CHAR = '#5d544b', CHAR_JOINT = '#453e38';
const openings87 = [hole(1.1, 3.0, 0, 2.95), hole(4.95, 7.0, 0, 3.5), hole(8.0, 10.1, 0, 2.8), hole(0.95, 3.1, 3.95, 6.75), hole(8.1, 10.15, 3.75, 6.75), hole(8.15, 10.15, 7.75, 9.95)];
const timber: RoofPart[] = [
  ...Array.from({ length: 19 }, (_, i) => 0.3 + i * 0.54).flatMap((s) => panel(N87, s - 0.035, s + 0.035, 0, 11.3, CHAR_JOINT, openings87, 0.05)),
  shade(N87, 1.1, 3.0, 0, 2.95, '#1d1f20'), N87.slab(0, N87.length, -0.3, 0.07, 11.2, 0.14, '#3d3833'),
];

const N89 = wallFrame([3.04, -14.03], [-10.16, -9.63], [0, 0]);
const BRICK = '#8a5540', SILLS = '#a3745b', BARGE = '#5b4536';
const GABLES = [4.3, 9.6];
const pair: RoofPart[] = GABLES.flatMap((s) => [
  bayColumn(N89, s, 3.5, 0.75, 4.5, 6.9, [4.85], 1.65, SILLS, '#3c4650', { sides: true, splay: 0.8 }),
  bayColumn(N89, s, 3.8, 0.9, 6.9, 7.35, [], 1, BARGE, PANE),
  { type: 'crystal', colour: BARGE, corners: [0.2, 0.5].flatMap((t) => [N89.at3(s - 2.3, t, 7.0), N89.at3(s - 2.0, t, 7.0), N89.at3(s, t, 10.75), N89.at3(s, t, 11.2)]) } as RoofPart,
  { type: 'crystal', colour: BARGE, corners: [0.2, 0.5].flatMap((t) => [N89.at3(s + 2.3, t, 7.0), N89.at3(s + 2.0, t, 7.0), N89.at3(s, t, 10.75), N89.at3(s, t, 11.2)]) } as RoofPart,
]);

const N93 = wallFrame([-1.43, -15.56], [-7.43, -13.56], [0, 0]), N95 = wallFrame([-1.12, -14.68], [-7.42, -12.98], [0, 0]);
const GOLD = '#b08d45', SCREEN = '#84693a', ROSE = '#a08272';
const gold: RoofPart[] = [
  N93.slab(0.65, 5.7, 0, 0.06, 4.05, 2.5, SCREEN),
  ...Array.from({ length: 10 }, (_, i) => N93.slab(0.65 + i * 0.5, 0.75 + i * 0.5, 0.04, 0.1, 4.05, 2.5, GOLD)), ...Array.from({ length: 5 }, (_, i) => N93.slab(0.65, 5.7, 0.04, 0.1, 4.2 + i * 0.5, 0.1, GOLD)),
  N93.slab(2.2, 4.2, 0.08, 0.16, 5.4, 0.6, '#2c2822'), N93.slab(2.9, 3.5, 0.08, 0.16, 4.5, 0.8, '#2c2822'),
  ...[2.2, 3.9].map((s) => N93.slab(s - 0.02, s + 0.02, 0.02, 0.09, 0.1, 2.8, '#6f5a50')),
];
const hoarding: RoofPart[] = [
  ...Array.from({ length: 16 }, (_, i) => N95.slab(0.2 + i * 0.4, 0.3 + i * 0.4, -0.02, 0.1, 8.7, 1.1, '#1c1e20')), N95.slab(0, N95.length, -0.05, 0.2, 8.45, 0.2, '#1c1e20'),
  ...[1.2, 3.2, 5.4].map((s) => N95.slab(s - 0.03, s + 0.03, 0.1, 0.9, 8.9, 0.06, '#2c2e30')),
  N95.slab(0, 0.35, -0.05, 0.2, 0, 8.45, '#1c1e20'), N95.slab(6.2, N95.length, -0.05, 0.2, 0, 8.45, '#1c1e20'),
  N95.slab(0.55, 1.95, 0, 0.1, 0.2, 2.9, '#2f3338'), N95.slab(3.85, 5.1, 0, 0.1, 0.2, 2.9, '#4a3b36'), N95.slab(0.8, 1.7, 0.05, 0.14, 1.9, 0.5, '#dcdcd8'), N95.slab(4.05, 4.9, 0.05, 0.14, 2.0, 0.5, '#d9622f'),
  ...[0.9, 1.7, 2.5, 3.3, 4.1].map((s, i) => N95.slab(s, s + 0.14, 0.06, 0.12, 3.9 + i * 0.1, 0.9 + i * 0.12, i % 2 ? '#d98a5c' : '#b9b2a8')),
];

const N99 = wallFrame([-1.35, -15.3], [-7.25, -13.6], [0, 0]), W99 = wallFrame([-7.25, -13.6], [1.35, 15.3], [0, 0]);
const TAUPE = '#9a9184', METAL = '#a3a5a4', CORAL = '#e2653a';
const small = (s: number, y: number, h = 1.45): RoofPart[] => gridWindow(W99, s, y, 1.4, h, 2, 1, '#7d8283', '#39424a', { depth: 0.06 });
const corner: RoofPart[] = [
  ...[0.6, 4.65, 8.65].flatMap((s0) => [
    ...gridWindow(W99, s0 + 1.55, 0.3, 3.1, 2.45, 1, 1, METAL, '#4b565b', { depth: 0.12 }), W99.slab(s0, s0 + 3.1, 0, 0.1, 2.75, 1.15, '#85827f'),
    ...gridWindow(W99, s0 + 1.55, 3.9, 3.1, 2.4, 1, 1, METAL, '#2b3138', { depth: 0.12 }), W99.slab(s0 + 0.5, s0 + 2.6, 0.1, 0.15, 4.1, 0.35, CORAL),
  ]),
  ...[1.9, 5.35, 9.3, 13.35, 17.3, 21.95, 25.95].flatMap((s) => small(s, 7.65)), ...[13.35, 17.3, 21.95, 25.95].flatMap((s) => small(s, 4.55, 1.6)),
  ...[13.3, 21.95, 25.95].flatMap((s) => small(s, 1.2, 1.65)),
  ...[15.2, 19.5].flatMap((s) => [W99.slab(s - 0.8, s + 0.8, 0, 0.14, 1.2, 1.85, '#5c5b58'), W99.slab(s - 0.65, s + 0.65, 0.1, 0.17, 1.35, 1.55, '#b9bab8')]),
  W99.slab(16.65, 18.25, 0, 0.06, 0.2, 2.75, '#33363a'), W99.slab(17.2, 18.15, 0.04, 0.1, 0.25, 2.5, '#9aa3a5'), W99.slab(22.9, 24.3, 0, 0.12, 1.25, 1.8, '#a9a8a0'),
  ...gridWindow(N99, 2.3, 4.3, 2.4, 2.1, 1, 1, METAL, '#4b565b'), ...gridWindow(N99, 2.3, 7.2, 2.4, 1.7, 1, 1, METAL, '#4b565b'), N99.slab(1.1, 3.5, 0, 0.07, 6.4, 0.8, '#bdb9b0'),
  N99.slab(-0.02, 6.16, -0.3, 0.08, 10.2, 0.25, '#6f6a61'), W99.slab(0, W99.length, -0.3, 0.08, 10.2, 0.25, '#6f6a61'),
  N99.slab(0.1, 0.25, 0.05, 1.1, 6.3, 1.1, '#33302f'), N99.slab(0.08, 0.28, 0.3, 0.85, 6.6, 0.5, CORAL),
];

const BROKER = { colour: '#2b2d30', textColour: '#f1efe9', weight: 'bold' } as const;
const SEFLORA = { text: 'SEFLORA', colour: '#17181a', textColour: '#f4f3ee', weight: 'bold' } as const;

const entries: StreetEntry[] = [
  {
    osm: 'w43805112', archetype: 'shop-row', front: [-8, -26.45], note: '77 Bloor Street West',
    wall: REVEAL, roof: '#7a5a4a', trim: PRECAST, glass: PANE, material: 'concrete',
    bands: [
      { to: BASE, material: 'concrete', colour: '#9d9588', window: 'none' },
      { to: GRID_TOP, material: 'concrete', colour: REVEAL, window: { width: 1.75, height: 1.85 }, floor: ROW, spacing: GRID, firstSill: 0.62 },
      { material: 'metal', colour: CROWN, window: 'none' },
    ],
    bays: 14,
    roofShape: { shape: 'flat' },
    floorsFrom: 0, floors: floors77,
    shop: { height: 3.4, frame: '#2d3136', riser: { height: 0.15 }, mullions: { count: 2, colour: '#2d3136' } },
    shops: [
      { from: 7.2, to: 11.3, height: 5.2, signHeight: 0.8, frame: GREEN, sign: { text: 'TEDDY BANK', colour: '#2f8f2b', textColour: '#f5f7f2', weight: 'bold' }, door: { at: 1.0, width: 1.2, height: 2.4 } },
      { from: 25.3, to: 29.7, height: 3.2, signHeight: 0.6, sign: { text: '77 BLOOR', colour: '#4a4d4f', textColour: '#e8e6df' }, frame: '#c9c5bb', door: { at: 2.2, width: 2.0, height: 2.4 } },
      { from: 31.6, to: 36.8, height: 4.0, signHeight: 0.6, sign: SEFLORA, mullions: { count: 3, colour: '#24272a' } },
      { wall: [18, -6], from: 26.05, to: 29.65, height: 5.2, signHeight: 0.8, frame: GREEN, sign: { text: 'TEDDY BANK', colour: '#2f8f2b', textColour: '#f5f7f2', weight: 'bold' }, door: { at: 1.8, width: 1.4, height: 2.4 } },
    ],
    parts: fineNear(tower),
  },
  {
    osm: 'w106470225', archetype: 'shop-row', front: [-8, -26.8], note: '83 Bloor Street West',
    wall: '#55585b', roof: '#7a5a4a', trim: FASCIA, glass: PANE, material: 'concrete',
    bands: [{ material: 'concrete', window: 'none' }],
    roofShape: { shape: 'flat' },
    floors: [{ height: 5.9, windows: [] }],
    shop: { height: 4.0, frame: BLACK, riser: { height: 0.3 }, mullions: { count: 3, colour: BLACK } },
    shops: [
      { from: 0.45, to: 5.5, signHeight: 0.7, sign: SEFLORA, door: { at: 3.4, width: 1.6, height: 2.6 } },
      { from: 6.0, to: 10.1, signHeight: 0.7, fascia: '#17181a' },
    ],
    parts: fineNear(wing),
  },
  {
    osm: 'w106470227', archetype: 'shop-row', front: [-4.5, -14.86], note: '85 Bloor Street West',
    wall: ASHLAR, roof: '#6b6660', trim: '#8d8b85', glass: '#34404c', material: 'stone',
    bands: [{ material: 'stone', mortar: '#9a978f', window: 'none' }],
    roofShape: { shape: 'flat' },
    floors: [{ height: 4.2, windows: [] }, { height: 3.0, sill: 0.3, frame: '#33363a', lintel: 'none', windows: [pane85(4.95, 4.8, 2.4)] }],
    shop: { height: 3.6, frame: '#1f2123', riser: { height: 0.08 }, mullions: { count: 3, colour: '#1f2123' } },
    shops: [{ from: 1.2, to: 9.75, signHeight: 0.55, sign: { text: 'FOR LEASE', colour: '#1f2123', textColour: '#d9d9d4' }, door: { at: 5.2, width: 1.8, height: 2.6 } }],
    parts: fineNear(stone),
  },
  {
    osm: 'w106470224', archetype: 'shop-row', front: [-4.5, -15.1], note: '87 Bloor Street West',
    wall: CHAR, roof: '#8f8f8c', trim: '#2c2a27', glass: '#47535b', material: 'plain',
    bands: [{ material: 'plain', colour: CHAR, window: 'none' }],
    roofShape: { shape: 'flat' },
    floorsFrom: 0,
    floors: [
      { height: 3.6, windows: [] },
      { height: 3.9, frame: '#2c2a27', lintel: 'none', windows: [{ at: 2.0, width: 1.95, height: 2.45, sill: 0.5 }, { at: 9.1, width: 1.85, height: 2.8, sill: 0.25 }] },
      { height: 3.5, frame: '#2c2a27', lintel: 'none', windows: [{ at: 9.15, width: 1.8, height: 2.0, sill: 0.35 }] },
    ],
    shop: { height: 3.5, frame: '#2c2a27', riser: { height: 0.1 } },
    shops: [
      { from: 5.0, to: 6.95, height: 3.5, signHeight: 0.7, sign: { text: 'COZ', colour: '#544b43', textColour: '#1f1d1b', weight: 'bold' }, door: { at: 1.0, width: 1.5, height: 2.5 } },
      { from: 8.05, to: 10.05, height: 2.75 },
    ],
    parts: fineNear(timber),
  },
  {
    osm: 'w106470226', archetype: 'shop-row', front: [-3.5, -11.85], note: '89-91 Bloor Street West',
    wall: BRICK, roof: '#4b4e54', trim: '#b08a6f', glass: '#3c4650', material: 'brick',
    bands: [{ material: 'brick', mortar: '#a08674', window: 'none' }],
    roofShape: { shape: 'side-gable', eave: 7.2, pitch: 42, gables: GABLES.map((at) => ({ at, width: 4.1, pitch: 60, fill: 'brick' as const, colour: BRICK })) },
    floors: [
      { height: 2.9, sill: 0.25, windows: [{ at: 1.5, width: 0.85, height: 1.75, panes: [1, 2] }, { at: 12.4, width: 0.85, height: 1.75, panes: [1, 2] }] },
      { height: 3.0, sill: 0.75, windows: GABLES.map((at): WindowAt => ({ at, width: 0.85, height: 1.15 })) },
    ],
    mouldings: { cornice: { colour: BARGE, height: 0.3, out: 0.3 } },
    shop: { height: 4.35, frame: '#1f2124', riser: { height: 0.1 }, mullions: { count: 1 } },
    shops: [
      { from: 0.9, to: 1.95, height: 4.35, fill: '#23262b', frame: '#23262b', fascia: '#23262b' },
      { from: 2.05, to: 6.5, signHeight: 1.35, frame: '#1f2b4a', sign: { text: 'RPM CARLO', colour: '#1f2b4a', textColour: '#e9ebee' }, door: { at: 2.2, width: 1.7, height: 2.5 } },
      { from: 6.65, to: 11.6, signHeight: 1.2, sign: { text: 'PETAL THEORY', colour: '#1c1e21', textColour: '#f2f2ef', weight: 'bold' }, mullions: { count: 2 }, door: { at: 3.6, width: 1.5, height: 2.5 } },
      { from: 11.65, to: 13.2, fill: '#1c1e21', fascia: '#1c1e21' },
    ],
    parts: fineNear(pair),
  },
  {
    osm: 'w43809901', archetype: 'shop-row', front: [-4.43, -14.56], note: '93 Bloor Street West',
    wall: '#cbc7be', roof: '#5f5b55', trim: '#b5b0a6', glass: '#3c4248', material: 'stone',
    bands: [{ material: 'stone', mortar: '#aeaaa1', window: 'none' }],
    roofShape: { shape: 'flat' },
    floors: [{ height: 3.5, windows: [] }],
    mouldings: { cornice: { colour: '#d5d1c8', height: 0.3, out: 0.12 } },
    shop: { height: 4.0, frame: GOLD, riser: { height: 0.06 } },
    shops: [{ from: 0.65, to: 5.7, signHeight: 1.0, fill: ROSE, sign: { text: 'M.C. SQUARED', colour: GOLD, textColour: '#5c4520', font: 'serif', weight: 'bold' } }],
    parts: fineNear(gold),
  },
  {
    osm: 'w106470222', archetype: 'shop-row', front: [-4.27, -13.83], note: '95 Bloor Street West',
    wall: '#34373a', roof: '#5f5b55', trim: '#1c1e20', glass: '#3a4047', material: 'plain',
    bands: [{ material: 'plain', colour: '#34373a', window: 'none' }],
    roofShape: { shape: 'flat' },
    floors: [{ height: 1.5, windows: [] }],
    shop: { height: 8.2, frame: '#1c1e20', riser: { height: 0.05 } },
    shops: [
      { from: 0.4, to: 6.15, height: 7.8, signHeight: 1.7, fill: '#3b3f44', sign: { text: 'BAABAA TRADE', ...BROKER }, door: { at: 2.45, width: 1.5, height: 2.7 } },
    ],
    parts: fineNear(hoarding),
  },
  {
    osm: 'w106470223', archetype: 'shop-row', front: [-4.3, -14.45], note: '99 Bloor Street West',
    wall: TAUPE, roof: '#5f5b55', trim: '#7d766b', glass: '#39424a', material: 'stone',
    bands: [{ material: 'stone', mortar: '#8b8276', window: 'none' }],
    roofShape: { shape: 'flat' },
    floors: [{ height: 3.5, windows: [] }],
    shop: { height: 4.0, frame: METAL, riser: { height: 0.25 }, mullions: { count: 1, colour: METAL } },
    shops: [{ from: 0.85, to: 5.4, signHeight: 1.2, sign: { text: 'BAABAA TRADE', ...BROKER }, door: { at: 3.5, width: 1.5, height: 2.5 } }],
    parts: fineNear(corner),
  },
];

export default entries;
