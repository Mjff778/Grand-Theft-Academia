import type { StreetEntry } from '../appearance/street-profile.ts';

const entries: StreetEntry[] = [
  {
    osm: 'w240329956', archetype: 'low-rise', front: [19.02, -4.59], note: "Queen's Park station, College entrance",
    wall: '#e3e3df', roof: '#6c6c6a', trim: '#c6c7c4', glass: '#30383c', material: 'panel',
    bands: [{ material: 'panel', mortar: '#cfd0cc', window: 'none' }],
    roofShape: { shape: 'flat' },
    doors: [{ at: 6.2, width: 3.2, height: 2.5, colour: '#3c4246', glazed: true, recess: 0.3 }],
    mouldings: { cornice: { colour: '#f0f0ec', height: 0.35, out: 0.4 } },
  },
];

export default entries;
