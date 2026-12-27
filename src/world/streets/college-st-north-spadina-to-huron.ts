import type { StreetEntry } from '../appearance/street-profile.ts';

const CONCRETE_250 = '#b0a998';
const FINS_250 = Array.from({ length: 29 }, (_, i) => Math.round((i * 52.8 / 28) * 100) / 100);

const entries: StreetEntry[] = [
  {
    osm: 'w731138650', archetype: 'victorian-house', front: [5.8, 10.9], note: '252 College Street',
    wall: '#8e8a84', roof: '#3a3a3c', trim: '#e8e6e0', glass: '#2c3034',
    bands: [{ material: 'stucco' }],
    roofShape: { shape: 'hipped', eave: 6.3, pitch: 40, gables: [{ at: 2.1, width: 4.0, pitch: 60, fill: 'stucco', colour: '#8e8a84' }] },
    floors: [
      { height: 3.3, windows: [{ at: 2.1, width: 1.1, height: 1.9, panes: [2, 2] }] },
      { height: 3.0, windows: [{ at: 1.55, width: 0.8, height: 1.7, panes: [1, 2] }, { at: 2.65, width: 0.8, height: 1.7, panes: [1, 2] }] },
      { height: 2.6, sill: 0.5, windows: [{ at: 2.1, width: 0.5, height: 0.8, head: 'pointed' }] },
    ],
    doors: [{ at: 5.6, width: 0.95, height: 2.2, colour: '#4a3428', panels: 3, transom: 0.35, recess: 0.2 }],
    porch: { width: 3.2, depth: 2.0, posts: 2, colour: '#8a5a3a' }, steps: 5, bargeboard: '#e8e6e0',
    parts: [{ type: 'chimney', at: [[5.2, 2.5]], width: 0.8, depth: 0.7, height: 2.5 }],
  },
  {
    osm: 'w12872384', archetype: 'tower', front: [11.4, 27.7], note: '250 College Street, CAMH',
    wall: CONCRETE_250, roof: '#5a5854', trim: '#c2bcae', glass: '#2a3034',
    bands: [
      { to: 8.6, material: 'concrete', window: { width: 1.5, height: 6.6 }, floor: 8.6, spacing: 3.77, firstSill: 0.6 },
      { to: 45.6, material: 'concrete', window: { width: 0.9, height: 1.9 }, floor: 3.08, spacing: 1.886 },
      { material: 'panel', mortar: '#9a9486', window: 'none' },
    ],
    roofShape: { shape: 'flat' },
    mouldings: {
      courses: [{ at: 8.6, height: 0.6, out: 0.35, colour: CONCRETE_250 }],
      pilasters: { at: FINS_250, width: 0.3, out: 0.45, colour: '#bab3a2', from: 9.2 },
      cornice: { colour: '#bab3a2', height: 0.3, out: 0.1 },
    },
  },
];

export default entries;
