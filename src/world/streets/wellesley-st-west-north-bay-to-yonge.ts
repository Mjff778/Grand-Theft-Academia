import type { RoofPart } from '../appearance/profile.ts';
import type { StreetEntry } from '../appearance/street-profile.ts';

type Outline = [number, number][];
const GRANITE = '#5e3a36';
const PIER = '#4e302c';
const COLUMN = '#4f535c';
const FRAME = '#3a3c40';
const piers = (outlines: Outline[], height: number, y = 0): RoofPart[] => outlines.map((outline) => ({ type: 'block', outline, height, y, colour: PIER }));

const entries: StreetEntry[] = [
  {
    osm: 'w60782170', archetype: 'shop-row', front: [2.64, 3.11], note: '25 Wellesley Street West',
    wall: GRANITE, roof: '#3a3836', trim: '#8a8a88', glass: '#2e3438', material: 'stone',
    bands: [
      { to: 1.2, material: 'stone', mortar: '#4a2e2a', window: 'none' },
      { to: 6.9, material: 'stone', mortar: '#4a2e2a', window: { width: 1.45, height: 2.0 }, floor: 2.8, spacing: 1.55, firstSill: 0.3 },
      { material: 'stone', mortar: '#4a2e2a', window: 'none' },
    ],
    roofShape: { shape: 'flat', eave: 11.2 },
    floorsFrom: 0,
    floors: [{ height: 4.3, windows: [] }],
    shop: { height: 2.9, frame: FRAME, mullions: { count: 2, colour: '#2a2a2a' }, riser: { height: 0.3 } },
    shops: [
      { from: 0.9, to: 12.6, signHeight: 0.6, sign: { text: 'GOLDEN THREAD NOODLE', colour: '#232325', textColour: '#f2efe8', weight: 'bold' }, door: { at: 4.95, width: 1.2 } },
      { from: 12.7, to: 16.2, signHeight: 0.6, sign: { text: 'LUCKY LEAF TEA', colour: '#e5b928', textColour: '#3a2a1a', weight: 'bold' }, door: { at: 1.0 } },
      { from: 17.1, to: 19.0, signHeight: 0.6, sign: { text: 'BAKERY', colour: '#e5b928', textColour: '#3a2a1a', weight: 'bold' }, door: { at: 0.9, width: 0.9 } },
      { from: 19.1, to: 25.0, signHeight: 0.6, sign: { text: 'SILVERLINE CLEANERS', colour: '#f0eee8', textColour: '#1c1c1c', font: 'serif' }, door: { at: 4.85, width: 1.4 } },
      { from: 25.3, to: 28.6, signHeight: 0.6, sign: { text: 'VELVET TOUCH SPA', colour: '#2a2424', textColour: '#f4efe6' }, door: { at: 0.7, width: 0.9 } },
    ],
    parts: [
      ...piers([[[-9, 9.18], [-8.24, 8.96], [-8.49, 8.07], [-9.26, 8.3]], [[6.6, 4.64], [7.37, 4.41], [7.11, 3.53], [6.34, 3.75]], [[21.77, 0.22], [22.62, -0.03], [22.36, -0.91], [21.51, -0.67]]], 4.3),
      { type: 'colonnade', from: [-0.96, 6.4], to: [14.74, 1.83], count: 2, radius: 0.32, height: 3.7, y: 0, beam: 0.6, colour: COLUMN },
      ...piers([
        [[-12.67, 10.35], [-12.29, 10.24], [-12.33, 10.09], [-12.72, 10.2]], [[-8.98, 9.28], [-8.21, 9.05], [-8.25, 8.9], [-9.02, 9.12]],
        [[-1.15, 7], [-0.48, 6.8], [-0.52, 6.65], [-1.19, 6.84]], [[6.63, 4.73], [7.4, 4.51], [7.35, 4.35], [6.58, 4.58]],
        [[14.55, 2.42], [15.22, 2.23], [15.18, 2.07], [14.5, 2.27]], [[21.8, 0.31], [22.64, 0.07], [22.6, -0.09], [21.75, 0.16]],
      ], 6.9, 4.3),
    ],
  },
  {
    osm: 'w33822424', archetype: 'shop-row', front: [22.18, 14.61], note: 'Century Plaza, Wellesley Street West',
    wall: GRANITE, roof: '#3a3836', trim: '#8a8a88', glass: '#2e3438', material: 'stone',
    bands: [
      { to: 1.3, material: 'stone', mortar: '#4a2e2a', window: 'none' },
      { to: 7.0, material: 'stone', mortar: '#4a2e2a', window: { width: 1.45, height: 2.0 }, floor: 2.8, spacing: 1.55, firstSill: 0.3 },
      { to: 7.2, material: 'stone', mortar: '#4a2e2a', window: 'none' },
      { material: 'concrete', colour: '#a9a7a2', window: { width: 2.6, height: 1.7 }, floor: 2.8, spacing: 2.8 },
    ],
    roofShape: { shape: 'flat', eave: 11.4 },
    floorsFrom: 0,
    floors: [{ height: 4.2, windows: [] }],
    shop: { height: 2.8, frame: '#2a2a2a', mullions: { count: 1, colour: '#2a2a2a' }, riser: { height: 1.3, colour: '#a3221d' } },
    shops: [
      { from: 0.9, to: 4.1, sign: { text: 'RABBLE FINE FOODS', colour: '#2b2727', textColour: '#f4efe6', font: 'serif', weight: 'bold' } },
      { from: 4.1, to: 7.3, sign: { text: '24 HRS', colour: '#2b2727', textColour: '#f4efe6', font: 'serif', weight: 'bold' } },
      { from: 7.3, to: 10.5, sign: { text: 'RABBLE FINE FOODS', colour: '#2b2727', textColour: '#f4efe6', font: 'serif', weight: 'bold' }, door: { at: 1.6, width: 1.8 } },
    ],
    parts: [
      ...piers([[[17.24, 18.01], [18, 17.78], [17.72, 16.81], [16.95, 17.03]], [[27.4, 15.02], [28.17, 14.8], [27.88, 13.82], [27.12, 14.04]]], 4.2),
      { type: 'colonnade', from: [22.3, 16.08], to: [30.55, 13.66], count: 2, radius: 0.32, height: 3.6, y: 0, beam: 0.6, colour: COLUMN },
      ...piers([[[17.26, 18.11], [18.03, 17.88], [17.99, 17.73], [17.22, 17.95]], [[27.43, 15.12], [28.2, 14.89], [28.15, 14.74], [27.39, 14.96]], [[32.61, 13.6], [33.26, 13.4], [33.22, 13.25], [32.57, 13.44]]], 7.2, 4.2),
    ],
  },
  {
    osm: 'w1374840671', archetype: 'low-rise', front: [-0.84, 21.47], note: '8 Wellesley Street West',
    wall: '#9a5638', roof: '#3e3e42', trim: '#d6c39a', glass: '#262a2e',
    bands: [
      { to: 9.0, material: 'brick', mortar: '#b8a088' },
      { material: 'brick', colour: '#3a3c40', mortar: '#2c2e32', window: { width: 1.6, height: 2.4 }, floor: 3.0, spacing: 2.2 },
    ],
    roofShape: { shape: 'mansard', eave: 6.4, mansard: { height: 2.6, inset: 1.0 } },
    floors: [
      {
        height: 3.4, sill: 0.4, frame: '#2a2a2a',
        windows: [
          ...[2.0, 7.4, 11.4, 18.8].map((at) => ({ at, width: 2.2, height: 2.0, head: 'segment' as const, panes: [3, 1] as [number, number] })),
          ...[9.4, 16.4].map((at) => ({ at, width: 0.8, height: 2.0, head: 'segment' as const })),
        ],
      },
      { height: 3.0, sill: 0.8, frame: '#2a2a2a', windows: [1.4, 3.2, 5.0, 6.8, 8.6, 10.4, 12.2, 14.0, 15.8, 17.6, 19.4].map((at) => ({ at, width: 0.8, height: 1.5, head: 'segment' as const })) },
    ],
    doors: [
      { at: 4.6, width: 0.9, height: 2.3, colour: '#2a2a2a', recess: 0.3 },
      { at: 13.6, width: 0.9, height: 2.3, colour: '#2a2a2a', recess: 0.3 },
    ],
    mouldings: { courses: [{ at: 3.6, height: 0.4, out: 0.6, colour: '#3a3a3e' }], cornice: { colour: '#d6c39a', height: 0.3, out: 0.2 } },
    parts: [
      { type: 'block', outline: [[18.46, 11.17], [11.86, 13.17], [11.9, 13.28], [18.5, 11.28]], height: 4.0, y: 5.0, colour: '#3a3c40' },
      { type: 'dormers', at: [[-7.99, 23.63], [-3.2, 22.19], [1.39, 20.8], [5.99, 19.41]], width: 1.3, body: 0.7, gable: 0.9, depth: 2.4, colour: '#ece8e0', window: { width: 0.7, height: 1.0 } },
    ],
  },
  {
    osm: 'm5', archetype: 'shop-row', front: [-0.29, 2.12], note: '8 Wellesley Street West, lobby (orphan massing)',
    wall: '#34363a', roof: '#2e3034', trim: '#2c2e32', glass: '#9aa3a4', material: 'panel',
    roofShape: { shape: 'flat', eave: 5 },
    shop: { height: 5.0, frame: '#2c2e32', mullions: { count: 5, colour: '#2c2e32' }, riser: { height: 0.2 } },
    shops: [
      { from: 0.2, to: 8.6, signHeight: 0.7, sign: { text: '8 WELLESLEY W', colour: '#2c2e32', textColour: '#f2f2f0' }, door: { at: 3.2, width: 1.8, height: 2.6 } },
    ],
  },
];

export default entries;
