import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { LocalXZ, RoofPart } from '../appearance/profile.ts';
import type { StreetEntry, WindowAt } from '../appearance/street-profile.ts';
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
const row = (ats: number[], width: number, height: number, extra: Partial<WindowAt> = {}): WindowAt[] =>
  ats.map((at) => ({ at, width, height, ...extra }));
function pediment(F: WallFrame, s0: number, s1: number, y: number, rise: number, depth: number, colour: string): RoofPart {
  const corners: CrystalPoint[] = [
    F.at3(s0, -0.05, y), F.at3(s1, -0.05, y), F.at3((s0 + s1) / 2, -0.05, y + rise),
    F.at3(s0, depth, y), F.at3(s1, depth, y), F.at3((s0 + s1) / 2, depth, y + rise),
  ];
  return { type: 'crystal', corners, colour };
}
const Y = wallFrame([30.11, 26.34], [12.1, -32.9], [0, 0]);
const LIMESTONE = '#d4d0c5';
const CONCRETE = '#b4aea2';
const BEIGE = '#ccbea4';
const VIOLET = '#4c48a0';
const WHITE = '#e3e0d8';
const GREY_BRICK = '#aca594';
const BLACK = '#161616';

const SHOP = 4.4;
const W750_2 = [17.4, 19.9, 22.35];
const W750_3 = [17.9, 20.1, 22.4];
const W754_3 = [{ at: 25.2, w: 0.8 }, { at: 27.1, w: 1.6 }, { at: 29.65, w: 1.5 }, { at: 31.6, w: 0.8 }];
const W758 = [34.0, 36.4, 39.05, 41.4];

const yongeParts: RoofPart[] = [
  ...panel(Y, 0, 15.4, 5.6, 9.0, CONCRETE, [...holes([1.75], 2.3, 1.9, 6.0), ...holes([5.6], 3.6, 1.9, 6.0), ...holes([11.35], 4.6, 1.9, 6.0)]),
  ...panel(Y, 13.9, 15.4, 0, 5.6, CONCRETE),
  Y.slab(0, 15.4, -0.04, 0.2, 8.0, 1.0, '#bfb9ad'),
  ...panel(Y, 15.4, 24.0, 4.8, 6.9, VIOLET, holes(W750_2, 1.0, 1.5, 5.3)),
  ...panel(Y, 15.4, 24.0, 6.9, 12.5, BEIGE, holes(W750_3, 1.0, 1.6, 8.7)),
  ...panel(Y, 15.4, 24.0, SHOP, 4.8, BLACK),
  Y.slab(15.9, 23.6, -0.04, 0.7, 6.9, 1.1, '#1c1e2a'),
  ...W750_2.map((s) => pediment(Y, s - 0.9, s + 0.9, 8.0, 0.45, 0.6, '#1c1e2a')),
  Y.slab(15.4, 24.0, -0.04, 0.4, 11.1, 1.4, '#d6c9b0'),
  ...panel(Y, 24.0, 32.7, SHOP, 12.0, WHITE, [
    ...holes([25.2, 31.6], 0.8, 1.7, 4.8), ...holes([28.35], 4.1, 1.9, 4.8),
    ...W754_3.flatMap((w) => holes([w.at], w.w, 1.8, 7.8)),
  ]),
  ...panel(Y, 24.0, 24.4, 0, SHOP, '#a9a092'),
  ...panel(Y, 32.4, 32.7, 0, SHOP, '#a9a092'),
  ...[24.5, 25.95, 30.8, 32.2].map((s) => Y.slab(s - 0.22, s + 0.22, -0.04, 0.12, 4.5, 6.3, '#ece9e2')),
  Y.slab(24.0, 32.7, -0.04, 0.2, 7.35, 0.4, '#ece9e2'),
  Y.slab(24.0, 32.7, -0.04, 0.35, 10.8, 1.2, '#ece9e2'),
  pediment(Y, 26.6, 30.4, 12.0, 1.1, 0.3, WHITE),
  ...panel(Y, 32.7, 43.2, SHOP, 12.0, GREY_BRICK, [...holes(W758, 1.0, 2.1, 5.1), ...holes(W758, 1.0, 2.0, 8.6)]),
  Y.slab(32.7, 43.2, -0.04, 0.12, 7.8, 0.6, '#b9b2a2'),
  Y.slab(32.7, 43.2, -0.04, 0.3, 11.3, 0.7, '#9d9686'),
  ...panel(Y, 43.2, 52.2, SHOP, 8.5, BLACK, holes([45.75, 49.85], 3.5, 2.2, 4.5)),
  Y.slab(43.4, 52.0, -0.04, 0.15, 6.8, 1.5, '#101010'),
  Y.slab(52.2, 61.9, -0.04, 0.1, 9.9, 1.1, '#c6c1b4'),
  Y.slab(52.2, 61.9, -0.04, 0.15, 11.6, 0.4, '#c6c1b4'),
];

