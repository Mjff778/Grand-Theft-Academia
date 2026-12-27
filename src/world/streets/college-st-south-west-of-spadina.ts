import type { RoofPart } from '../appearance/profile.ts';
import type { StreetEntry } from '../appearance/street-profile.ts';
import { lettering, textWidth } from '../profiles/kit/lettering.ts';
import { archRing, bareBricks, brick, disc, keystone, mural, panels, plate, row, shopDoor, teeth } from '../profiles/kit/shop-front.ts';
import { wallFrame, type WallFrame } from '../profiles/kit/wall-frame.ts';

const F275 = wallFrame([7.28, -8.58], [-8.82, -3.78], [0, 0]), LANE = wallFrame([-8.82, -3.78], [-4.62, 10.12], [0, 0]);
const F281 = wallFrame([-0.96, -13.09], [-5.56, -11.69], [0, 0]), F283 = wallFrame([0.11, -9.73], [-4.69, -8.23], [0, 0]);
const EAST281 = wallFrame([4.64, 5.41], [-0.96, -13.09], [0, 0]);
const INK = '#2d2c33', INK_TRIM = '#26252b', GLOSS = '#1b1a1c', IRON = '#222326', SILVER = '#b3b5b4';
const PAINT = '#a3a4a6', PAINT_TRIM = '#8f908f', BARE = '#8c4a3a', MINT = '#6fae96', OXBLOOD = '#4a2526';

const wideHood = (s: number): RoofPart[] => [...archRing(F275, s, 5.35, 2.25, 1.72, 0.16, INK_TRIM, 7, 0.14), F275.slab(s - 0.16, s + 0.16, 0, 0.24, 7.3, 0.6, INK_TRIM)];
const smallHood = (s: number): RoofPart[] => [...archRing(F275, s, 10.35, 0.78, 0.78, 0.13, INK_TRIM, 6, 0.12), keystone(F275, s, 10.95, 11.45, 0.13, INK_TRIM)];
const pairArch = (f: WallFrame, s: number): RoofPart[] => [...archRing(f, s, 6.55, 0.84, 0.84, 0.3, PAINT_TRIM, 6, 0.1), keystone(f, s, 7.05, 7.62, 0.2, '#85857f')];
const label = (f: WallFrame, a: number, b: number): RoofPart[] => [
  f.slab(a, b, 0, 0.14, 10.62, 0.13, PAINT_TRIM), f.slab(a, a + 0.14, 0, 0.14, 10.3, 0.33, PAINT_TRIM), f.slab(b - 0.14, b, 0, 0.14, 10.3, 0.33, PAINT_TRIM),
];
const crown = (f: WallFrame, a: number, b: number): RoofPart[] => [
  f.slab(a, b, 0, 0.16, 11.5, 0.12, PAINT_TRIM), ...teeth(f, a + 0.15, b - 0.15, 11.2, 0.3, 0.2, 0.13, 0.36, PAINT_TRIM), f.slab(0, f.length, -0.3, 0.06, 11.62, 0.5, PAINT), f.slab(0, f.length, -0.32, 0.1, 12.1, 0.08, PAINT_TRIM),
];
const blank = (f: WallFrame, s: number): RoofPart => plate(f, Array.from({ length: 7 }, (_, i) => [s - 0.4 * Math.cos((i * Math.PI) / 6), 6.56 + 0.4 * Math.sin((i * Math.PI) / 6)] as const), '#959694', 0.1);

