import type { StreetEntry } from '../appearance/street-profile.ts';

const CONCRETE_33 = '#a89f8c';
const FINS_33 = Array.from({ length: 23 }, (_, i) => Math.round((i * 43.9 / 22) * 100) / 100);

const entries: StreetEntry[] = [
  {
    osm: 'r3113', archetype: 'slab', front: [-5.8, -29.9], note: '33 Ursula Franklin Street, CAMH',
    wall: CONCRETE_33, roof: '#4e4c48', trim: CONCRETE_33, glass: '#2a2e30',
    bands: [{ to: 3.3, material: 'brick', colour: '#7e4c3c', mortar: '#9a8878' }, { material: 'concrete' }],
    roofShape: { shape: 'flat' },
    floors: [
      { height: 3.3, sill: 0.4, frame: '#3a3632', lintel: 'none', windows: { count: 14, width: 2.0, height: 2.2 } },
      { height: 3.7, sill: 0.5, frame: '#2e2e2e', lintel: 'none', windows: { count: 10, width: 3.6, height: 2.7, panes: [3, 1] } },
      { height: 3.6, sill: 1.0, frame: '#2e2e2e', lintel: 'none', windows: { count: 22, width: 1.2, height: 1.5 } },
      { height: 3.6, sill: 1.0, frame: '#2e2e2e', lintel: 'none', windows: { count: 22, width: 1.2, height: 1.5 } },
    ],
    doors: [],
    mouldings: {
      courses: [{ at: 3.0, height: 0.5, out: 0.6 }, { at: 6.8, height: 0.5, out: 0.4 }, { at: 10.4, height: 0.4, out: 0.4 }],
      pilasters: { at: FINS_33, width: 0.3, out: 0.5, from: 7.0, to: 14.2 },
      cornice: { height: 1.6, out: 0.3 },
    },
  },
  {
    osm: 'm17', archetype: 'low-rise', front: [-2.9, -1.75], note: '33 Ursula Franklin Street, terrace edge (orphan massing)',
    wall: CONCRETE_33, roof: '#5a5650', trim: CONCRETE_33,
    bands: [{ material: 'concrete', window: 'none' }],
    roofShape: { shape: 'flat' },
    doors: [],
    mouldings: { cornice: { height: 0.4, out: 0.15 } },
  },
];

export default entries;
