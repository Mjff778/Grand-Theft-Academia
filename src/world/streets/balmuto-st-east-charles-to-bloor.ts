import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { RoofPart } from '../appearance/profile.ts';
import type { StreetEntry, WindowAt } from '../appearance/street-profile.ts';
import { wallFrame, type WallFrame } from '../profiles/kit/wall-frame.ts';

const row = (ats: number[], width: number, height: number, extra: Partial<WindowAt> = {}): WindowAt[] =>
  ats.map((at) => ({ at, width, height, ...extra }));

const CT = wallFrame([-14.9, -1.0], [-10.1, 15.4], [0, 5]);
const BLUE = '#3f6fb8';
function chip(F: WallFrame, s: number, y: number, len: number, tilt: number): RoofPart {
  const corners: CrystalPoint[] = [
    F.at3(s, -0.02, y), F.at3(s + 0.32, -0.02, y), F.at3(s + 0.16, 0.16, y),
    F.at3(s + tilt, -0.02, y + len), F.at3(s + tilt + 0.1, -0.02, y + len), F.at3(s + tilt + 0.05, 0.06, y + len),
  ];
  return { type: 'crystal', corners, colour: BLUE };
}
const CHIPS: [number, number, number, number][] = [
  [6.2, 9.4, 1.4, 0.6], [8.8, 12.6, 1.2, -0.5], [11.5, 10.2, 1.3, 0.4], [14.2, 13.8, 1.4, -0.6], [7.4, 16.2, 1.3, 0.5],
  [10.6, 18.4, 1.2, -0.4], [13.0, 20.6, 1.4, 0.6], [15.6, 17.4, 1.3, -0.5], [9.2, 22.8, 1.2, 0.5], [12.1, 25.0, 1.4, -0.6],
];
const crystalParts: RoofPart[] = [
  ...Array.from({ length: 36 }, (_, k) => CT.slab(0.3, 4.6, -0.05, 1.5, 9.0 + k * 3.0, 0.22, '#d2d4d2')),
  ...CHIPS.map(([s, y, len, tilt]) => chip(CT, s, y, len, tilt)),
];

const entries: StreetEntry[] = [
  {
    osm: 'w90305164', archetype: 'tower', front: [-13.5, 7.5], note: '21 Balmuto Street, Crystal Blu',
    wall: '#bcbab3', roof: '#55595c', trim: '#dcdcd8', glass: '#2e3a42', material: 'panel',
    bands: [
      { to: 4.2, material: 'panel', colour: '#b4b2ab', mortar: '#8f8d88', window: 'none' },
      { to: 26.0, material: 'panel', colour: '#bcbab3', mortar: '#9a9893', window: { width: 1.0, height: 1.6 }, floor: 3.0, spacing: 3.2, firstSill: 0.9 },
      { material: 'glass', colour: '#56666f', floor: 3.0 },
    ],
    roofShape: { shape: 'flat' },
    floors: [
      { height: 4.2, sill: 0.2, windows: [{ at: 3.6, width: 3.6, height: 3.5, panes: [2, 2], frame: '#6a6e70', lintel: 'none' }, { at: 12.4, width: 4.6, height: 3.5, panes: [3, 2], frame: '#6a6e70', lintel: 'none' }] },
      { height: 3.0, sill: 0.8, windows: row([2.0, 5.2, 8.4, 11.6, 14.0], 1.0, 1.6, { panes: [1, 2], frame: '#e2e2de', lintel: 'none' }) },
    ],
    doors: [{ at: 8.0, width: 2.0, height: 2.8, glazed: true, colour: '#4a4e50', recess: 0.4, sidelights: 0.5 }],
    parts: crystalParts,
  },
  {
    osm: 'w90305161', archetype: 'tower', front: [-19, 11], note: '35 Balmuto Street, The Uptown Residences',
    wall: '#3c3e41', roof: '#4c5054', trim: '#b8bcbe', glass: '#2a3238', material: 'stone',
    bands: [
      { to: 22.6, material: 'stone', colour: '#3c3e41', mortar: '#2b2d30', window: { width: 1.4, height: 1.8 }, floor: 3.2, spacing: 2.6, firstSill: 0.8 },
      { material: 'panel', colour: '#a8aeb1', mortar: '#8e9497', window: { width: 1.6, height: 1.7 }, floor: 3.1, spacing: 2.6, firstSill: 0.8 },
    ],
    roofShape: { shape: 'flat' },
    floors: [
      { height: 5.6, sill: 0.4, windows: row([2.0, 4.6, 7.2, 9.8, 12.4, 19.6], 1.7, 4.5, { panes: [2, 4], frame: '#c4c8ca', lintel: 'none' }) },
      ...[0, 1, 2, 3].map(() => ({ height: 3.2, sill: 0.8, windows: row([1.5, 4.1, 6.7, 9.3, 11.9, 14.5, 17.1, 19.7], 1.4, 1.8, { panes: [2, 2], frame: '#c4c8ca', lintel: 'none' }) })),
    ],
    doors: [{ at: 16.0, width: 2.4, height: 3.0, glazed: true, colour: '#585c5e', recess: 0.5, transom: 0.6 }],
    mouldings: { courses: [{ at: 5.6, height: 0.4, out: 0.1, colour: '#2e3033' }, { at: 22.0, height: 0.6, out: 0.2, colour: '#55595c' }] },
    parts: [wallFrame([-22.22, 0.68], [-15.52, 21.78], [0, 0]).slab(17.6, 18.8, -0.05, 0.12, 3.2, 1.3, '#c0c2c2')],
  },
];

export default entries;
