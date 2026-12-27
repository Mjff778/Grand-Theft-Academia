import type { RoofPart } from '../appearance/profile.ts';
import type { FloorSpec, StreetEntry, WindowAt } from '../appearance/street-profile.ts';
import { wallFrame, type WallFrame } from '../profiles/kit/wall-frame.ts';

interface Hole { at: number; width: number; y0: number; y1: number }
const holes = (ats: number[], width: number, height: number, sill: number): Hole[] =>
  ats.map((at) => ({ at, width: width + 0.16, y0: sill - 0.08, y1: sill + height + 0.08 }));
function panel(F: WallFrame, from: number, to: number, y0: number, y1: number, colour: string, open: Hole[] = []): RoofPart[] {
  const cuts = [...new Set([y0, y1, ...open.flatMap((h) => [h.y0, h.y1])])].filter((y) => y >= y0 && y <= y1).sort((m, n) => m - n);
  const pieces: RoofPart[] = [];
  for (let k = 0; k + 1 < cuts.length; k++) {
    const v0 = cuts[k]!, v1 = cuts[k + 1]!;
    const inBand = open.filter((h) => h.y0 < v1 - 1e-6 && h.y1 > v0 + 1e-6).sort((m, n) => m.at - n.at);
    let u = from;
    for (const h of inBand) {
      if (h.at - h.width / 2 > u) pieces.push(F.slab(u, h.at - h.width / 2, -0.04, 0.025, v0, v1 - v0, colour));
      u = Math.max(u, h.at + h.width / 2);
    }
    if (to > u) pieces.push(F.slab(u, to, -0.04, 0.025, v0, v1 - v0, colour));
  }
  return pieces;
}
const row = (ats: number[], width: number, height: number, head: WindowAt['head'] = undefined, extra: Partial<WindowAt> = {}): WindowAt[] =>
  ats.map((at) => ({ at, width, height, ...(head ? { head } : {}), ...extra }));
const balconette = (F: WallFrame, at: number, width: number, y: number): RoofPart[] => [
  F.slab(at - width / 2, at + width / 2, 0.02, 0.16, y + 0.62, 0.04, '#1c1c1c'),
  F.slab(at - width / 2, at + width / 2, 0.02, 0.16, y + 0.05, 0.04, '#1c1c1c'),
  ...[-1, 1].map((k) => F.slab(at + k * (width / 2 - 0.02) - 0.02, at + k * (width / 2 - 0.02) + 0.02, 0.02, 0.16, y, 0.66, '#1c1c1c')),
];

const GLASS = '#2a3034';
const DARK = '#1e1e1e';
const WHITE = '#e8e4da';
const CREAM = '#d6cbb0';
const STRIP = '#ecebe6';

const Y1 = wallFrame([17.64, 10.25], [9.04, -18.35], [0, 0]);
const I1 = wallFrame([-12.3, 19.2], [17.6, 10.2], [0, 0]);
const TAUPE = '#a49a88';
const SHINGLE = '#47474b';
const SHOP1 = 3.6;
const EAVE1 = 6.6;
const W_TAUPE = [1.9, 4.2, 6.5, 8.8, 11.1, 13.4, 15.7, 18.0];
const W_RED = [20.6, 22.4, 24.3, 26.1];
const W_NARROW = [27.8, 29.2];
const I_SECOND = [2.0, 6.7, 11.3, 15.9];
const I_THIRD = [4.4, 8.3, 12.1, 15.6];
const I_CORNER = [20.9, 24.8, 28.8];

