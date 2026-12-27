import type { StreetEntry } from '../appearance/street-profile.ts';

const BRICK_455 = '#967650';
const PIERS_455 = [0.4, 5.08, 9.76, 14.44, 19.12, 23.8, 28.48, 33.16];
const sashes455 = PIERS_455.slice(0, -1).flatMap((p) => {
  const c = p + 2.34;
  return [c - 1.25, c, c + 1.25].map((at) => ({ at: Math.round(at * 100) / 100, width: 1.0, height: 1.7, panes: [1, 2] as [number, number] }));
});

const entries: StreetEntry[] = [
  {
    osm: 'w15401968', archetype: 'shop-row', front: [-11.9, 3.8], note: '455 Spadina Avenue',
    wall: BRICK_455, roof: '#4a4846', trim: '#e8e6e0', glass: '#2e3438',
    bands: [
      { to: 4.2, material: 'stone', colour: '#bdb5a2', mortar: '#a69e8c', window: { width: 3.9, height: 2.7 }, floor: 4.2, spacing: 4.2, firstSill: 0.6 },
      { material: 'brick', mortar: '#b8a888' },
    ],
    roofShape: { shape: 'flat' },
    floors: [
      { height: 3.0, sill: 0.8, windows: sashes455 },
      { height: 3.0, sill: 0.8, windows: sashes455 },
      { height: 3.0, sill: 0.8, windows: sashes455 },
    ],
    doors: [
      { at: 2.0, width: 0.95, height: 2.3, colour: '#2a2a2a', glazed: true, recess: 0.15 },
      { at: 10.5, width: 0.95, height: 2.3, colour: '#2a2a2a', glazed: true, recess: 0.15 },
      { at: 13.0, width: 1.8, height: 2.5, colour: '#3a3a3a', glazed: true, recess: 0.3, transom: 0.4, surround: { kind: 'pilasters', colour: '#cfc6b2' } },
      { at: 19.3, width: 0.95, height: 2.3, colour: '#d8d6d0', glazed: true, recess: 0.1 },
    ],
    mouldings: {
      courses: [{ at: 4.2, height: 0.25, out: 0.08, colour: '#c8bfa6' }],
      pilasters: { at: PIERS_455, width: 0.6, out: 0.12, colour: '#8c6c44', from: 4.2 },
      cornice: { colour: '#c8bfa6', height: 0.3, out: 0.1 },
    },
    shop: {
      height: 4.2, frame: '#2a2a2a', panes: 8, mullions: { count: 1 },
      riser: { height: 0.6, colour: '#8a8580', material: 'stone' },
    },
    parts: [
      { type: 'block', outline: [[-16.24, -11.72], [-15.04, -7.49], [-15.28, -7.42], [-16.48, -11.65]], height: 0.9, y: 3.3, colour: '#b4262a' },
      { type: 'block', outline: [[-14.5, -5.56], [-13.36, -1.52], [-13.6, -1.45], [-14.74, -5.49]], height: 0.9, y: 3.3, colour: '#a81e22' },
      { type: 'block', outline: [[-13.25, -1.13], [-12.5, 1.56], [-12.74, 1.63], [-13.49, -1.07]], height: 0.9, y: 3.3, colour: '#2e8a4a' },
      { type: 'block', outline: [[-12.39, 1.95], [-7.34, 19.85], [-7.58, 19.92], [-12.63, 2.01]], height: 0.9, y: 3.3, colour: '#efece4' },
      { type: 'block', outline: [[-12.63, 2.01], [-7.58, 19.92], [-7.63, 19.93], [-12.68, 2.03]], height: 0.12, y: 3.95, colour: '#1f7a46' },
      { type: 'block', outline: [[-12.63, 2.01], [-7.58, 19.92], [-7.63, 19.93], [-12.68, 2.03]], height: 0.12, y: 3.8, colour: '#e8762a' },
      { type: 'block', outline: [[-12.63, 2.01], [-7.58, 19.92], [-7.63, 19.93], [-12.68, 2.03]], height: 0.12, y: 3.65, colour: '#c8202a' },
    ],
  },
  {
    osm: 'w62003840', archetype: 'low-rise', front: [-11.8, 17.0], note: 'Spadina Avenue, seven-storey block north of 455',
    wall: '#7c4e40', roof: '#4c4a48', trim: '#c9b48e', glass: '#3a4448',
    bands: [{ material: 'brick', mortar: '#8e7466', window: { width: 3.6, height: 1.3 }, floor: 3.97, spacing: 4.6 }],
    roofShape: { shape: 'flat' },
    floors: [
      { height: 4.0, sill: 0.5, frame: '#c9b48e', lintel: 'none', windows: [{ at: 8.5, width: 4.4, height: 2.6, panes: [4, 1] }, { at: 13.7, width: 4.4, height: 2.6, panes: [4, 1] }] },
      ...Array.from({ length: 6 }, () => ({
        height: 3.97, sill: 1.1, frame: '#2e2e2e', lintel: 'none' as const,
        windows: [{ at: 6.7, width: 4.4, height: 1.4, panes: [4, 1] as [number, number] }, { at: 11.9, width: 4.8, height: 1.4, panes: [4, 1] as [number, number] }],
      })),
    ],
    doors: [{ at: 17.4, width: 1.8, height: 2.4, colour: '#3a3e40', glazed: true, recess: 0.2 }],
    mouldings: { pilasters: { at: [3.0], width: 0.8, out: 0.1, colour: '#c9b48e' }, cornice: { colour: '#c9b48e', height: 0.35, out: 0.05 } },
  },
  {
    osm: 'm16', archetype: 'low-rise', front: [-1.35, 0.45], note: 'Spadina Crescent, CAMH yard wall (orphan massing)',
    wall: '#8a4a38', roof: '#3e3c3a', trim: '#b8aa98',
    bands: [{ material: 'brick', mortar: '#a08a78', window: 'none' }],
    roofShape: { shape: 'flat' },
    doors: [{ at: 12.0, width: 1.2, height: 2.4, colour: '#2f5a3e', recess: 0.1 }],
  },
  {
    osm: 'w62003841', archetype: 'low-rise', front: [-10.2, -2.2], note: 'University Substation',
    wall: '#8a4a38', roof: '#3e3c3a', trim: '#b8aa98',
    bands: [{ material: 'brick', mortar: '#a08a78', window: 'none' }],
    roofShape: { shape: 'flat' },
    doors: [{ at: 4.0, width: 1.6, height: 2.6, colour: '#2f5a3e', recess: 0.1 }],
    mouldings: { cornice: { colour: '#b8aa98', height: 0.25, out: 0.05 } },
  },
];

export default entries;