const BROWN = '#866a52';
const SPANDREL = '#d4cec2';
const uv = (u: number, v: number): LocalXZ => [+(0.957 * u + 0.291 * v).toFixed(2), +(-0.291 * u + 0.957 * v).toFixed(2)];
const E = wallFrame(uv(43.5, 3), uv(43.5, -15), uv(30, -6));
const T730 = [2.4, 6.6, 11.0, 15.4];

const y730Parts: RoofPart[] = [
  ...[8.8, 11.6, 14.4, 17.2].map((y) => E.slab(0, 18, -0.04, 0.08, y, 0.3, SPANDREL)),
  ...[0.5, 7.2, 14.6, 17.5].map((s) => E.slab(s - 0.5, s + 0.5, -0.04, 0.35, 0, 6.0, '#c9c3b6')),
  E.slab(0, 18, -0.04, 0.45, 5.0, 1.0, '#6a6c70'),
];

const entries: StreetEntry[] = [
  {
    osm: 'w249222443', archetype: 'shop-row', front: [19.9, -7.4], note: '736-768 Yonge Street',
    wall: LIMESTONE, roof: '#4a4744', trim: '#e6e2d8', glass: '#2a3034', material: 'stone',
    bands: [{ material: 'stone', mortar: '#c4c0b4', window: 'none' }],
    roofShape: { shape: 'flat' },
    floors: [
      {
        height: 3.2, sill: 0.9, frame: '#3a3a3a', lintel: 'none',
        windows: [
          { at: 1.75, width: 2.3, height: 1.9, sill: 1.6, panes: [2, 1], frame: '#4a4a48' },
          { at: 5.6, width: 3.6, height: 1.9, sill: 1.6, panes: [3, 1], frame: '#4a4a48' },
          { at: 11.35, width: 4.6, height: 1.9, sill: 1.6, frame: '#8a857a' },
          ...row(W750_2, 1.0, 1.5, { panes: [1, 2], frame: '#e8e2d6' }),
          ...row([25.2, 31.6], 0.8, 1.7, { sill: 0.4, panes: [1, 2], frame: '#2a2a2a' }),
          { at: 28.35, width: 4.1, height: 1.9, sill: 0.4, panes: [2, 2], frame: '#2a2a2a' },
          ...row(W758, 1.0, 2.1, { sill: 0.7, panes: [1, 2], frame: '#e2ddd0' }),
          ...row([45.75, 49.85], 3.5, 2.2, { sill: 0.1, panes: [4, 1], frame: '#0e0e0e' }),
          { at: 57.05, width: 5.2, height: 4.3, sill: 0, head: 'round', panes: [3, 2], frame: '#3a3a3a' },
        ],
      },
      {
        height: 4.7, sill: 1.0, frame: '#3a3a3a', lintel: 'none',
        windows: [
          ...row(W750_3, 1.0, 1.6, { sill: 1.1, panes: [1, 2], frame: '#e2d8c4' }),
          ...W754_3.map((w): WindowAt => ({ at: w.at, width: w.w, height: 1.8, sill: 0.2, panes: [w.w > 1 ? 2 : 1, 2], frame: '#2a2a2a' })),
          ...row(W758, 1.0, 2.0, { panes: [1, 2], frame: '#e2ddd0' }),
        ],
      },
    ],
    shop: { height: SHOP, frame: '#2e2e2e', mullions: { count: 1, colour: '#2e2e2e' }, riser: { height: 0.4 } },
    shops: [
      { from: 0.5, to: 13.9, height: 5.6, signHeight: 1.6, sign: { text: 'DOLLARDRAMA', colour: '#2d7a3a', textColour: '#ecd36a', weight: 'bold' }, frame: '#3a3c3c', mullions: { count: 3, colour: '#3a3c3c' }, riser: { height: 0.3, colour: '#8a8a86' }, door: { at: 1.3, width: 1.6 } },
      { from: 15.6, to: 23.8, height: 4.8, signHeight: 1.4, sign: { text: 'VELVET BEAUTY', colour: '#151515', textColour: '#f2f0ee', weight: 'bold' }, frame: '#1a1a1a', door: { at: 7.0 } },
      { from: 24.4, to: 32.4, height: 4.5, signHeight: 1.3, sign: { text: 'SEOUL GRILL BUFFET', colour: '#bdb6a8', textColour: '#c8302a', weight: 'bold' }, frame: '#3a3a38', riser: { height: 0.5, colour: '#a9a092' }, door: { at: 2.2, width: 1.6 } },
      { from: 32.9, to: 37.6, height: 6.3, signHeight: 2.8, fascia: '#141414', frame: '#2a2a2a', door: { at: 2.4, width: 1.6 } },
      { from: 37.9, to: 43.0, height: 4.7, signHeight: 1.4, sign: { text: 'SPINROLL', colour: '#161616', textColour: '#ffffff', weight: 'bold' }, frame: '#1e1e1e', door: { at: 2.0 } },
      { from: 43.6, to: 48.0, height: 4.4, signHeight: 1.3, sign: { text: 'SILK ROAD NOODLE', colour: '#e6dccb', textColour: '#8a2a22', font: 'serif', weight: 'bold' }, frame: '#1e1e1e', door: { at: 3.6 } },
      { from: 48.1, to: 51.8, height: 4.4, signHeight: 1.2, sign: { text: 'PRAIRIE BURGERS', colour: '#efe3c6', textColour: '#b8312b', font: 'serif', weight: 'bold' }, frame: '#b8312b', door: { at: 0.9 } },
      { from: 54.5, to: 59.6, height: 4.3, signHeight: 0.7, sign: { text: 'DODGERS', colour: '#d8282e', textColour: '#ffffff', weight: 'bold' }, frame: '#2a2a2a', door: { at: 2.55, width: 1.6 } },
    ],
    parts: yongeParts,
  },
  {
    osm: 'w45412457', archetype: 'shop-row', front: [39.8, -18], note: '730 Yonge Street, Charles Promenade',
    wall: BROWN, roof: '#4a4542', trim: SPANDREL, glass: '#2c3236', material: 'brick',
    bands: [
      { to: 6.0, material: 'concrete', colour: '#c9c3b6', window: 'none' },
      { material: 'brick', colour: BROWN, mortar: '#9a8470', window: { width: 1.6, height: 1.45 }, floor: 2.8, spacing: 4.4, firstSill: 0.85 },
    ],
    roofShape: { shape: 'flat' },
    floorsFrom: 6.0,
    floors: [0, 1, 2, 3].map(() => ({ height: 2.8, sill: 0.85, windows: row(T730, 1.6, 1.45, { panes: [2, 1], frame: '#e2ddd2', lintel: 'none' }) })),
    shop: { height: 5.0, frame: '#3a3a3a', mullions: { count: 1, colour: '#3a3a3a' }, riser: { height: 0.3 } },
    shops: [
      { from: 1.1, to: 6.6, height: 4.4, signHeight: 1.0, sign: { text: 'BUNZ BURGER', colour: '#d42a2a', textColour: '#ffffff', weight: 'bold' }, awning: '#c42a2a', frame: '#c42a2a', door: { at: 4.6 } },
      { from: 7.8, to: 9.4, height: 3.0, frame: '#3a3a3a', door: { at: 0.8, width: 1.2 } },
      { from: 10.4, to: 14.0, height: 3.4, frame: '#3a3a3a', mullions: { count: 2, colour: '#3a3a3a' }, door: { at: 1.8, width: 1.8 } },
      { wall: uv(0, 18.4), from: 12.0, to: 44.0, height: 5.0, signHeight: 1.0, sign: { text: 'JADE PAVILION', colour: '#5e6064', textColour: '#d9442e', font: 'serif' }, frame: '#2e2e2e', mullions: { count: 3, colour: '#2e2e2e' }, door: { at: 9.0 } },
    ],
    parts: y730Parts,
  },
];

export default entries;