const parts372: RoofPart[] = [
  ...panel(Y1, 19.6, 27.0, SHOP1, 6.5, '#8e4a34', holes(W_RED, 0.9, 1.5, 4.2)),
  ...panel(Y1, 27.0, 29.87, SHOP1, 6.5, '#874632', holes(W_NARROW, 0.85, 1.5, 4.2)),
  Y1.slab(0, 19.6, -0.02, 0.06, SHOP1 - 0.05, 0.3, '#d8d2c6'),
  ...W_TAUPE.flatMap((s) => balconette(Y1, s, 1.15, 4.15)),
  { type: 'gableRoof', outline: [[14.74, 0.65], [17.64, 10.25], [4.98, 14.05], [2.09, 4.42]], height: 5.3, ridge: 'short', overhang: 0.3, y: EAVE1, colour: SHINGLE },
  { type: 'mansard', outline: Y1.rect(10.0, 19.6, -8.0, 0), height: 2.4, inset: 0.9, y: EAVE1, colour: SHINGLE },
  { type: 'mansard', outline: Y1.rect(19.6, 29.87, -8.0, 0), height: 2.1, inset: 0.9, y: 6.5, colour: '#4a403c' },
  { type: 'dormers', at: [3.05, 7.65, 12.25, 16.85].map((s) => Y1.at(s, 0)), width: 1.4, body: 0.9, gable: 0.8, depth: 2.4, colour: '#5a5a5e', window: { width: 0.75, height: 0.9, glass: GLASS } },
  { type: 'dormers', at: [21.5, 25.2].map((s) => Y1.at(s, 0)), width: 1.3, body: 0.8, gable: 0.7, depth: 2.2, colour: '#4e3e36', window: { width: 0.7, height: 0.8, glass: GLASS } },
  { type: 'dormers', at: [Y1.at(28.5, 0)], width: 1.2, body: 0.8, gable: 0.7, depth: 2.2, colour: '#5c5048', window: { width: 0.6, height: 0.8, glass: GLASS } },
  ...I_CORNER.map((s) => I1.window(s, 4.3, 0.95, 1.5, WHITE, GLASS)),
  I1.window(24.8, 8.2, 0.8, 1.0, WHITE, GLASS),
  ...panel(I1, 0.2, 17.9, 0, 3.3, '#ebe8e1', holes([3.9], 1.4, 1.5, 0.9)),
  I1.window(3.9, 0.9, 1.4, 1.5, '#2a2a2a', GLASS),
  ...I_SECOND.map((s) => I1.window(s, 3.9, 1.15, 2.0, WHITE, GLASS)),
  ...I_SECOND.flatMap((s) => balconette(I1, s, 1.4, 3.9)),
  ...I_THIRD.map((s) => I1.window(s, 6.9, 1.15, 1.6, WHITE, GLASS)),
  ...I_THIRD.flatMap((s) => balconette(I1, s, 1.6, 6.75)),
  I1.slab(0, 17.95, -0.02, 0.06, 6.45, 0.18, '#cbc3b4'),
  I1.slab(0.4, 1.8, 0, 0.9, 2.5, 0.5, DARK),
  I1.slab(16.6, 17.8, 0, 0.9, 2.5, 0.5, DARK),
  ...panel(I1, 18.1, 25.0, 0.7, 3.3, '#c3362c'),
  ...panel(I1, 18.1, 25.0, 0, 0.7, '#1a1a1a'),
];

const Y2 = wallFrame([10.42, -0.07], [8.72, -5.77], [0, 0]);
const Y3 = wallFrame([15.52, -1.73], [13.82, -6.83], [0, -3]);

const ROW_SHOP = 4.9;
const ROW_EAVE = 9.1;
const ROW_BRICK = '#7c4434';
const CORNICE = '#7e7866';
const MANSARD = '#5c4a44';
const rowFloor = (ats: number[], sill: number, height: number): FloorSpec => ({
  height: ROW_EAVE - ROW_SHOP, sill, frame: WHITE, lintel: CREAM,
  windows: row(ats, 0.85, height, undefined, { panes: [1, 2] }),
});
const rowRoof = (F: WallFrame, len: number, d: number[], eave: number, roof: string, dormer: string): RoofPart[] => [
  { type: 'mansard', outline: F.rect(0, len, -8.0, 0), height: 11.6 - eave, inset: 1.0, y: eave, colour: roof },
  { type: 'dormers', at: d.map((s) => F.at(s, 0)), width: 2.1, body: 1.5, gable: 0.9, depth: 2.6, colour: dormer, window: { width: 1.4, height: 1.2, glass: GLASS } },
];
const Y4 = wallFrame([9.98, 1.88], [7.38, -6.82], [0, 0]);
const Y5 = wallFrame([9.51, 2.05], [7.01, -6.95], [0, 0]);
const Y6 = wallFrame([9.9, 2.36], [7.1, -6.94], [0, 0]);
const Y7 = wallFrame([16.14, 0.23], [13.04, -9.37], [0, 0]);
const Y8 = wallFrame([16.15, -0.23], [13.55, -8.73], [0, 0]);

