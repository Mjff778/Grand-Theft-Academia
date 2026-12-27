import type { StreetEntry } from '../appearance/street-profile.ts';

const entries: StreetEntry[] = [
  {
    osm: 'w103953727', archetype: 'slab', front: [-13.12, 4.85], note: '9 St. Nicholas Street',
    wall: '#8e5440', roof: '#3a3836', trim: '#c8b89a', glass: '#2a3034',
    bands: [{ material: 'brick', mortar: '#a88a76', window: { width: 1.3, height: 1.8, head: 'segment' }, floor: 3.0, spacing: 2.6, firstSill: 1.0 }],
    bays: 4,
    roofShape: { shape: 'flat' },
    doors: [{ at: 5.3, width: 1.8, height: 2.6, colour: '#1a1a1a', glazed: true, recess: 0.8, sidelights: 0.6 }],
    entrance: { canopy: '#c8a038' },
    mouldings: { pilasters: { at: [4.1, 6.5], width: 0.6, out: 0.5, colour: '#c8a038', to: 9.0 }, cornice: { colour: '#7a4636', height: 0.4, out: 0.1 } },
  },
];

export default entries;
