import type { RoofPart } from '../appearance/profile.ts';
import type { StreetEntry } from '../appearance/street-profile.ts';
import { barrelCanopy, bayColumn, fineNear, gridWindow, shade, surround } from '../profiles/kit/facade-pieces.ts';
import { wallFrame, type WallFrame } from '../profiles/kit/wall-frame.ts';
import { arch } from '../profiles/kit/wall-panel.ts';

const sills = (first: number, floor: number, n: number) => Array.from({ length: n }, (_, i) => +(first + i * floor).toFixed(2));

const E72 = wallFrame([13.1, -1.99], [11.1, -9.69], [0, 0]);
const RED = '#b3262b';
const shop72: RoofPart[] = [
  E72.slab(-0.02, E72.length + 0.02, -0.3, 0.08, 5.15, 0.27, '#4a4542'),
  E72.slab(6.95, 7.1, 0.02, 1.1, 2.9, 1.9, RED), E72.slab(6.9, 7.15, 0.35, 0.8, 3.1, 1.5, '#f1ece4'),
  ...[[1.5, -6], [4.5, -9]].map(([s, t]) => E72.slab(s!, s! + 1.9, t!, t! + 1.6, 5.4, 1.2, '#8b8f90')),
];

const BRICK_66 = '#a5694c', BAYS_66 = '#8c5d47', BRONZE = '#3a3835', PANE = '#4a5862';
const FLOOR_66 = 2.8, TOP_66 = 60.7;
const S66 = wallFrame([14.74, 16.96], [3.14, -23.54], [0, 0]);
const E66 = wallFrame([17.64, 16.16], [6.04, -24.34], [0, 0]);
const W66 = wallFrame([-16.16, -5.24], [-7.96, 23.46], [0, 0]), NW66 = wallFrame([-13.96, -18.54], [-10.56, -6.84], [0, -10]);
const N66 = wallFrame([6.04, -24.34], [-13.96, -18.54], [0, 0]), SO66 = wallFrame([-7.96, 23.46], [17.64, 16.16], [0, 0]);
const column66 = (F: WallFrame, s: number, width = 4.0): RoofPart[] => [
  bayColumn(F, s, width, 0.75, 6.2, 59.5, sills(6.85, FLOOR_66, 19), 1.8, BAYS_66, PANE, { sides: true }),
  ...sills(6.85, FLOOR_66, 4).flatMap((y) => [F.slab(s - width / 2 + 0.6, s + width / 2 - 0.6, 0.7, 0.82, y + 1.75, 0.1, BRONZE), F.slab(s - width / 2 + 0.6, s + width / 2 - 0.6, 0.7, 0.82, y - 0.06, 0.1, BRONZE), F.slab(s - 0.04, s + 0.04, 0.72, 0.81, y, 1.8, BRONZE)]),
];
const CANOPY = '#4d6a5d', RIB = '#6d7360';
const tower66: RoofPart[] = [
  ...[3.5, 9.5, 15.3, 21.3, 27.3, 33.2, 39.1].flatMap((s) => column66(E66, s)), ...[3.1, 9, 14.7, 20.8, 26.7].flatMap((s) => column66(W66, s)),
  ...[3.2, 9.1].flatMap((s) => column66(NW66, s)), ...[N66, SO66].flatMap((F) => [F.length / 2 - 3.4, F.length / 2 + 3.4].flatMap((s) => column66(F, s, 2.4))),
  ...[E66, W66, NW66, N66, SO66].map((F) => F.slab(0, F.length, -0.4, 0.08, TOP_66 - 0.25, 0.45, '#8a5840')),
  ...[0.7, 20.1, 30.1, 41.4].map((s) => S66.slab(s - 0.6, s + 0.6, 2.1, 3.0, 0, 5.4, BRICK_66)),
  ...[8.3, 14.1].flatMap((s) => [S66.slab(s - 0.75, s + 0.75, 1.6, 3.0, 0, 5.4, BRICK_66), S66.slab(s - 0.85, s + 0.85, 1.5, 3.0, 0, 0.5, '#b7aa98'), S66.slab(s - 0.13, s + 0.13, 3.0, 3.2, 2.7, 0.6, '#2a2826'), ...[-0.45, 0.45].flatMap((d) => [1.4, 2.2].map((y) => S66.slab(s + d - 0.1, s + d + 0.1, 2.9, 3.05, y, 0.2, '#4a342a')))]),
  ...[[5.3, 5.4, 2.3], [11.2, 6.2, 2.9], [17.1, 5.4, 2.3]].flatMap(([s, w, out]) => [
    barrelCanopy(E66, s!, w!, out!, 5.15, 0.95, CANOPY),
    ...[-0.42, -0.2, 0, 0.2, 0.42].map((k) => E66.slab(s! + k * w! - 0.05, s! + k * w! + 0.05, 0.05, out! + 0.06, 4.74, 0.1, RIB)),
    E66.slab(s! - w! / 2, s! + w! / 2, out! - 0.08, out! + 0.08, 4.72, 0.14, RIB),
  ]),
  ...gridWindow(S66, 4.2, 0.9, 4.6, 2.6, 4, 1, '#2d2b29', PANE), ...gridWindow(S66, 17.1, 0.9, 3.6, 2.6, 3, 1, '#2d2b29', PANE),
  S66.slab(20.8, 29.2, 2.1, 2.7, 0, 0.65, '#77736c'), S66.slab(20.95, 29.05, 2.2, 2.6, 0.65, 0.35, '#4d6538'),
];

