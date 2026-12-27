import type { StreetEntry } from '../appearance/street-profile.ts';

const entries: StreetEntry[] = [
  {
    osm: 'w204345898', archetype: 'low-rise', front: [1.8, -0.6], note: 'Huron Street, CAMH service shed',
    wall: '#8e4a36', roof: '#2c2c2e', trim: '#2c2c2e',
    bands: [{ to: 2.8, material: 'brick', mortar: '#a48c7a', window: 'none' }, { material: 'metal', colour: '#2c2c2e', window: 'none' }],
    roofShape: { shape: 'flat' },
    doors: [{ at: 1.0, width: 0.9, height: 2.1, colour: '#8a8e90', recess: 0 }],
  },
];

export default entries;
