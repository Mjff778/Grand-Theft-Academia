import type { RoofPart } from '../appearance/profile.ts';
import type { FloorSpec, StreetEntry, WindowAt } from '../appearance/street-profile.ts';
import { wallFrame, type WallFrame } from '../profiles/kit/wall-frame.ts';
import { arch, holes, panel } from '../profiles/kit/wall-panel.ts';

const row = (ats: number[], width: number, height: number, extra: Partial<WindowAt> = {}): WindowAt[] => ats.map((at) => ({ at, width, height, ...extra }));
const hungSign = (F: WallFrame, s: number, y: number, height: number, colour: string): RoofPart => F.slab(s - 0.06, s + 0.06, 0.15, 0.85, y, height, colour);

const GLASS = '#2b3236';
const DARK = '#1d1d1e';
const STONE = '#a8a7a4';
const JOINT = '#888784';
const PLANT = '#3b3833';
const BRONZE = '#4a4032';

const Y1 = wallFrame([16.96, 9.26], [9.65, -16.63], [0, 0]);
const SHOP1 = 4.5, TOP1 = 8.0;
const NAVY = '#3a4156', BROWN = '#4a3531', PALE = '#b3b5bd';
const W_NAVY = [1.15, 2.45, 3.8], W_BROWN = [6.05, 7.4, 8.75], W_BROWN2 = [11.3, 13.45], W_PALE = [16.45, 19.0];
const SILL1 = 4.8;
const parts1: RoofPart[] = [
  ...panel(Y1, 0, 4.95, SHOP1, TOP1, NAVY, holes(W_NAVY, 0.95, 1.75, SILL1)),
  ...panel(Y1, 4.95, 14.75, SHOP1, TOP1, BROWN, holes([...W_BROWN, ...W_BROWN2], 0.95, 1.75, SILL1)),
  Y1.slab(0, 4.95, -0.3, 0.06, TOP1, 0.45, NAVY),
  { type: 'crystal', colour: NAVY, corners: [-0.3, 0.06].flatMap((t) => [Y1.at3(1.1, t, 8.45), Y1.at3(3.85, t, 8.45), Y1.at3(2.95, t, 9.1), Y1.at3(2.0, t, 9.1)]) },
  Y1.slab(0.1, 4.85, 0, 0.14, 7.45, 0.16, '#4a526a'),
  Y1.slab(0.5, 4.45, 0, 0.1, 6.75, 0.14, '#4a526a'),
  Y1.slab(4.95, 14.75, -0.3, 0.16, 7.75, 0.45, '#54403b'), Y1.slab(4.95, 14.75, 0, 0.1, 7.45, 0.12, '#5c4741'),
  ...[[5.25, 9.6], [10.4, 14.4]].map(([a, b]) => Y1.slab(a!, b!, 0, 0.08, 6.85, 0.14, '#5c4741')),
  ...[4.95, 9.85, 14.55].map((s) => Y1.slab(s, s + 0.2, 0, 0.1, SHOP1, 3.0, BROWN)),
  Y1.slab(14.75, 20.5, -0.3, 0.16, 7.75, 0.45, '#a6a8b0'), Y1.slab(14.75, 20.5, 0, 0.1, 7.4, 0.12, '#c4c6cc'),
  Y1.slab(15.2, 20.1, 0, 0.08, 6.85, 0.14, '#c4c6cc'),
  Y1.slab(20.5, 26.9, -0.02, 0.1, SHOP1, 3.75, '#2a2624'),
  Y1.slab(20.65, 26.75, 0, 0.18, 6.75, 1.35, '#b4605a'),
  Y1.slab(20.65, 24.4, 0, 0.18, 4.75, 1.9, '#d9dad8'), Y1.slab(24.5, 26.75, 0, 0.18, 4.75, 1.9, '#3a3d42'),
];

const Y2 = wallFrame([15.05, 1.85], [11.85, -9.45], [0, 0]);
const W_STORE = [2.1, 3.3, 4.5, 7.4, 8.6, 9.8];