const Y9 = wallFrame([16.1, 7.15], [8.6, -17.75], [0, 0]);
const W_WHITE = [5.43, 6.99, 8.57, 10.25, 11.83, 13.38];
const W_GRILL = [16.4, 17.7, 19.0];
const W_TAX = [21.7, 23.0, 24.3];
const RED_SLAT = '#c9443a';

const parts373: RoofPart[] = [
  ...panel(Y9, 0, 4.17, 2.9, 6.2, '#f0efeb', holes([2.2], 2.95, 1.5, 3.3)),
  Y9.window(2.2, 3.3, 3.1, 1.5, '#d8d8d4', GLASS),
  Y9.slab(4.17, 14.83, -0.02, 0.2, 7.05, 0.4, '#f4f2ee'),
  { type: 'mansard', outline: Y9.rect(4.17, 14.83, -8.0, 0), height: 2.3, inset: 0.9, y: 7.45, colour: '#4a4c50' },
  { type: 'dormers', at: [6.1, 9.75, 12.65].map((s) => Y9.at(s, 0)), width: 1.6, body: 0.9, gable: 0.6, depth: 2.4, colour: '#4e5054', window: { width: 1.0, height: 0.8, glass: GLASS } },
  ...panel(Y9, 14.83, 20.5, 4.9, 9.0, '#8a2a24', holes(W_GRILL, 0.9, 1.6, 5.6)),
  ...Array.from({ length: 14 }, (_, k) => Y9.slab(14.9, 20.45, 0.15, 0.27, 5.0 + k * 0.3, 0.14, RED_SLAT)),
  Y9.slab(14.9, 15.05, 0.0, 0.3, 4.9, 4.2, '#2a2a2a'),
  Y9.slab(20.3, 20.45, 0.0, 0.3, 4.9, 4.2, '#2a2a2a'),
  ...panel(Y9, 20.5, 26.0, 4.65, 8.4, '#9a4a3a', holes(W_TAX, 0.85, 1.8, 4.85)),
  Y9.slab(20.5, 26.0, -0.02, 0.12, 7.4, 0.35, '#a85a46'),
  Y9.slab(20.5, 26.0, -0.02, 0.08, 7.85, 0.55, '#9a4a3a'),
  Y9.slab(21.9, 24.6, -0.02, 0.08, 8.4, 0.5, '#9a4a3a'),
  Y9.slab(22.75, 23.75, -0.02, 0.08, 8.9, 0.35, '#9a4a3a'),
  Y9.slab(20.5, 26.0, -0.02, 0.15, 8.35, 0.08, '#b06a54'),
];

const Y10 = wallFrame([17.7, 4.7], [13.3, -11.6], [0, 0]);
const BUFF = '#b6a27a';
const RIBBON: FloorSpec = {
  height: 3.25, sill: 0.8, frame: '#cfcfc8', lintel: 'none',
  windows: Array.from({ length: 11 }, (_, i): WindowAt => ({ at: 0.75 + i * 1.53, width: 1.45, height: 1.6, panes: [2, 2] })),
};

