import type { StreetEntry } from '../appearance/street-profile.ts';

const entries: StreetEntry[] = [
  {
    osm: 'w991600833', archetype: 'shop-row', front: [24.46, 12.16], note: '24 St. Nicholas Street',
    wall: '#a8a296', roof: '#5a5854', trim: '#8a857c', glass: '#3a3e40', material: 'stucco',
    bands: [{ material: 'stucco' }],
    roofShape: { shape: 'flat' },
    shop: {
      height: 4.4, frame: '#6a665e', mullions: { count: 1, colour: '#6a665e' }, riser: { height: 0.3 },
      sign: { text: 'MOONLIGHT SPA', colour: '#1a1a1a', textColour: '#d8b866', font: 'serif' },
      entrance: { at: 'right', width: 1.0, height: 2.4, colour: '#2a2a2a', glazed: true, recess: 0.4 },
    },
    mouldings: { cornice: { colour: '#8a857c', height: 0.5, out: 0.15 } },
  },
  {
    osm: 'w33822602', archetype: 'slab', front: [19.42, -6.53], note: '25 St. Nicholas Street',
    wall: '#9a5a44', roof: '#3a3836', trim: '#cdbf9e', glass: '#2c3236',
    bands: [
      { to: 3.6, material: 'brick', colour: '#c8b68a', mortar: '#b0a07a', window: 'none' },
      { material: 'brick', mortar: '#a8887a', window: { width: 1.6, height: 1.6 }, floor: 2.8, spacing: 2.4, firstSill: 1.0 },
    ],
    roofShape: { shape: 'flat' },
    doors: [{ at: 'right', width: 1.0, height: 2.2, colour: '#8a2a22', recess: 0.1 }],
    entrance: { canopy: '#7a7a76' },
    mouldings: { courses: [{ at: 3.6, height: 0.2, colour: '#cdbf9e' }] },
  },
];

export default entries;