const Y3 = wallFrame([18.19, 1.64], [14.89, -9.26], [0, 0]);
const K3 = wallFrame([14.89, -9.26], [12.19, -10.16], [0, 0]);
const C3 = wallFrame([12.19, -10.16], [-18.01, -1.86], [0, 0]);
const BRICK = '#96513a', BRICK_ARCH = '#a4603f', SANDSTONE = '#8d7260', BLIND = '#a5664a';
const METAL = '#7e8b96', METAL_DARK = '#55616c';
const SHOP3 = 5.0;
const SEAM = 18.3;
const W_THIRD = [1.45, 2.9, 4.35, 7.2, 8.65, 10.1];
const C_SECOND = [3.75, 5.75, 8.9, 11.75, 15.1, 17.1], C_THIRD = [5.95, 9.0, 13.2, 17.0];
const sash = (s: number, y: number, w: number, h: number): RoofPart[] => [
  C3.window(s, y, w, h, '#2c2a28', GLASS),
  C3.slab(s - w / 2 - 0.1, s + w / 2 + 0.1, -0.02, 0.12, y - 0.16, 0.16, SANDSTONE),
];
const parts3: RoofPart[] = [
  ...W_THIRD.flatMap((s, i) => arch(Y3, s, i % 3 === 1 ? 1.15 : 0.9, 11.0, i % 3 === 1 ? 0.72 : 0.5, BRICK_ARCH, '#7d4231', { k: 5 })),
  Y3.slab(5.55, 6.0, -0.02, 0.1, SHOP3, 7.8, BRICK),
  Y3.slab(5.35, 6.35, 0, 0.16, 0.0, 4.2, '#a8644a'),
  ...([[Y3, 0, 11.39], [K3, 0, 2.85], [C3, 0, 2.3]] as [WallFrame, number, number][]).flatMap(([F, a, b]) => [
    F.slab(a, b, -0.1, 0.12, 12.75, 0.75, METAL),
    F.slab(a - 0.15, b + 0.15, -0.1, 0.35, 13.5, 0.45, METAL_DARK),
    F.slab(a - 0.3, b + 0.3, -0.3, 0.65, 13.95, 0.55, METAL),
  ]),
  ...Array.from({ length: 12 }, (_, i) => Y3.slab(0.35 + i * 0.95, 0.85 + i * 0.95, 0.1, 0.17, 12.95, 0.35, '#b4c0c8')),
  ...Array.from({ length: 3 }, (_, i) => K3.slab(0.3 + i * 0.85, 0.75 + i * 0.85, 0.1, 0.17, 12.95, 0.35, '#b4c0c8')),
  {
    type: 'crystal', colour: DARK, glass: GLASS,
    corners: [5.1, 8.4].flatMap((y) => [K3.at3(0.35, 0, y), K3.at3(2.5, 0, y), K3.at3(2.1, 0.75, y), K3.at3(0.75, 0.75, y)]),
    bands: [
      { from: K3.at3(1.425, 0.75, 5.6), to: K3.at3(1.425, 0.75, 8.1), width: 1.15 },
      ...[0.55, 2.3].map((s) => ({ from: K3.at3(s, 0.375, 5.6), to: K3.at3(s, 0.375, 8.1), width: 0.6 })),
    ],
  },
  K3.window(1.425, 9.05, 1.5, 1.6, '#2c2a28', GLASS),
  ...arch(K3, 1.425, 1.5, 11.0, 0.75, BRICK_ARCH, '#7d4231', { k: 5 }),
  ...C_SECOND.flatMap((s) => sash(s, 5.95, 1.1, 2.45)),
  ...C_THIRD.flatMap((s) => sash(s, 10.2, 1.0, 2.0)), ...sash(14.75, 10.6, 0.6, 1.3),
  C3.slab(13.2, 13.85, -0.02, 0.05, 6.9, 1.2, BLIND),
  ...[[3.0, 0.1], [4.05, 0.08], [8.75, 0.14], [9.9, 0.14]].map(([y, h]) => C3.slab(2.9, SEAM, -0.02, 0.07, y!, h!, BRICK_ARCH)),
  C3.slab(2.3, SEAM, -0.02, 0.12, 13.25, 0.5, BRICK), C3.slab(2.3, SEAM, -0.3, 0.16, 13.85, 0.14, '#c9ccce'),
  ...Array.from({ length: 22 }, (_, i) => C3.slab(2.6 + i * 0.72, 2.85 + i * 0.72, -0.02, 0.12, 12.75, 0.5, BRICK)),
  ...[3.75, 5.75].flatMap((s) => [C3.window(s, 3.15, 1.2, 0.75, '#2c2a28', GLASS), ...arch(C3, s, 1.2, 3.9, 0.35, BRICK_ARCH, GLASS, { k: 4 })]),
  C3.slab(8.3, 9.5, -0.02, 0.05, 3.15, 0.75, BLIND), ...arch(C3, 8.9, 1.2, 3.9, 0.35, BRICK_ARCH, BLIND, { k: 4 }),
  C3.slab(11.0, 12.3, -0.02, 0.05, 0.3, 3.5, BLIND), ...arch(C3, 11.65, 1.3, 3.8, 0.45, BRICK_ARCH, BLIND, { k: 4 }),
  C3.slab(12.9, 15.9, -0.02, 0.05, 0.1, 3.8, BLIND), ...arch(C3, 14.4, 3.0, 3.9, 1.0, BRICK_ARCH, BLIND),
  C3.slab(16.5, 17.7, -0.02, 0.05, 0.1, 3.6, BLIND), ...arch(C3, 17.1, 1.2, 3.8, 0.4, BRICK_ARCH, BLIND, { k: 4 }),
  C3.slab(9.9, 10.9, -0.5, 0.12, 12.2, 3.8, BRICK), C3.slab(9.8, 11.0, -0.6, 0.2, 15.75, 0.3, BRICK_ARCH),
  ...panel(C3, SEAM, 31.32, 0, 12.4, STONE, [{ at: 24.6, width: 11.2, y0: 5.9, y1: 9.8 }, { at: 28.85, width: 4.5, y0: 0, y1: 5.5 }, { at: 21.05, width: 3.8, y0: 0, y1: 4.1 }], 0.06),
  ...[2.1, 4.25, 5.8, 9.85, 10.7, 11.55].map((y) => C3.slab(SEAM, y < 5 ? 26.5 : 31.32, 0, 0.065, y, 0.03, JOINT)),
  ...Array.from({ length: 8 }, (_, i) => C3.window(19.7 + i * 1.4, 5.92, 1.38, 3.86, BRONZE, '#4c5c5e', { depth: 0.03 })),
  C3.slab(19.15, 22.95, -0.02, 0.06, 0, 4.1, '#85898b'), ...Array.from({ length: 6 }, (_, i) => C3.slab(19.15, 22.95, 0, 0.08, 0.4 + i * 0.62, 0.05, '#6c7072')),
  C3.slab(23.2, 24.0, 0, 0.09, 3.65, 0.4, '#5c5e5e'),
  { type: 'wallCladding', parts: [[-12.0, 4.5]], from: 12.4, depth: 0.06, colour: PLANT },
  hungSign(C3, SEAM + 0.2, 6.0, 2.6, '#c4502f'), hungSign(C3, 31.1, 5.9, 2.6, '#dfe0e4'),
];

