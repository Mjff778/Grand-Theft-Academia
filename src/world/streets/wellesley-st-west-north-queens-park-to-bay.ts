import type { StreetEntry, WindowAt } from '../appearance/street-profile.ts';

const BRICK_74 = '#6c4b3c';
const CONCRETE_74 = '#b7af9f';
const r1 = (n: number): number => Math.round(n * 10) / 10;
const ribbon = (from: number, to: number, width: number, height: number, sill: number): WindowAt[] => {
  const n = Math.max(1, Math.floor((to - from) / 1.25));
  const step = (to - from) / n;
  return Array.from({ length: n }, (_, i) => ({ at: r1(from + step * (i + 0.5)), width, height, sill }));
};

const entries: StreetEntry[] = [
  {
    osm: 'w23436560', archetype: 'slab', front: [6.69, 22.53], note: "74 Wellesley Street West, St. Joseph's College School",
    wall: BRICK_74, roof: '#3e3c3a', trim: CONCRETE_74, glass: '#2c3236',
    bands: [{ material: 'brick', mortar: '#857566' }],
    roofShape: { shape: 'flat' },
    floors: [
      { height: 3.9, frame: '#e6e6e0', lintel: 'none', windows: [...ribbon(0.6, 13.6, 1.1, 1.4, 1.3), ...ribbon(14.4, 21.5, 1.1, 1.4, 1.3), ...ribbon(22.3, 36.9, 1.1, 1.4, 1.3), ...ribbon(44.3, 51.5, 1.1, 1.4, 1.3)] },
      { height: 3.9, frame: '#e6e6e0', lintel: 'none', windows: [...ribbon(0.6, 13.6, 1.1, 0.8, 2.0), ...ribbon(32.4, 44.3, 1.1, 0.8, 2.0), ...ribbon(45.1, 51.5, 1.1, 0.8, 2.0)] },
      { height: 3.7, frame: '#e6e6e0', lintel: 'none', windows: [...ribbon(6.7, 13.6, 1.1, 0.8, 1.9), ...ribbon(14.4, 21.5, 1.1, 0.8, 1.9), ...ribbon(22.3, 36.9, 1.1, 0.8, 1.9), ...ribbon(37.7, 44.3, 1.1, 0.8, 1.9), ...ribbon(45.1, 51.5, 1.1, 0.8, 1.9)] },
      { height: 4.4, frame: '#e6e6e0', lintel: 'none', windows: ribbon(11.5, 25.7, 1.1, 0.8, 0.8) },
    ],
    doors: [
      { at: 39.4, width: 1.3, height: 2.5, colour: '#c8c8c4', glazed: true, recess: 0.4, transom: 0.6 },
      { at: 40.8, width: 1.3, height: 2.5, colour: '#c8c8c4', glazed: true, recess: 0.4, transom: 0.6 },
      { at: 42.2, width: 1.3, height: 2.5, colour: '#c8c8c4', glazed: true, recess: 0.4, transom: 0.6 },
    ],
    entrance: { canopy: CONCRETE_74 },
    mouldings: {
      courses: [{ at: 3.6, height: 0.4, out: 0.1, colour: CONCRETE_74 }, { at: 7.7, height: 0.25, out: 0.05, colour: CONCRETE_74 }, { at: 11.5, height: 0.2, out: 0.05, colour: CONCRETE_74 }],
      pilasters: { at: [14.0, 21.9, 37.3, 44.7], width: 0.6, out: 0.1, colour: CONCRETE_74 },
      cornice: { colour: '#8a8a86', height: 0.3, out: 0.05 },
      plinth: { height: 0.5, colour: CONCRETE_74 },
    },
  },
  {
    osm: 'w61592448', archetype: 'tower', front: [4.99, 12.23], note: "62 Wellesley Street West, Queen's Park Place",
    wall: '#74402e', roof: '#3c3a38', trim: '#4a3a32', glass: '#30383e',
    bands: [
      { to: 4.6, material: 'brick', mortar: '#8a6a5a', window: { width: 2.4, height: 2.6 }, floor: 4.6, spacing: 4.6, firstSill: 0.4 },
      { material: 'brick', mortar: '#8a6a5a', window: { width: 2.6, height: 1.5 }, floor: 2.65, spacing: 4.6 },
    ],
    bays: 8,
    roofShape: { shape: 'flat' },
    doors: [{ at: 14.0, width: 2.2, height: 2.6, colour: '#2a2a2c', glazed: true, recess: 1.2 }],
    mouldings: {
      pilasters: { at: [9.2, 13.8, 23.0, 27.6], width: 1.0, out: 0.6, colour: '#6a3a2a', from: 4.6 },
      cornice: { colour: '#5a3426', height: 0.4, out: 0.15 },
    },
  },
  {
    osm: 'w248490516', archetype: 'shop-row', front: [5.13, 12.1], note: "62 Wellesley Street West, Queen's Park Place shop wing",
    wall: '#7a4230', roof: '#3a3836', trim: '#5a3428', glass: '#2e363c', material: 'brick',
    bands: [{ material: 'brick', mortar: '#8a6a5a' }],
    roofShape: { shape: 'flat' },
    shop: {
      height: 4.4, frame: '#3a2a24', mullions: { count: 3, colour: '#3a3a3a' }, riser: { height: 0.4, material: 'stone' },
      sign: { text: 'MARKETWIRE LIVE', colour: '#2f55b4', textColour: '#ffffff', weight: 'bold' },
      pilasters: '#7a4230',
    },
  },
];

export default entries;
