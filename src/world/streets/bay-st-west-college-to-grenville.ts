import type { StreetEntry } from '../appearance/street-profile.ts';

const STONE = '#bcb3a0';
const GRANITE = '#4b4c4e';
const FRAME = '#35383a';
const BANK = { text: 'ALTERNO SAVINGS', colour: '#f1f0ec', textColour: '#e3762b', weight: 'bold' } as const;

const ribbons = {
  height: 3.4, sill: 0.8, frame: FRAME, lintel: 'none' as const,
  windows: [
    { at: 13.4, width: 22.2, height: 1.9, panes: [15, 1] as [number, number] },
    { at: 29.2, width: 4.0, height: 1.9, panes: [3, 1] as [number, number] },
    { at: 46.6, width: 22.2, height: 1.9, panes: [15, 1] as [number, number] },
  ],
};

const entries: StreetEntry[] = [
  {
    osm: 'w61760169', archetype: 'shop-row', front: [19.4, 7.0], note: '800 Bay Street',
    wall: STONE, roof: '#6e6c68', trim: '#d2cab8', glass: '#3a4650', material: 'stone',
    bands: [
      { to: 5.2, material: 'stone', colour: GRANITE, mortar: '#3c3d3f', window: 'none' },
      { material: 'stone', colour: STONE, mortar: '#a89f8c', window: { width: 1.46, height: 1.9 }, floor: 3.4, spacing: 1.5, firstSill: 0.8 },
    ],
    roofShape: { shape: 'flat' },
    floors: [ribbons, ribbons, ribbons, ribbons],
    mouldings: { courses: [{ at: 5.0, height: 0.25, out: 0.1, colour: '#3e3f41' }] },
    shop: { height: 5.2, frame: FRAME, mullions: { count: 1, colour: FRAME }, riser: { height: 0.4, material: 'stone', colour: GRANITE } },
    shops: [
      { from: 0.4, to: 24.6, sign: BANK, mullions: { count: 2 }, door: { at: 3.0 } },
      { from: 25.0, to: 34.8, mullions: { count: 3 }, fascia: '#2e3033', door: { at: 4.9, width: 2.0, height: 2.6 } },
      { from: 35.2, to: 38.7, fascia: '#d9592a' },
      { from: 39.1, to: 51.0, sign: { text: 'TAVOLO ROSSO', colour: '#d9592a', textColour: '#f6efe6', font: 'serif' }, door: { at: 2.0, colour: '#9a2a22' } },
      { from: 51.2, to: 57.6, sign: { text: 'INZ MARKET', colour: '#c8262c', textColour: '#ffffff', font: 'serif', weight: 'bold' }, door: { at: 2.4 } },
      { wall: [-7.7, -28.4], from: 0.6, to: 5.8 },
      { wall: [-7.7, -28.4], from: 6.0, to: 9.6, sign: { text: 'MANE MIRROR', colour: '#d9a72e', textColour: '#2a2420', font: 'serif' }, door: { at: 2.6 } },
      { wall: [-7.7, -28.4], from: 9.8, to: 11.8, door: { at: 1.0 } },
      { wall: [-7.7, -28.4], from: 13.2, to: 18.4, height: 4.2, fill: '#d8d4c8', frame: GRANITE },
      { wall: [7.5, 29.6], from: 1.9, to: 17.5, sign: BANK, mullions: { count: 2 }, door: { at: 7.0 } },
      { wall: [7.5, 29.6], from: 17.7, to: 32.6, fascia: '#f1f0ec', mullions: { count: 2 } },
    ],
  },
];

export default entries;