const BRICK_32 = '#9c6f58', CORBEL = '#80594a', STONE_32 = '#b4b0a6', BEIGE = '#a39a88', IRON = '#34312e';
const E32 = wallFrame([13.55, 5.08], [6.85, -17.82], [0, 0]), C32 = wallFrame([-5.35, 18.88], [10.45, 14.28], [0, 0]);
const NE32 = wallFrame([10.45, 14.28], [8.25, 6.68], [0, 0]), NS32 = wallFrame([8.25, 6.68], [13.55, 5.08], [0, 0]);
const TE32 = wallFrame([12.35, 4.58], [6.15, -16.82], [0, 0]), TC32 = wallFrame([-5.55, 18.08], [9.55, 13.68], [0, 0]);
const TN32 = wallFrame([9.55, 13.68], [7.35, 5.98], [0, 0]), TS32 = wallFrame([7.35, 5.98], [12.35, 4.58], [0, 0]);
const ROWS_32 = [6.05, 9.65, 13.5];
const wide32 = (F: WallFrame, s: number, w = 4.6): RoofPart[] => ROWS_32.flatMap((y) => [
  ...gridWindow(F, s, y, w, 2.05, 3, 1, '#b9ad97', PANE, { depth: 0.05 }), ...surround(F, s - w / 2 - 0.25, s + w / 2 + 0.25, y - 0.12, y + 2.3, 0.2, 0.2, BRICK_32),
  F.slab(s - w / 2, s - 0.25, -0.02, 0.1, y - 0.75, 0.4, CORBEL), F.slab(s + 0.25, s + w / 2, -0.02, 0.1, y - 0.75, 0.4, CORBEL),
]);
const FLOOR_32 = 2.75, TOWER_SILLS = sills(20.1, FLOOR_32, 13);
const narrow32 = (F: WallFrame, s: number): RoofPart => bayColumn(F, s, 2.1, 0.45, 19, 55.4, TOWER_SILLS, 1.75, '#57493f', PANE);
const strip32 = (F: WallFrame, s: number, w: number): RoofPart[] => [
  bayColumn(F, s, w, 0.2, 19, 55.8, TOWER_SILLS, 1.75, BEIGE, PANE, { splay: 0.06 }), ...(w > 3 ? [F.slab(s - 0.06, s + 0.06, 0.1, 0.3, 19, 36.8, BEIGE)] : []),
];
const tower32: RoofPart[] = [
  ...[2.6, 8.9, 15, 21.2].flatMap((s) => wide32(E32, s)), ...[2.9, 8.2, 13.5].flatMap((s) => wide32(C32, s, 4.0)),
  ...[E32, C32, NE32, NS32].flatMap((F) => [F.slab(0, F.length, -0.04, 0.1, 5.15, 0.22, CORBEL), F.slab(0, F.length, -0.25, 0.1, 16.75, 0.3, CORBEL)]),
  ...[TE32, TC32].map((F) => shade(F, 0.8, F.length - 0.8, 17, 18.9, '#3d302a', 0.05)),
  ...surround(E32, 5.0, 12.1, -0.6, 5.3, 1.0, 0.35, STONE_32), E32.slab(4.8, 12.3, -0.02, 0.55, 5.2, 0.35, '#8e8b84'),
  ...gridWindow(E32, 7.0, 0.1, 1.9, 4.0, 2, 2, '#8e8a80', '#54616a'), E32.slab(8.0, 8.5, 0, 0.3, 0, 4.2, STONE_32), ...gridWindow(E32, 9.8, 0.9, 2.5, 3.2, 2, 1, '#3c3c3b', PANE), E32.slab(8.5, 11.1, 0.05, 0.3, 0, 0.85, '#4d5a44'),
  shade(C32, 1.2, 7, 0, 4.6, '#26221f'), shade(C32, 8.4, 15.2, 0, 4.2, '#2c2623'), C32.slab(11.4, 12.2, 0, 0.3, 0, 4.6, BRICK_32), C32.slab(8.6, 11.2, 0.05, 0.35, 0, 0.9, '#a39a8c'), C32.slab(12.4, 15, 0.05, 0.35, 0, 0.9, '#a39a8c'),
  shade(NE32, 2.0, 6.0, 0.1, 3.0, '#2a2c2d'), ...[3.0, 5.0].map((s) => NE32.window(s, 0.15, 1.5, 2.5, IRON, '#54616a')), barrelCanopy(NE32, 4, 4.4, 1.9, 3.3, 1.2, '#1f1f21'),
  bayColumn(NE32, 4, 4.0, 0.5, 5.5, 15.3, [6.0, 9.6, 13.3], 1.9, BEIGE, PANE, { splay: 0.35 }), ...[3.1, 4.9].map((s) => NE32.slab(s - 0.04, s + 0.04, 0.45, 0.56, 5.6, 9.6, BEIGE)),
  ...arch(NE32, 4, 4.2, 15.0, 1.4, '#85604d', '#3b2f29', { deep: 0.35, out: 0.12 }),
  ...strip32(TE32, 2.3, 4.2), ...[6.6, 10.8, 15.0, 19.2].map((s) => narrow32(TE32, s)), ...strip32(TC32, 13.4, 4.2), ...[2.0, 5.6, 9.2].map((s) => narrow32(TC32, s)),
  ...strip32(TN32, 1.5, 2.6), narrow32(TN32, 5.4), ...strip32(TS32, 3.6, 2.5),
  ...[TE32, TC32, TN32, TS32].map((F) => F.slab(0, F.length, -0.3, 0.12, 56.0, 0.75, BEIGE)),
];