const entries: StreetEntry[] = [
  {
    osm: 'w103954372', archetype: 'shop-row', front: [16.15, 5.4], note: '642-660 Yonge Street, 1 Irwin Avenue',
    wall: TAUPE, roof: SHINGLE, trim: WHITE, glass: GLASS, material: 'stucco',
    bands: [{ material: 'stucco', window: 'none' }],
    floors: [
      {
        height: EAVE1 - SHOP1, sill: 0.6, frame: WHITE,
        windows: [
          ...row(W_TAUPE, 0.95, 1.6, 'round', { panes: [2, 3], lintel: 'none' }),
          ...row(W_RED, 0.9, 1.5, 'segment', { panes: [1, 2], frame: '#2a2a2a', lintel: '#8a3e2a' }),
          ...row(W_NARROW, 0.85, 1.5, 'segment', { panes: [1, 2], lintel: CREAM }),
        ],
      },
    ],
    shop: { height: SHOP1, frame: DARK, mullions: { count: 1, colour: DARK }, riser: { height: 0.45 } },
    shops: [
      { from: 0.15, to: 6.2, sign: { text: 'SAFFRON KEBAB', colour: '#c3362c', textColour: '#ffffff', font: 'serif', weight: 'bold' }, riser: { height: 0.5, colour: '#1a1a1a' }, door: { at: 5.2, width: 1.0 } },
      { from: 6.3, to: 9.95, sign: { text: 'COCOA TEA BAR', colour: '#e98b3a', textColour: '#ffffff', weight: 'bold' }, frame: '#2a2a2a', door: { at: 2.9, width: 0.95 } },
      { from: 10.5, to: 14.0, fascia: '#2c2420', frame: '#3a2e26', fill: '#3a302a', door: { at: 1.8, width: 1.0 } },
      { from: 14.1, to: 18.45, sign: { text: 'M CAKE STUDIO', colour: '#f2efe8', textColour: '#1a1a1a', font: 'serif', weight: 'bold' }, frame: '#e2ddd2', riser: { height: 0.4, colour: '#d8d2c4' }, door: { at: 1.0, width: 0.95 } },
      { from: 18.8, to: 22.4, sign: { text: 'VAPOUR CO', colour: '#1a1a1a', textColour: '#e0473a', font: 'serif', weight: 'bold' }, door: { at: 2.2, width: 0.9 } },
      { from: 22.4, to: 24.4, sign: { text: 'ROUND TEA', colour: '#1a1a1a', textColour: '#ffffff', weight: 'bold' }, door: { at: 1.0, width: 0.9 } },
      { from: 24.4, to: 26.9, sign: { text: 'GELATO PIPPA', colour: '#efeae0', textColour: '#2a2a2a', font: 'serif' }, frame: '#e8e4dc', door: { at: 0.6, width: 0.9 } },
      { from: 27.1, to: 29.8, sign: { text: 'PEPPER & PEARL', colour: '#f4f2f8', textColour: '#4a3a7a', weight: 'bold' }, frame: '#e8e4ec', riser: { height: 0.4, colour: '#e8c8d8' }, door: { at: 2.1, width: 0.9 } },
      { wall: [2.7, 14.7], from: 25.1, to: 31.0, height: 3.3, sign: { text: 'SAFFRON KEBAB', colour: '#c3362c', textColour: '#ffffff', font: 'serif', weight: 'bold' }, riser: { height: 0.7, colour: '#1a1a1a' }, door: { at: 1.0, width: 0.95 } },
      { wall: [2.7, 14.7], from: 7.8, to: 10.6, height: 3.1, sign: { text: 'BEANLEAF COFFEE', colour: '#d6caa8', textColour: '#3a2a1a', font: 'serif', weight: 'bold' }, frame: '#2a2a2a', door: { at: 1.3, width: 1.0 } },
    ],
    mouldings: { cornice: { colour: '#d8d2c6', height: 0.3, out: 0.2 } },
    parts: parts372,
  },
  {
    osm: 'w103954369', archetype: 'shop-row', front: [9.57, -2.92], note: '662 Yonge Street',
    wall: '#474b52', roof: '#323234', trim: WHITE, glass: GLASS, material: 'painted-brick',
    bands: [{ material: 'painted-brick', window: 'none' }],
    roofShape: { shape: 'flat', eave: 6.1 },
    floors: [{ height: 2.75, sill: 0.45, frame: WHITE, lintel: 'none', windows: row([1.45, 4.16], 1.1, 1.45, undefined, { panes: [2, 2] }) }],
    shop: {
      height: 3.35, frame: '#e8e4dc', mullions: { count: 2, colour: '#e8e4dc' }, riser: { height: 0.5, colour: '#3a3a3a' },
      sign: { text: 'WAGS & WHISKERS', colour: '#e8dcb8', textColour: '#3a2a1a', font: 'serif', weight: 'bold' },
      entrance: { at: 5.0, width: 0.95, height: 2.3, colour: '#2a2a2a', glazed: true, recess: 0.4 },
    },
    parts: [{ type: 'mansard', outline: Y2.rect(0, 5.95, -6.0, 0), height: 0.8, inset: 0.6, y: 6.1, colour: '#323234' }],
  },
  {
    osm: 'w103954350', archetype: 'shop-row', front: [14.67, -4.28], note: '664 Yonge Street',
    wall: '#262626', roof: '#2e2e2e', trim: '#1a1a1a', glass: GLASS, material: 'metal',
    bands: [{ material: 'metal', window: 'none' }],
    roofShape: { shape: 'false-front', falseFront: { height: 1.1, outline: 'flat' } },
    floors: [{ height: 2.0, sill: 0.5, frame: '#141414', lintel: 'none', windows: row([1.55, 4.0], 1.2, 1.3, undefined, { panes: [1, 1] }) }],
    shop: {
      height: 3.9, frame: '#1a1a1a', mullions: { count: 1, colour: '#1a1a1a' }, riser: { height: 0.45, colour: '#b02a2a' },
      sign: { text: 'PAGE TURNER BOOKS', colour: '#f4f2ee', textColour: '#c8262c', weight: 'bold' },
      entrance: { at: 4.4, width: 0.95, height: 2.3, colour: '#1a1a1a', glazed: true, recess: 0.6 },
    },
    parts: [
      Y3.slab(0.1, 5.3, 0.0, 0.05, 7.95, 0.05, '#3a3a3a'),
      Y3.slab(0.1, 5.3, 0.0, 0.05, 7.55, 0.05, '#3a3a3a'),
    ],
  },
  {
    osm: 'w103954360', archetype: 'shop-row', front: [8.68, -2.47], note: '666-670 Yonge Street',
    wall: ROW_BRICK, roof: MANSARD, trim: WHITE, glass: GLASS, material: 'brick',
    bands: [{ material: 'brick', mortar: '#a88a78', window: 'none' }],
    roofShape: { shape: 'flat', eave: ROW_EAVE },
    floors: [rowFloor([1.96, 3.86, 5.81, 7.65], 0.25, 1.95)],
    shop: { height: ROW_SHOP, frame: DARK, mullions: { count: 1, colour: DARK }, riser: { height: 0.5 } },
    shops: [
      { from: 0.1, to: 4.4, sign: { text: 'GOLDEN SKEWER BBQ', colour: '#161616', textColour: '#ffffff', font: 'serif', weight: 'bold' }, frame: '#2a2a2a', door: { at: 1.0, width: 1.1 } },
      { from: 4.45, to: 9.0, sign: { text: 'NAIL CHARM', colour: '#d4282a', textColour: '#ffffff', weight: 'bold' }, frame: '#e8e4dc', riser: { height: 0.5, colour: '#b02a2a' }, door: { at: 3.5, width: 0.9 } },
    ],
    mouldings: {
      cornice: { colour: CORNICE, height: 0.6, out: 0.45, brackets: 6 },
      courses: [{ at: 7.55, height: 0.35, out: 0.06, colour: '#8a4c3a' }, { at: ROW_SHOP - 0.1, height: 0.3, out: 0.15, colour: '#3a3430' }],
    },
    parts: rowRoof(Y4, 9.08, [2.7, 6.8], ROW_EAVE, MANSARD, '#a89c86'),
  },
  {
    osm: 'w103954345', archetype: 'shop-row', front: [8.26, -2.45], note: '672-674 Yonge Street',
    wall: ROW_BRICK, roof: MANSARD, trim: WHITE, glass: GLASS, material: 'brick',
    bands: [{ material: 'brick', mortar: '#a88a78', window: 'none' }],
    roofShape: { shape: 'flat', eave: ROW_EAVE },
    floors: [rowFloor([1.89, 3.73, 5.69, 7.57], 0.25, 1.95)],
    shop: { height: ROW_SHOP, frame: DARK, mullions: { count: 1, colour: DARK }, riser: { height: 0.5 } },
    shops: [
      { from: 0.1, to: 4.55, sign: { text: 'TACO FIESTA', colour: '#f2e8ee', textColour: '#c2185b', font: 'serif', weight: 'bold' }, frame: '#e8e4dc', door: { at: 2.9, width: 0.9 } },
      { from: 4.65, to: 9.25, sign: { text: 'TEA CHAMP', colour: '#e8692c', textColour: '#ffffff', weight: 'bold' }, frame: '#e8e4dc', riser: { height: 0.5, colour: '#cfc8bc' }, door: { at: 0.8, width: 0.9 } },
    ],
    mouldings: {
      cornice: { colour: CORNICE, height: 0.6, out: 0.45, brackets: 6 },
      courses: [{ at: 7.55, height: 0.35, out: 0.06, colour: '#8a4c3a' }, { at: ROW_SHOP - 0.1, height: 0.3, out: 0.15, colour: '#3a3430' }],
    },
    parts: rowRoof(Y5, 9.34, [2.6, 6.4], ROW_EAVE, MANSARD, '#a89c86'),
  },
  {
    osm: 'w103954366', archetype: 'shop-row', front: [8.5, -2.29], note: '676-678 Yonge Street',
    wall: '#864a38', roof: MANSARD, trim: WHITE, glass: GLASS, material: 'brick',
    bands: [{ material: 'brick', mortar: '#ae907c', window: 'none' }],
    roofShape: { shape: 'flat', eave: 9.3 },
    floors: [{ height: 4.9, sill: 1.2, frame: WHITE, lintel: CREAM, windows: row([1.86, 3.94, 5.94, 8.09], 0.85, 2.0, 'segment', { panes: [1, 2] }) }],
    shop: { height: 4.4, frame: DARK, mullions: { count: 1, colour: DARK }, riser: { height: 0.4 } },
    shops: [
      { from: 0.1, to: 4.8, sign: { text: 'YI FANCY TEA', colour: '#26292c', textColour: '#8a8e92', font: 'serif' }, frame: '#26292c', fill: '#5a5e60', door: { at: 3.4, width: 1.1 } },
      { from: 4.85, to: 9.6, sign: { text: 'HEY YOGO', colour: '#dfe9f4', textColour: '#1f3a6a', weight: 'bold' }, frame: '#e8ecf0', riser: { height: 0.4, colour: '#cfd8e2' }, door: { at: 3.5, width: 0.95 } },
    ],
    mouldings: { cornice: { colour: '#9a9480', height: 0.55, out: 0.4, brackets: 5 }, courses: [{ at: 4.35, height: 0.3, out: 0.15, colour: '#3a3430' }] },
    parts: rowRoof(Y6, 9.71, [2.37, 6.94], 9.3, MANSARD, '#b0a48c'),
  },
  {
    osm: 'w103954376', archetype: 'shop-row', front: [14.59, -4.57], note: '680-682 Yonge Street',
    wall: '#8a4a38', roof: '#7a7a80', trim: WHITE, glass: GLASS, material: 'brick',
    bands: [{ material: 'brick', mortar: '#ae907c', window: 'none' }],
    roofShape: { shape: 'flat', eave: 9.3 },
    floors: [{ height: 4.9, sill: 1.15, frame: WHITE, lintel: CREAM, windows: row([1.94, 4.03, 6.14, 8.23], 0.85, 2.1, 'segment', { panes: [1, 2] }) }],
    shop: { height: 4.4, frame: DARK, mullions: { count: 1, colour: DARK }, riser: { height: 0.4 } },
    shops: [
      { from: 0.1, to: 5.0, height: 5.2, signHeight: 1.6, sign: { text: 'MAISON BELLE', colour: '#e2e2e0', textColour: '#1a1a1a', font: 'serif' }, frame: '#cfcfcc', riser: { height: 0.3, colour: '#bdbdb9' }, door: { at: 0.9, width: 1.0 } },
      { from: 5.05, to: 10.0, sign: { text: 'ISLAND PLATE', colour: '#141414', textColour: '#f2c230', weight: 'bold' }, frame: '#141414', door: { at: 0.8, width: 1.0 } },
    ],
    mouldings: { cornice: { colour: '#5a3a30', height: 0.5, out: 0.35, brackets: 5 }, courses: [{ at: 4.35, height: 0.3, out: 0.15, colour: '#1a1a1a' }] },
    parts: [
      ...panel(Y7, 0, 5.0, 5.2, 9.3, '#5a3a30', holes([1.94, 4.03], 0.85, 2.1, 5.55)),
      { type: 'mansard', outline: Y7.rect(0, 10.09, -8.0, 0), height: 2.3, inset: 1.0, y: 9.3, colour: '#7a7a80' },
      { type: 'dormers', at: [Y7.at(2.94, 0)], width: 2.0, body: 1.5, gable: 0.9, depth: 2.6, colour: '#5a4a40', window: { width: 1.3, height: 1.2, glass: GLASS } },
      { type: 'dormers', at: [Y7.at(7.08, 0)], width: 2.0, body: 1.5, gable: 0.9, depth: 2.6, colour: '#e6e2da', window: { width: 1.3, height: 1.2, glass: GLASS } },
    ],
  },
  {
    osm: 'w103954348', archetype: 'shop-row', front: [14.85, -4.48], note: '684 Yonge Street',
    wall: '#8e4c38', roof: '#8c9494', trim: WHITE, glass: GLASS, material: 'brick',
    bands: [{ material: 'brick', mortar: '#b09480', window: 'none' }],
    roofShape: { shape: 'flat', eave: 9.2 },
    floors: [{ height: 4.14, sill: 0.6, frame: WHITE, lintel: CREAM, windows: row([1.41, 3.29, 5.19, 6.98], 0.85, 2.0, 'segment', { panes: [1, 2] }) }],
    shop: {
      height: 5.06, frame: '#4e5a3e', mullions: { count: 1, colour: '#4e5a3e' }, riser: { height: 0.5, colour: '#4e5a3e' }, panes: 3,
      pilasters: '#4e5a3e', transom: 0.6,
      sign: { text: 'BREATHE YOGA', colour: '#4e5a3e', textColour: '#eef0e8', weight: 'regular' },
      entrance: { at: 4.6, width: 1.0, height: 2.5, colour: '#4e5a3e', glazed: true, recess: 0.3 },
    },
    mouldings: { cornice: { colour: '#7a6e5a', height: 0.5, out: 0.4, brackets: 5 } },
    parts: [
      { type: 'mansard', outline: Y8.rect(0, 8.89, -8.0, 0), height: 2.4, inset: 1.0, y: 9.2, colour: '#8c9494' },
      { type: 'dormers', at: [2.45, 6.06].map((s) => Y8.at(s, 0)), width: 2.0, body: 1.5, gable: 0.9, depth: 2.6, colour: '#e0d6a6', window: { width: 1.3, height: 1.2, glass: GLASS } },
    ],
  },
  {
    osm: 'w103954373', archetype: 'shop-row', front: [13.8, -1.65], note: '686-694 Yonge Street',
    wall: STRIP, roof: '#4a4c50', trim: WHITE, glass: GLASS, material: 'painted-brick',
    bands: [{ material: 'painted-brick', window: 'none' }],
    roofShape: { shape: 'flat', eave: 7.45 },
    floors: [
      {
        height: 3.4, sill: 0.1, frame: '#2a2a2a', lintel: 'none',
        windows: [
          ...row(W_WHITE, 0.7, 1.6, undefined, { panes: [1, 2], frame: '#e8e8e4' }),
          ...row(W_GRILL, 0.9, 1.6, undefined, { sill: 0.7, panes: [2, 1] }),
          ...row(W_TAX, 0.85, 1.8, undefined, { sill: 0.82, panes: [1, 2], frame: '#e8e4da', lintel: '#7a3a2c' }),
        ],
      },
    ],
    shop: { height: 4.03, frame: DARK, mullions: { count: 1, colour: DARK }, riser: { height: 0.45 } },
    shops: [
      { from: 0.1, to: 3.3, height: 2.9, sign: { text: 'BLUE PEAK COFFEE', colour: '#f4f4f2', textColour: '#2a5ab8', weight: 'bold' }, frame: '#e8e8e4', riser: { height: 0.3, colour: '#e8e8e4' }, door: { at: 2.6, width: 0.9 } },
      { from: 4.4, to: 7.6, sign: { text: 'LIBERTEE TAX', colour: '#f4f2ee', textColour: '#c8262c', weight: 'bold' }, frame: '#2a2a2a', door: { at: 2.6, width: 0.9 } },
      { from: 7.7, to: 11.2, sign: { text: 'SPICE ROUTE MART', colour: '#f4f2ee', textColour: '#c8262c', font: 'serif', weight: 'bold' }, frame: '#2a2a2a', door: { at: 0.9, width: 0.95 } },
      { from: 11.25, to: 14.75, sign: { text: 'GOLDEN CRUST BAKERY', colour: '#e8c43a', textColour: '#2a2a2a', weight: 'bold' }, frame: '#d8b030', riser: { height: 0.5, colour: '#5a5a5a' }, door: { at: 1.0, width: 0.95 } },
      { from: 14.95, to: 20.4, height: 4.9, signHeight: 1.0, sign: { text: 'NINER GRILL', colour: '#c8262c', textColour: '#ffffff', weight: 'bold' }, frame: '#8a2a24', riser: { height: 0.6, colour: '#3a3a3a' }, door: { at: 0.9, width: 0.95 } },
      { from: 20.6, to: 25.9, height: 4.65, signHeight: 1.2, sign: { text: 'H&Q BLOK TAX', colour: '#1c1f24', textColour: '#ffffff', weight: 'bold' }, frame: '#e8e8e4', riser: { height: 0.4, colour: '#4a4a4a' }, door: { at: 4.2, width: 0.95 } },
    ],
    parts: parts373,
  },
  {
    osm: 'w55034729', archetype: 'shop-row', front: [15.5, -3.45], note: '696 Yonge Street',
    wall: BUFF, roof: '#5a5650', trim: '#d8d6ce', glass: GLASS, material: 'brick',
    bands: [
      { to: 5.3, material: 'stone', colour: '#2f3a34', window: 'none' },
      { material: 'brick', mortar: '#a8987a', window: { width: 1.45, height: 1.6 }, floor: 3.25, spacing: 1.53, firstSill: 0.8 },
    ],
    roofShape: { shape: 'flat' },
    floors: [RIBBON, RIBBON, RIBBON, RIBBON],
    shop: { height: 5.3, frame: '#2f3a34', riser: { height: 0.6, material: 'stone', colour: '#2f3a34' } },
    shops: [
      { from: 0.6, to: 6.6, height: 4.0, fill: '#1c1c1c', frame: '#2f3a34', fascia: '#e6e4de', awning: '#4a7a68' },
      { from: 7.4, to: 9.6, height: 4.0, frame: '#2f3a34', fascia: '#e6e4de', awning: '#4a7a68', door: { at: 1.1, width: 1.2, height: 2.6, colour: '#2a2a2a' } },
      { from: 10.4, to: 16.4, height: 4.0, fill: '#1c1c1c', frame: '#2f3a34', fascia: '#e6e4de', awning: '#4a7a68' },
    ],
    mouldings: { courses: [{ at: 4.0, height: 1.3, out: 0.1, colour: '#e6e4de' }] },
    parts: [
      ...[0.3, 7.0, 10.0, 16.6].map((s) => Y10.slab(s - 0.3, s + 0.3, 0.0, 0.12, 0, 4.0, '#2f3a34')),
      Y10.slab(0, 16.88, 0.0, 1.6, 3.85, 0.15, '#4a7a68'),
    ],
  },
];

export default entries;
