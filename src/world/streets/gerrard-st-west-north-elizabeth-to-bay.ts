import type { StreetEntry } from '../appearance/street-profile.ts';

const BRICK = '#8b6f57', BUFF = '#d3bf92', SASH = '#2a2a2a';
const TH = 15.74;

const entries: StreetEntry[] = [
  {
    osm: 'w303706515', archetype: 'shop-row', front: [11, 5.6], note: '66-76 Gerrard Street West',
    wall: BRICK, roof: '#4a4440', trim: BUFF, glass: '#2f3a40', material: 'brick',
    bands: [{ material: 'brick', mortar: '#b8a58a', window: { width: 0.95, height: 1.7 }, floor: 3.6, spacing: 2.6, firstSill: 1.2 }],
    roofShape: { shape: 'flat', eave: 7.4, gables: [{ at: TH + 2.6, width: 4.4, pitch: 55, fill: 'brick', colour: BRICK }] },
    floorsFrom: 0,
    floors: [
      {
        height: 3.9, sill: 1.1, frame: SASH, windows: [
          { at: 1.0, width: 0.9, height: 1.7, sill: 1.2, head: 'round', panes: [1, 2] },
          { at: TH + 1.0, width: 0.95, height: 2.5, head: 'segment', panes: [1, 2] },
          { at: TH + 2.3, width: 0.95, height: 2.5, head: 'segment', panes: [1, 2] },
          { at: TH + 10.5, width: 2.7, height: 2.4, panes: [2, 2] },
        ],
      },
      {
        height: 3.5, sill: 0.8, frame: SASH, windows: [
          { at: 0.9, width: 0.8, height: 1.6, head: 'segment', panes: [1, 2] },
          { at: 2.6, width: 0.8, height: 1.6, head: 'segment', panes: [1, 2] },
          ...[2.6, 5.2, 6.7, 9.6].map((s) => ({ at: TH + s, width: 0.95, height: 1.9, head: 'segment' as const, panes: [1, 2] as [number, number] })),
        ],
      },
    ],
    doors: [{ at: 2.65, width: 0.95, height: 2.3, colour: '#5a2a22', panels: 3, transom: 0.4, head: 'round' }],
    mouldings: {
      cornice: { colour: '#4a3b30', brackets: 12 },
      courses: [{ at: 3.9, height: 0.2, colour: BUFF }],
      quoins: { colour: BUFF },
    },
    shop: { height: 3.8, frame: SASH },
    shops: [
      { from: TH + 4.9, to: TH + 7.5, sign: { text: 'TIM HURTONS', colour: '#c8102e', textColour: '#ffffff', font: 'serif', weight: 'bold' }, door: { at: 1.3, width: 2.0, height: 2.9 } },
      { wall: [1.7, 8.8], from: 12.1, to: 17.6, sign: { text: 'BLOOM SPA', colour: '#f2ede4', textColour: '#c0272d', weight: 'bold' }, awning: '#d9c9a3', door: { at: 3.9 } },
      { wall: [-2.7, 10.5], from: 6.5, to: 9.3, sign: { text: 'NORTHERN HERB', colour: '#1f5a2e', textColour: '#f3e7b0', weight: 'bold' }, door: { at: 0.7 } },
    ],
  },
  {
    osm: 'w303706514', archetype: 'shop-row', front: [1.9, 6.9], note: '78 Gerrard Street West',
    wall: '#d6c15c', roof: '#3d3a38', trim: '#1e1e1e', glass: '#2f3a40', material: 'painted-brick',
    bands: [
      { to: 3.3, material: 'painted-brick', colour: '#a8402f', window: 'none' },
      { material: 'painted-brick', colour: '#d6c15c', window: { width: 0.8, height: 1.5 }, floor: 2.9, firstSill: 0.9 },
    ],
    roofShape: { shape: 'front-gable', eave: 6.2, pitch: 58, gableFill: 'painted-brick', gableColour: '#d6c15c' },
    floorsFrom: 0,
    floors: [
      { height: 3.3, sill: 1.2, frame: SASH, windows: [{ at: 4.6, width: 0.9, height: 1.5, head: 'segment' }] },
      { height: 2.9, sill: 0.8, frame: SASH, windows: [{ at: 1.7, width: 0.75, height: 1.5, head: 'segment' }, { at: 4.3, width: 0.8, height: 1.5, head: 'segment' }] },
      { height: 2.4, sill: 0.4, frame: SASH, windows: [{ at: 3.24, width: 0.7, height: 1.0 }] },
    ],
    mouldings: { courses: [{ at: 3.3, height: 0.25, colour: '#1e1e1e' }] },
    shop: { height: 3.2, frame: '#7a2a22' },
    shops: [{ from: 0.4, to: 2.8, sign: { text: 'PIZZA BOX', colour: '#c8202a', textColour: '#ffffff', weight: 'bold' }, door: { at: 1.2 } }],
  },
];

export default entries;
