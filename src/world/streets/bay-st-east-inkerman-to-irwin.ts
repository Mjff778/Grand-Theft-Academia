import type { StreetEntry } from '../appearance/street-profile.ts';

const BRICK = '#a27a5e';
const FRAME = '#4f5a63';
const MULLION = '#9a9d9e';

const entries: StreetEntry[] = [
  {
    osm: 'w48617524', archetype: 'shop-row', front: [-34.3, 5.1], note: '1055 Bay Street',
    wall: BRICK, roof: '#58544f', trim: '#e9e7e2', glass: '#3a4752', material: 'brick',
    bands: [
      { to: 4.6, material: 'brick', mortar: '#c4b29c', window: { width: 2.4, height: 2.3 }, floor: 4.6, spacing: 3.2, firstSill: 0.7 },
      { material: 'brick', mortar: '#c4b29c', window: { width: 1.5, height: 1.45 }, floor: 2.75, spacing: 1.75, firstSill: 0.85 },
    ],
    roofShape: { shape: 'flat' },
    floors: [{
      height: 1.3, sill: 0.25,
      windows: { count: 8, width: 1.5, height: 0.75, panes: [2, 1] },
      frame: FRAME, lintel: 'none',
    }],
    mouldings: { plinth: { height: 0.25, colour: '#8f8a84' } },
    shop: {
      height: 4.3, frame: MULLION, mullions: { count: 2, colour: MULLION }, transom: 0.6,
      riser: { height: 0.3, colour: '#8f8a84' },
      sign: { text: 'BAYLINE', colour: '#f2f1ed', textColour: '#c2272d', weight: 'bold' },
      entrance: { at: 'right', recess: 0.6, glazed: true, colour: MULLION },
    },
    shops: [
      { wall: [-26.5, 10.8], from: 1.6, to: 9.5, height: 4.3, frame: MULLION, mullions: { count: 3, colour: MULLION }, fascia: '#f2f1ed' },
    ],
    parts: [
      {
        type: 'crystal', colour: '#3c4650', glass: '#2e3a44',
        corners: [9.0, 61.0].flatMap((y) => [[-22.3, -6.3], [-23.6, -7.2], [-25.3, -7.1], [-26.6, -6.0], [-26.9, -4.3], [-26.3, -2.9], [-24.6, -2.4], [-22.6, -3.4]]
          .map(([x, z]) => [x!, y, z!] as [number, number, number])),
        bands: [
          { from: [-24.45, 9.4, -7.15], to: [-24.45, 60.6, -7.15], width: 1.4 },
          { from: [-25.95, 9.4, -6.55], to: [-25.95, 60.6, -6.55], width: 1.4 },
          { from: [-26.75, 9.4, -5.15], to: [-26.75, 60.6, -5.15], width: 1.4 },
          { from: [-22.95, 9.4, -6.75], to: [-22.95, 60.6, -6.75], width: 1.3 },
        ],
      },
    ],
  },
];

export default entries;
