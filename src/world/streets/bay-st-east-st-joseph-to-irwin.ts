import type { StreetEntry } from '../appearance/street-profile.ts';

const PODIUM = '#a2876c';
const STONE = '#cbc3b2';
const FRAME = '#5c5a56';

const entries: StreetEntry[] = [
  {
    osm: 'w204319252', archetype: 'shop-row', front: [-20, 24.5], note: '1033 Bay Street',
    wall: '#a3664b', roof: '#4a4744', trim: '#d6d4cf', glass: '#34404a', material: 'brick',
    bands: [
      { to: 4.6, material: 'brick', colour: PODIUM, mortar: '#c4b49c', window: 'none' },
      { to: 14.1, material: 'brick', colour: PODIUM, mortar: '#c4b49c', window: { width: 2.3, height: 1.9 }, floor: 4.5, spacing: 2.85, firstSill: 1.3 },
      { material: 'brick', mortar: '#c09a84', window: { width: 1.6, height: 1.6 }, floor: 2.75, spacing: 2.1, firstSill: 0.9 },
    ],
    roofShape: { shape: 'flat' },
    floors: [0, 1].map(() => ({
      height: 4.5, sill: 1.1,
      windows: Array.from({ length: 9 }, (_, i) => ({ at: 1.5 + i * 2.8, width: 2.3, height: 1.9, panes: [2, 1] as [number, number] })),
      frame: '#8a8884', lintel: 'none' as const,
    })),
    mouldings: {
      courses: [{ at: 4.6, height: 0.35, out: 0.08, colour: STONE }, { at: 13.6, height: 0.5, out: 0.12, colour: STONE }],
      plinth: { height: 0.4, colour: STONE },
    },
    shop: { height: 4.6, frame: FRAME, mullions: { count: 1, colour: FRAME }, riser: { height: 0.4, material: 'stone', colour: STONE } },
    shops: [
      { from: 0.5, to: 7.8, sign: { text: 'LOTUS BAY SPA', colour: '#ebe8e1', textColour: '#2a2826', font: 'serif' }, door: { at: 6.3 } },
      { from: 8.1, to: 14.2, sign: { text: 'HAIR QUARTER', colour: '#252525', textColour: '#f0f0ee', weight: 'bold' }, door: { at: 1.0 } },
      { from: 14.6, to: 20.0, sign: { text: '6-TWELVE', colour: '#f4f4f0', textColour: '#1f7a3a', weight: 'bold' }, awning: '#e2631f' },
      { from: 20.2, to: 25.6, sign: { text: '6-TWELVE', colour: '#f4f4f0', textColour: '#1f7a3a', weight: 'bold' }, awning: '#e2631f', door: { at: 0.9 } },
      { from: 26.0, to: 28.3, height: 13.4, mullions: { count: 2, colour: FRAME }, frame: FRAME, riser: { height: 0.4 } },
      { wall: [-8.1, -28.5], from: 0.3, to: 6.7, sign: { text: 'SPUD STOP', colour: '#1b1b1b', textColour: '#f1c232', weight: 'bold' }, door: { at: 1.2 } },
      { wall: [-7.1, -21.2], from: 0.3, to: 7.5, sign: { text: 'LA LUXE', colour: '#1c1c1c', textColour: '#e6d9bd', font: 'serif' }, door: { at: 5.8 } },
      { wall: [-7.3, -14.4], from: 0.3, to: 5.6, height: 8.4, mullions: { count: 3, colour: '#2e3236' }, frame: '#2e3236', door: { at: 2.65, width: 2.0, height: 2.6 } },
      { wall: [-9, -8], from: 0.3, to: 7.2, sign: { text: 'CORNER SOCIAL', colour: '#202020', textColour: '#ffffff', weight: 'bold' }, door: { at: 1.0 } },
      { wall: [-12.2, -1.5], from: 0.3, to: 6.8, fascia: '#3a3a3a' },
      { wall: [-16.1, 3.9], from: 0.3, to: 6.0, fascia: '#3a3a3a' },
      { wall: [-10.1, 36.3], from: 0.3, to: 5.4 },
      { wall: [-10.1, 36.3], from: 5.8, to: 11.1, sign: { text: 'GREEN HOUR', colour: '#1e3b2c', textColour: '#e9f0e6', weight: 'bold' }, door: { at: 4.2 } },
    ],
  },
];

export default entries;
