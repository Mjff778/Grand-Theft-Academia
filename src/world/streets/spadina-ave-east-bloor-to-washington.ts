import type { StreetEntry } from '../appearance/street-profile.ts';

const dormer = (at: [number, number]) =>
  ({ type: 'dormers' as const, at: [at], width: 1.5, body: 0.4, gable: 1.0, depth: 2.5, window: { width: 0.8, height: 1.0, glass: '#2b3036' } });
const attic = (at: number) => ({ height: 3.0, sill: 0.5, windows: [{ at, width: 0.7, height: 1.1, panes: [2, 1] as [number, number], lintel: 'none' as const }] });

const entries: StreetEntry[] = [
  {
    osm: 'm13', archetype: 'low-rise', front: [-7.5, 2], note: 'south wing of 371 Bloor (orphan massing)',
    wall: '#86553f', roof: '#3d3b3a', trim: '#6a6660',
    bands: [{ material: 'brick', mortar: '#b5a796' }],
  },
  {
    osm: 'w1433584654', archetype: 'victorian-house', front: [-9.8, 2.8], note: '711 Spadina Avenue',
    wall: '#6d2e26', roof: '#403e40', trim: '#efece6',
    bands: [{ material: 'brick', mortar: '#a59486' }],
    roofShape: { shape: 'side-gable', eave: 7.2, pitch: 40, gables: [{ at: 1.9, width: 3.8, pitch: 58, depth: 4 }] },
    floors: [
      { height: 3.9, sill: 1.6, windows: [{ at: 1.3, width: 0.8, height: 1.9 }, { at: 2.5, width: 0.8, height: 1.9 }] },
      { height: 3.3, windows: [{ at: 1.9, width: 0.85, height: 1.6 }, { at: 4.35, width: 0.8, height: 1.6 }] },
      attic(1.9),
    ],
    doors: [{ at: 4.35, width: 0.95, height: 2.3, colour: '#2e2826', glazed: true, transom: 0.4, recess: 0.2 }],
    porch: { width: 5.73, depth: 2.2, posts: 2, colour: '#efece6' }, steps: 5, bargeboard: '#efece6',
    parts: [dormer([-9.0, 4.2])],
  },
  {
    osm: 'w127479397', archetype: 'victorian-house', front: [-9.4, 2.8], note: '709 Spadina Avenue',
    wall: '#6d2e26', roof: '#403e40', trim: '#efece6',
    bands: [{ material: 'brick', mortar: '#a59486' }],
    roofShape: { shape: 'side-gable', eave: 7.2, pitch: 40, gables: [{ at: 3.7, width: 3.8, pitch: 58, depth: 4 }] },
    floors: [
      { height: 3.9, sill: 1.6, windows: [{ at: 3.1, width: 0.8, height: 1.9 }, { at: 4.3, width: 0.8, height: 1.9 }] },
      { height: 3.3, windows: [{ at: 1.25, width: 0.8, height: 1.6 }, { at: 3.7, width: 0.85, height: 1.6 }] },
      attic(3.7),
    ],
    doors: [{ at: 1.25, width: 0.95, height: 2.3, colour: '#2e2826', glazed: true, transom: 0.4, recess: 0.2 }],
    porch: { width: 5.6, depth: 2.2, posts: 2, colour: '#efece6' }, steps: 5, bargeboard: '#efece6',
    parts: [dormer([-9.6, 1.2])],
  },
  {
    osm: 'w127479398', archetype: 'victorian-house', front: [-9.5, 2.5], note: '707 Spadina Avenue',
    wall: '#78322a', roof: '#3d3c3f', trim: '#f1eee8',
    bands: [{ material: 'brick', mortar: '#ad9c8e' }],
    roofShape: { shape: 'side-gable', eave: 7.2, pitch: 40, gables: [{ at: 1.9, width: 3.8, pitch: 58, depth: 4 }] },
    floors: [
      { height: 3.9, sill: 1.6, windows: [{ at: 1.3, width: 0.8, height: 1.9 }, { at: 2.5, width: 0.8, height: 1.9 }] },
      { height: 3.3, windows: [{ at: 1.3, width: 0.75, height: 1.6 }, { at: 2.5, width: 0.75, height: 1.6 }, { at: 4.85, width: 0.8, height: 1.6 }] },
      attic(1.9),
    ],
    doors: [{ at: 4.85, width: 0.95, height: 2.3, colour: '#3a2a24', glazed: true, transom: 0.4, recess: 0.2 }],
    porch: { width: 5.99, depth: 2.2, posts: 2, colour: '#f1eee8' }, steps: 5, bargeboard: '#f1eee8',
    parts: [dormer([-8.8, 3.9])],
  },
  {
    osm: 'w1433584653', archetype: 'victorian-house', front: [-9.8, 2.9], note: '705 Spadina Avenue',
    wall: '#78322a', roof: '#3d3c3f', trim: '#f1eee8',
    bands: [{ material: 'brick', mortar: '#ad9c8e' }],
    roofShape: { shape: 'side-gable', eave: 7.2, pitch: 40, gables: [{ at: 3.4, width: 3.6, pitch: 58, depth: 4 }] },
    floors: [
      { height: 3.9, sill: 1.6, windows: [{ at: 2.9, width: 0.8, height: 1.9 }, { at: 4.1, width: 0.8, height: 1.9 }] },
      { height: 3.3, windows: [{ at: 1.05, width: 0.75, height: 1.6 }, { at: 2.9, width: 0.75, height: 1.6 }, { at: 4.1, width: 0.75, height: 1.6 }] },
      attic(3.4),
    ],
    doors: [{ at: 1.05, width: 0.95, height: 2.3, colour: '#3a2a24', glazed: true, transom: 0.4, recess: 0.2 }],
    porch: { width: 5.29, depth: 2.2, posts: 2, colour: '#f1eee8' }, steps: 5, bargeboard: '#f1eee8',
    parts: [dormer([-10.0, 1.3])],
  },
  {
    osm: 'w23434610', archetype: 'victorian-house', front: [-10.1, 3.2], note: '703 Spadina Avenue',
    wall: '#e5e3dd', roof: '#3b3b3e', trim: '#4a4a4c',
    bands: [{ material: 'painted-brick', mortar: '#d2cec6' }],
    roofShape: { shape: 'hipped', eave: 8.4, pitch: 42 },
    floors: [
      { height: 3.8, sill: 1.4, windows: [{ at: 1.6, width: 0.9, height: 1.9, frame: '#f4f3ef' }] },
      { height: 3.2, windows: [{ at: 1.6, width: 0.9, height: 1.6, frame: '#f4f3ef' }, { at: 3.4, width: 0.9, height: 1.6, frame: '#f4f3ef' }] },
    ],
    doors: [{ at: 3.6, width: 1.0, height: 2.3, colour: '#2c2b2c', glazed: true, recess: 0.3 }],
    bayWindow: { floors: 3, shape: 'canted', at: 'right', width: 3.0, depth: 0.9, colour: '#e5e3dd' },
    porch: { width: 1.8, depth: 1.3, posts: 0, colour: '#2c2b2c' }, steps: 4,
  },
];

export default entries;