export default [
  {
    osm: 'w292084661', archetype: 'shop-row', front: [-0.77, -6.18], note: '275 College Street',
    wall: INK, roof: '#5d5c58', trim: INK_TRIM, glass: '#66716f',
    bands: brick(4.15, '#232228', 'painted-brick'), roofShape: { shape: 'flat' },
    floors: [
      { height: 3.9, sill: 0.8, frame: '#3a3a40', lintel: 'none', windows: row([2.18, 6.16, 10.14, 14.12], 2.5, 2.15, { head: 'segment' }) },
      { height: 4.0, sill: 0.75, frame: '#34333a', lintel: 'none', windows: row([1.23, 3.13, 5.12, 7.11, 9.15, 11.09, 13.18, 15.12], 0.82, 1.95, { head: 'round', panes: [1, 2] }) },
    ],
    mouldings: {
      courses: [{ at: 4.72, height: 0.12, out: 0.2 }, { at: 8.0, height: 0.1, out: 0.1 }, { at: 8.6, height: 0.1, out: 0.12 }, { at: 12.35, height: 0.4, out: 0.26 }],
      pilasters: { at: [0.25, 4.05, 8.05, 12.15, 16.5], width: 0.42, out: 0.12, from: 4.9 },
    },
    shop: { height: 4.15, frame: SILVER, riser: { height: 0.2, colour: SILVER } },
    shops: [{ from: 0.15, to: 16.6, signHeight: 1.65, fascia: GLOSS, mullions: { count: 11 }, door: { at: 5.6, width: 1.8 } }],
    parts: [
      ...[2.18, 6.16, 10.14, 14.12].flatMap((s) => [...wideHood(s), F275.slab(s - 1.3, s + 1.3, 0, 0.16, 4.86, 0.1, '#c9c9c6')]),
      ...[1.23, 3.13, 5.12, 7.11, 9.15, 11.09, 13.18, 15.12].flatMap(smallHood),
      ...[0.55, 4.35, 8.35, 12.45].flatMap((a) => teeth(F275, a + 0.1, a + 3.2, 11.7, 0.36, 0.2, 0.12, 0.4, INK_TRIM)),
      F275.slab(0, 16.8, 0, 0.3, 4.2, 0.5, INK_TRIM), ...[0.3, 0.6, 7.9, 8.2, 12.0, 12.3, 16.2, 16.5].map((s) => F275.slab(s - 0.09, s + 0.09, 0, 0.4, 4.0, 0.55, INK_TRIM)),
      ...teeth(F275, 0.6, 16.2, 12.82, 0.45, 0.32, 0.08, 0.52, INK_TRIM), F275.slab(3.93, 8.39, -0.35, 0.08, 13.35, 0.72, INK), F275.slab(3.85, 8.47, -0.4, 0.16, 14.02, 0.12, INK_TRIM),
      F275.slab(0, 3.93, -0.3, 0.14, 13.35, 0.1, INK_TRIM), F275.slab(8.39, 16.8, -0.3, 0.14, 13.35, 0.24, INK_TRIM), ...[0.22, 12.15, 16.5].map((s) => F275.slab(s - 0.25, s + 0.25, -0.3, 0.2, 12.3, 1.4, INK_TRIM)),
      ...lettering(F275, 1.35, 2.85, 0.5, 'GIZMO SWAP', '#e6e6e4', { bold: 0.2, t: 0.15, deep: 0.06 }), disc(F275, 6.2, 3.65, 0.55, '#2d62b8', 0.1, 0.24, 0.62), F275.slab(6.1, 6.3, 0, 0.27, 3.45, 0.35, '#e6e6e4'),
      F275.slab(14.95, 15.75, 0, 0.18, 3.1, 0.6, '#121213'), disc(F275, 15.35, 3.42, 0.16, '#e6e6e4', 0.12, 0.21),
      ...shopDoor(F275, 5.75, 1.8, SILVER),
      F275.slab(2.1, 2.3, -9.5, -2.2, 15.0, 3.3, '#6b7480'), F275.slab(2.02, 2.38, -9.55, -2.15, 14.9, 0.12, IRON), F275.slab(2.02, 2.38, -9.55, -2.15, 18.25, 0.12, IRON),
      ...[-2.4, -4.8, -7.1, -9.3].flatMap((t): RoofPart[] => [F275.slab(2.3, 2.42, t - 0.06, t + 0.06, 13.3, 5.0, IRON), { type: 'crystal', colour: IRON, corners: [F275.at3(3.7, t - 0.05, 13.35), F275.at3(3.82, t - 0.05, 13.35), F275.at3(3.7, t + 0.05, 13.35), F275.at3(3.82, t + 0.05, 13.35), F275.at3(2.3, t - 0.05, 17.2), F275.at3(2.42, t - 0.05, 17.2), F275.at3(2.3, t + 0.05, 17.2), F275.at3(2.42, t + 0.05, 17.2)] }]),
      F275.slab(3.7, 3.82, -9.4, -2.3, 13.6, 0.1, IRON),
      ...mural(LANE, 0.5, 13.9, 3.1, '#6d5348', ['#8e4f3f', '#b58a45', '#56697f', '#d0c5a8', '#8a3f46', '#6f7f56', '#3f4a68']),
      LANE.slab(5.6, 8.2, 0, 1.0, 6.5, 0.1, IRON), LANE.slab(5.6, 8.2, 0.94, 1.0, 7.45, 0.06, IRON), LANE.slab(10.2, 12.2, 0, 1.0, 3.9, 0.1, IRON), LANE.slab(10.2, 12.2, 0.94, 1.0, 4.85, 0.06, IRON),
      ...[5.63, 6.9, 8.17, 10.23, 11.2, 12.17].map((s) => LANE.slab(s - 0.03, s + 0.03, 0.94, 1.0, s < 9 ? 6.55 : 3.95, 0.95, IRON)),
      ...[0.35, 0.95].map((t): RoofPart => ({ type: 'crystal', colour: IRON, corners: [t - 0.03, t + 0.03].flatMap((q) => [LANE.at3(8.2, q, 6.4), LANE.at3(8.2, q, 6.6), LANE.at3(10.2, q, 3.85), LANE.at3(10.2, q, 4.05)]) })),
      ...[5.9, 6.4].map((s) => LANE.slab(s - 0.03, s + 0.03, 0.12, 0.18, 7.5, 6.6, IRON)), ...[8.8, 9.9, 11.0, 12.1, 13.2].map((y) => LANE.slab(5.75, 6.55, 0.12, 0.75, y, 0.07, IRON)), LANE.slab(6.1, 6.2, 0.7, 0.75, 8.8, 4.5, IRON),
      LANE.slab(6.9, 7.8, 0, 0.1, 6.6, 2.0, '#3b3a40'), LANE.slab(10.6, 11.5, 0, 0.1, 4.0, 2.0, '#3b3a40'),
    ],
  },
  {
    osm: 'w435734475', archetype: 'shop-row', front: [-3.26, -12.39], note: '281 College Street',
    wall: PAINT, roof: '#5f5d59', trim: PAINT_TRIM, glass: '#6c7775',
    bands: brick(3.75, '#8a8b8c', 'painted-brick'), roofShape: { shape: 'flat' },
    floors: [
      { height: 4.2, sill: 0.88, frame: OXBLOOD, lintel: 'none', windows: row([1.63, 3.34], 0.95, 2.41, { head: 'round', panes: [1, 2] }) },
      { height: 3.6, sill: 0.45, frame: OXBLOOD, lintel: 'none', windows: row([1.63, 3.34], 0.95, 2.0, { panes: [1, 2] }) },
    ],
    mouldings: { courses: [{ at: 8.12, height: 0.12, out: 0.1 }, { at: 6.42, height: 0.1, out: 0.07 }] },
    shop: { height: 3.75, frame: '#cfcfca', riser: { height: 0.8, colour: '#c9c8c2' } },
    shops: [
      { from: 0.1, to: 2.62, signHeight: 0.92, fascia: MINT, frame: '#cfcfca' },
      { from: 2.68, to: 4.6, signHeight: 0.92, fascia: MINT, frame: '#26221f', door: { at: 0.96, width: 1.5 } },
    ],
    parts: [
      ...pairArch(F281, 1.63), ...pairArch(F281, 3.34), ...label(F281, 0.85, 4.1), ...crown(F281, 0.35, 4.8),
      F281.slab(1.17, 2.09, 0, 0.1, 6.45, 0.12, OXBLOOD), F281.slab(2.88, 3.8, 0, 0.1, 6.45, 0.12, OXBLOOD), blank(F281, 1.63), blank(F281, 3.34),
      bareBricks(F281, [[2.48, 9.35, 0.36, 0.95], [4.3, 9.7, 0.5, 0.55], [3.3, 10.52, 0.6, 0.14], [2.3, 5.1, 0.3, 0.25], [4.35, 5.0, 0.25, 0.12]], BARE),
      ...[[6.35, 0.3, 0.1, 0.27], [6.65, 5.5, 0.26, 0.26], [8.1, 0.16, 0.31, 0.31], [12.15, 0.14, 0.3, 0.2]].map(([y, h, r0, r1]): RoofPart => ({ type: 'crystal', colour: PAINT_TRIM, corners: [0, 1].flatMap((k) => Array.from({ length: 8 }, (_, i) => { const q = (i * Math.PI) / 4, r = k ? r1! : r0!; return F281.at3(0.02 + r * Math.cos(q), 0.02 + r * Math.sin(q), y! + k * h!); })) })),
      F281.slab(0.02, 4.68, 0, 0.18, 2.84, 0.9, MINT), ...lettering(F281, 0.3, 3.2, 0.36, 'FIXIE PIXIE', '#eef2ee', { bold: 0.18, t: 0.18, deep: 0.05 }), F281.slab(3.0, 4.5, 0, 0.2, 2.9, 0.18, '#2b3164'),
      F281.slab(0.02, 4.68, 0, 0.26, 3.72, 0.08, '#4a4b4c'), F281.slab(2.5, 2.62, 0.1, 0.8, 3.9, 1.6, MINT), F281.slab(2.48, 2.64, 0.1, 0.8, 5.5, 0.06, '#e8e8e4'), F281.slab(2.48, 2.64, 0.1, 0.8, 3.85, 0.06, '#e8e8e4'),
      F281.slab(0.7, 2.5, 0, 0.16, 0.85, 1.05, '#d9dad8'), F281.slab(0.95, 2.25, 0, 0.18, 1.45, 0.22, '#3c4a55'), F281.slab(0.95, 2.25, 0, 0.18, 0.95, 0.18, '#2b3164'),
      ...panels(F281, [[1.0, 1.35, 0.15, 0.55], [1.5, 1.8, 0.1, 0.5]], '#b0474a', 0.14), ...shopDoor(F281, 3.64, 1.5, '#26221f'),
      ...[4.0, 9.0, 14.5].flatMap((s) => [EAST281.window(s, 4.7, 0.75, 1.7, '#5a5552', '#4b5355'), EAST281.window(s, 8.4, 0.75, 1.6, '#5a5552', '#4b5355')]),
      ...mural(EAST281, 5.5, 18.8, 3.0, '#8d7f6e', ['#c9a03c', '#6d4f86', '#c06d3f', '#4f7d86', '#e0d9c4', '#b8493f']),
    ],
  },
  {
    osm: 'w435734469', archetype: 'shop-row', front: [-2.29, -8.98], note: '283 College Street',
    wall: PAINT, roof: '#5f5d59', trim: PAINT_TRIM, glass: '#6c7775',
    bands: brick(4.45, '#8a8b8c', 'painted-brick'), roofShape: { shape: 'flat' },
    floors: [
      { height: 3.5, sill: 0.18, frame: '#d6d6d2', lintel: 'none', windows: row([1.77, 3.52], 0.95, 2.41, { head: 'round', panes: [1, 2] }) },
      { height: 3.6, sill: 0.45, frame: '#d6d6d2', lintel: 'none', windows: row([1.77, 3.52], 0.95, 2.0, { panes: [1, 2] }) },
    ],
    mouldings: { courses: [{ at: 8.12, height: 0.12, out: 0.1 }, { at: 6.42, height: 0.1, out: 0.07 }], pilasters: { at: [0.18, 4.8], width: 0.34, out: 0.12, colour: PAINT, from: 4.5 } },
    shop: { height: 4.45, frame: '#c8c9c6', riser: { height: 0.3, colour: '#7d8184' } },
    shops: [{ from: 0.42, to: 4.95, signHeight: 1.6, fascia: '#dddddb', door: { at: 3.05, width: 1.45 }, mullions: { count: 1 } }],
    parts: [
      ...pairArch(F283, 1.77), ...pairArch(F283, 3.52), ...label(F283, 0.95, 4.35), ...crown(F283, 0.4, 4.6),
      bareBricks(F283, [[0.75, 10.35, 0.35, 0.6], [2.6, 9.25, 0.3, 0.3], [4.35, 9.0, 0.2, 0.15], [2.65, 7.05, 0.45, 0.25], [0.65, 8.75, 0.25, 0.35], [4.3, 4.95, 0.25, 0.12]], BARE),
      F283.slab(0, 0.4, 0, 0.14, 0, 4.5, PAINT_TRIM), F283.slab(4.2, 4.95, 0, 0.16, 0, 2.8, '#1d1c1d'),
      ...lettering(F283, 0.65, 3.55, 3.2 / textWidth('HOOTENANNY', 1), 'HOOTENANNY', '#1d1d1e', { bold: 0.24, t: 0.14, deep: 0.06 }), F283.slab(0.95, 3.1, 0, 0.17, 3.22, 0.1, '#3a3a3b'), F283.slab(1.2, 2.9, 0, 0.17, 3.02, 0.1, '#3a3a3b'),
      plate(F283, [[4.12, 3.05], [4.72, 3.05], [4.8, 3.95], [4.76, 4.2], [4.42, 4.05], [4.08, 4.2], [4.04, 3.95]], '#1d1d1e', 0.2), disc(F283, 4.27, 3.86, 0.12, '#d6d6d4', 0.15, 0.23), disc(F283, 4.57, 3.86, 0.12, '#d6d6d4', 0.15, 0.23),
      ...shopDoor(F283, 3.47, 1.45, '#c8c9c6'),
    ],
  },
] satisfies StreetEntry[];