const entries: StreetEntry[] = [
  {
    osm: 'w139497401', archetype: 'shop-row', front: [12.1, -5.84], note: '1172 Bay Street',
    wall: '#86553f', roof: '#6b6763', trim: '#4a4542', glass: PANE, material: 'brick',
    bands: [{ material: 'brick', mortar: '#9d8573', window: 'none' }], roofShape: { shape: 'flat' },
    shop: { height: 3.9, frame: '#2d2b2a', riser: { height: 0.4 }, mullions: { count: 2 } },
    shops: [{ from: 0.5, to: 6.6, signHeight: 0.8, sign: { text: 'TIM HORIZONS', colour: RED, textColour: '#f6f1ea', weight: 'bold' }, door: { at: 4.9, width: 1.1, height: 2.4 } }],
    parts: fineNear(shop72),
  },
  {
    osm: 'w43811574', archetype: 'shop-row', front: [8.94, -3.29], note: '1166 Bay Street',
    wall: BRICK_66, roof: '#8a837b', trim: '#8a5840', glass: PANE, material: 'brick',
    bands: [{ material: 'brick', mortar: '#b08a74', window: 'none' }], roofShape: { shape: 'flat' },
    shop: { height: 3.8, frame: '#2d2b29', riser: { height: 0.4 }, mullions: { count: 2 } },
    shops: [
      { from: 9.0, to: 13.4, height: 4.4, signHeight: 0.7, sign: { text: '1166 BAY', colour: '#4c5a4c', textColour: '#d8d2b8', font: 'serif' }, door: { at: 2.2, width: 2.2, height: 2.6 } },
      { from: 20.5, to: 29.6, signHeight: 0.6, sign: { text: 'FOR LEASE', colour: '#3c3b39', textColour: '#dcd9d0' }, mullions: { count: 4 }, door: { at: 7.6, width: 1.2, height: 2.4 } },
      { from: 30.8, to: 36.0, signHeight: 0.6, sign: { text: 'CLEAR VIEW OPTICAL', colour: '#1f2022', textColour: '#f1f0ea', weight: 'bold' }, door: { at: 3.9, width: 1.1, height: 2.4 } },
      { from: 36.4, to: 41.8, signHeight: 0.6, sign: { text: 'PREMAX REALTY', colour: '#f0eeea', textColour: '#b3262b', weight: 'bold' }, door: { at: 4.2, width: 1.1, height: 2.4 } },
    ],
    parts: fineNear(tower66),
  },
  {
    osm: 'w90305160', archetype: 'shop-row', front: [10.2, -6.37], note: '1132 Bay Street',
    wall: BRICK_32, roof: '#77706a', trim: CORBEL, glass: PANE, material: 'brick',
    bands: [{ material: 'brick', mortar: '#ad8d7b', window: 'none' }], roofShape: { shape: 'flat' },
    shop: { height: 4.1, frame: '#4a443d', riser: { height: 0.45 }, mullions: { count: 2 } },
    shops: [
      { from: 0.3, to: 4.7, signHeight: 1.1, sign: { text: 'SNACK STOP', colour: '#c9302c', textColour: '#f7f2ec', weight: 'bold' }, door: { at: 3.5, width: 1.1, height: 2.4 } },
      { from: 13.0, to: 18.3, signHeight: 1.1, sign: { text: 'SPOTLESS CLEANERS', colour: '#232425', textColour: '#f2f2ee', weight: 'bold' }, riser: { height: 0.8, colour: '#2f7d5c' }, door: { at: 4.6, width: 1.0, height: 2.3 } },
      { from: 18.9, to: 23.5, signHeight: 1.1, sign: { text: 'PICKLE & RYE DELI', colour: '#e3c368', textColour: '#2c2620', font: 'serif', weight: 'bold' }, door: { at: 3.8, width: 1.0, height: 2.3 } },
    ],
    parts: fineNear(tower32),
  },
];

export default entries;