const entries: StreetEntry[] = [
  {
    osm: 'w204494368', archetype: 'shop-row', front: [13.45, -3.88], note: '710-718 Yonge Street',
    wall: PALE, roof: '#85817a', trim: '#2c2826', glass: GLASS, material: 'painted-brick',
    bands: [{ to: SHOP1, material: 'painted-brick', window: 'none' }, { material: 'painted-brick', window: { width: 0.9, height: 1.5 }, floor: 3.5, spacing: 2.9, firstSill: 0.6 }],
    roofShape: { shape: 'flat' },
    floors: [{
      height: TOP1 - SHOP1, sill: SILL1 - SHOP1, lintel: 'none',
      windows: [
        ...row(W_NAVY, 0.95, 1.75, { frame: '#c9cccf' }),
        ...row([...W_BROWN, ...W_BROWN2], 0.95, 1.75, { panes: [1, 2], frame: '#6a5a50' }),
        ...row(W_PALE, 1.0, 1.75, { panes: [1, 2], frame: '#35302c' }),
      ],
    }],
    shop: { height: SHOP1, frame: DARK, mullions: { count: 1, colour: DARK }, riser: { height: 0.45 } },
    shops: [
      { from: 0.15, to: 4.85, height: 4.2, signHeight: 1.2, sign: { text: 'GOBI KOREAN KITCHEN', colour: '#1f2126', textColour: '#d9573c', font: 'serif', weight: 'bold' }, frame: '#2f3547', riser: { height: 1.0, colour: NAVY, material: 'painted-brick' }, door: { at: 3.75, width: 1.2 } },
      { from: 5.05, to: 10.0, height: 4.4, signHeight: 1.3, sign: { text: 'UPTOWN CIGARS', colour: '#c22f36', textColour: '#f6f2ee', weight: 'bold' }, frame: '#6a5c3c', fill: '#8b8066', riser: { height: 0.2, colour: '#6a5c3c' } },
      { from: 10.1, to: 14.65, height: 4.4, signHeight: 1.1, fascia: '#191a1b', riser: { height: 0.6 }, mullions: { count: 2, colour: '#3a3c3e' }, door: { at: 3.75, width: 1.1 } },
      { from: 14.85, to: 20.4, height: 4.3, signHeight: 1.0, sign: { text: 'INK & CLIPPERS', colour: '#c97840', textColour: '#1d1a18', weight: 'bold' }, frame: '#26282b', mullions: { count: 3, colour: '#857a68' }, riser: { height: 0.3 }, door: { at: 3.2, width: 1.0 } },
      { from: 20.65, to: 26.4, height: 4.3, signHeight: 1.0, fascia: '#cfcfcb', frame: '#3a3d42', mullions: { count: 3, colour: '#857a68' }, riser: { height: 0.3 }, door: { at: 4.4, width: 1.1 } },
    ],
    parts: parts1,
  },
  {
    osm: 'w204494363', archetype: 'shop-row', front: [13.45, -3.8], note: '722 Yonge Street',
    wall: STONE, roof: '#c9c8c4', trim: BRONZE, glass: GLASS, material: 'panel',
    bands: [{ to: 10.7, material: 'panel', mortar: JOINT, window: 'none' }, { material: 'metal', colour: PLANT, window: 'none' }],
    roofShape: { shape: 'flat' },
    floors: [{ height: 6.4, sill: 0.75, frame: '#37322b', lintel: 'none', windows: row(W_STORE, 0.95, 3.45, { panes: [1, 2] }) }],
    shop: { height: 4.3, frame: BRONZE, mullions: { count: 4, colour: BRONZE }, riser: { height: 0.45, colour: '#b4b3af', material: 'stone' } },
    shops: [
      { from: 0.7, to: 1.8, height: 4.0, riser: { height: 0.1, colour: BRONZE }, mullions: { count: 1, colour: BRONZE } },
      { from: 1.9, to: 11.6, height: 4.0, mullions: { count: 6, colour: BRONZE } },
    ],
    parts: [hungSign(Y2, 5.95, 5.1, 2.7, '#c4502f')],
  },
  {
    osm: 'w97333667', archetype: 'shop-row', front: [16.54, -3.81], note: '728 Yonge Street, 3 Charles Street West',
    wall: BRICK, roof: '#6b625a', trim: SANDSTONE, glass: GLASS, material: 'brick',
    bands: [{ material: 'brick', mortar: '#a98672', window: 'none' }],
    roofShape: { shape: 'flat' },
    floors: [
      { height: 3.9, sill: 0.25, frame: '#2f2c2a', lintel: BRICK_ARCH, windows: row([2.9, 8.65], 2.1, 2.95, { head: 'segment', panes: [3, 1] }) },
      { height: 5.0, sill: 0.15, frame: '#2f2c2a', lintel: 'none', windows: row(W_THIRD, 0.95, 1.6, { panes: [1, 2] }) },
    ],
    shop: { height: SHOP3, frame: DARK, mullions: { count: 1, colour: BRONZE }, riser: { height: 0.8, colour: '#232324', material: 'stone' } },
    shops: [
      { from: 0.1, to: 5.35, height: SHOP3, signHeight: 0.85, sign: { text: 'CHOPPERS', colour: DARK, textColour: '#f4f4f2', weight: 'bold' }, mullions: { count: 2, colour: BRONZE }, door: { at: 2.8, width: 1.9, height: 2.9, colour: BRONZE } },
      { from: 6.35, to: 11.3, height: SHOP3, signHeight: 0.85, sign: { text: 'DRUG MARKET', colour: DARK, textColour: '#f4f4f2', weight: 'bold' }, mullions: { count: 2, colour: BRONZE } },
      { wall: [13.54, -9.71], from: 0.1, to: 2.75, height: SHOP3, signHeight: 0.85, fascia: DARK },
      { wall: [-2.9, -6.0], from: 0.1, to: 2.8, height: SHOP3, signHeight: 0.85, fascia: DARK },
      { wall: [-2.9, -6.0], from: 26.7, to: 31.0, height: 5.5, signHeight: 1.15, sign: { text: 'MEND MEDICAL CENTRE', colour: '#e4e3e8', textColour: '#4d5a96', weight: 'bold' }, frame: BRONZE, riser: { height: 0.15, colour: STONE }, door: { at: 2.9, width: 1.2, height: 2.4 } },
    ],
    mouldings: { courses: [{ at: 8.8, height: 0.2, out: 0.12, colour: SANDSTONE }, { at: 10.72, height: 0.2, out: 0.08, colour: SANDSTONE }] },
    parts: parts3,
  },
];

export default entries;
