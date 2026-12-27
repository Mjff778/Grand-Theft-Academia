import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { RoofPart } from '../appearance/profile.ts';
import type { StreetEntry } from '../appearance/street-profile.ts';
import { wallFrame } from '../profiles/kit/wall-frame.ts';

const V = wallFrame([1.09, -17.6], [-12.6, -13.4], [0, 0]);
const N19 = wallFrame([-5.26, -15.61], [-17.31, -11.9], [-6, 0]);

const RED = '#c2302a';
const FRAME = '#8d9092';

function pyramid(s0: number, s1: number, out: number, y: number, rise: number): RoofPart {
  const corners: CrystalPoint[] = [
    V.at3(s0, 0, y), V.at3(s1, 0, y), V.at3(s1, out, y), V.at3(s0, out, y),
    V.at3((s0 + s1) / 2, out * 0.45, y + rise),
  ];
  return { type: 'crystal', corners, colour: '#9aa6aa' };
}

const entries: StreetEntry[] = [
  {
    osm: 'w758562476', archetype: 'shop-row', front: [-5.8, -15.4], note: 'Bloor Street West at Balmuto (former bank)',
    wall: '#a8acae', roof: '#55585a', trim: '#d8dadb', glass: '#3a4246', material: 'panel',
    bands: [{ material: 'panel', mortar: '#8f9496', window: 'none' }],
    roofShape: { shape: 'flat' },
    floors: [{ height: 4.6, windows: [{ at: 5.0, width: 6.0, height: 2.6, sill: 0.9, panes: [3, 2], frame: '#b8352e', lintel: 'none' }] }],
    mouldings: { cornice: { colour: '#c4c7c8', height: 0.35, out: 0.15 } },
    shop: { height: 4.2, frame: '#5a5e60', mullions: { count: 2, colour: '#5a5e60' }, riser: { height: 0.3 } },
    shops: [
      { from: 0.4, to: 9.0, fascia: '#9ca0a2', signHeight: 0.6, fill: '#e6e4de', door: { at: 6.8 } },
      { from: 9.6, to: 14.0, signHeight: 0.4, fascia: '#c8cacb', mullions: { count: 2, colour: '#7a7e80' }, door: { at: 2.2, width: 1.8 } },
    ],
    parts: [pyramid(9.8, 13.9, 2.4, 4.2, 1.8)],
  },
  {
    osm: 'w90303141', archetype: 'shop-row', front: [-11.3, -13.8], note: '19 Bloor Street West',
    wall: FRAME, roof: '#4e5052', trim: '#c9cbcc', glass: '#34404a', material: 'panel',
    bands: [{ material: 'panel', mortar: '#7c8082', window: 'none' }],
    roofShape: { shape: 'flat' },
    floors: [{ height: 9.8, windows: [{ at: 8.1, width: 7.6, height: 9.4, sill: 0.15, panes: [4, 3], frame: '#6e7274', lintel: 'none' }] }],
    shop: { height: 4.5, frame: '#5a5e60', mullions: { count: 2, colour: '#5a5e60' }, riser: { height: 0.2 } },
    shops: [{ from: 4.4, to: 12.0, fascia: '#9a9ea0', signHeight: 0.5, mullions: { count: 3, colour: '#5a5e60' }, door: { at: 2.4, width: 1.8 } }],
    parts: [
      N19.slab(0.8, 4.0, -0.05, 0.3, 0, 15.6, RED),
      N19.slab(1.3, 3.5, -0.05, 0.34, 11.4, 2.8, '#ece9e4'),
      N19.slab(0, 12.6, -0.05, 0.4, 14.2, 1.4, FRAME),
      N19.slab(12.0, 12.6, -0.05, 0.4, 0, 14.2, FRAME),
    ],
  },
  {
    osm: 'w204494331', archetype: 'shop-row', front: [-12.3, -15], note: '15 Bloor Street West (fabric store)',
    wall: '#a3b4b6', roof: '#505456', trim: '#d4d9da', glass: '#5a6c70', material: 'glass',
    bands: [{ material: 'glass', colour: '#a3b4b6', window: 'none' }],
    roofShape: { shape: 'flat' },
    floors: [{ height: 9.7, windows: [{ at: 7.85, width: 15.2, height: 9.3, sill: 0.15, panes: [6, 2], frame: '#c8cfd0', lintel: 'none' }] }],
    shop: { height: 4.3, frame: '#9aa2a4', mullions: { count: 2, colour: '#b8c0c2' }, riser: { height: 0.15 } },
    shops: [
      { from: 0.3, to: 7.7, signHeight: 0.8, sign: { text: 'FABRICBLAND', colour: '#c8262c', textColour: '#ffffff', font: 'serif', weight: 'bold' }, door: { at: 5.6, width: 1.8 } },
      { from: 8.0, to: 15.4, signHeight: 0.8, sign: { text: 'FABRICBLAND', colour: '#c8262c', textColour: '#ffffff', font: 'serif', weight: 'bold' } },
    ],
  },
];

export default entries;
