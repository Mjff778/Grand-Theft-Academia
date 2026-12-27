import type { RoofPart } from '../appearance/profile.ts';
import type { StreetEntry, WindowAt } from '../appearance/street-profile.ts';

type P = [number, number];
const r3 = (n: number): number => Math.round(n * 1000) / 1000;
const frontage = (a: P, b: P) => {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const along: P = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  const out: P = [-along[1], along[0]];
  return (u: number, o: number): P => [r3(a[0] + along[0] * u + out[0] * o), r3(a[1] + along[1] * u + out[1] * o)];
};
const row = (ats: number[], width: number, height: number, head: WindowAt['head'] = undefined, extra: Partial<WindowAt> = {}): WindowAt[] =>
  ats.map((at) => ({ at, width, height, ...(head ? { head } : {}), ...extra }));
const box = (at: (u: number, o: number) => P, u0: number, u1: number, o0: number, o1: number, y: number, height: number, colour: string): RoofPart =>
  ({ type: 'block', outline: [at(u0, o0), at(u1, o0), at(u1, o1), at(u0, o1)], height, y, colour });

const atImix = frontage([16.99, -9.78], [11.89, -27.08]);
const atGlassBox = frontage([20.09, 0.32], [17.89, -6.98]);
const atRow = frontage([23.58, 13.0], [13.08, -22.7]);

const PODIUM = '#2a2b2e';
const STONE = '#c9c2b2';
const MC_GREY = '#55585b';

const entries: StreetEntry[] = [
  {
    osm: 'w1103318221', archetype: 'shop-row', front: [14.44, -18.43], note: '486-494 Yonge Street (IMIX)',
    wall: PODIUM, roof: '#3c3c3e', trim: '#d6d8d8', glass: '#33404a', material: 'panel',
    bands: [
      { to: 12.5, material: 'panel', colour: PODIUM, mortar: '#202124', window: { width: 2.6, height: 5.0 }, floor: 6.2, firstSill: 0.4 },
      { material: 'glass', colour: '#3a444c', floor: 3.0 },
    ],
    floors: [{
      height: 7.3, sill: 0.3, frame: '#1a1a1c', lintel: 'none',
      windows: [{ at: 23.4, width: 6.0, height: 6.6, panes: [3, 3] }, { at: 32.7, width: 8.0, height: 6.6, frame: '#e8e8e4' }],
    }],
    shop: { height: 5.0, frame: '#1a1a1c', mullions: { count: 1, colour: '#1a1a1c' }, riser: { height: 0.3 } },
    shops: [
      { from: 19.9, to: 26.9, signHeight: 0.9, sign: { text: 'MARUGAMI UDON', colour: '#1c1c1e', textColour: '#ffffff', weight: 'bold' }, door: { at: 5.6, width: 1.0, colour: '#1a1a1c' } },
      { from: 28.2, to: 37.2, signHeight: 0.9, sign: { text: 'MARUGAMI UDON', colour: '#1c1c1e', textColour: '#ffffff', weight: 'bold' }, door: { at: 1.4, width: 1.0, colour: '#1a1a1c' } },
      { wall: [-6.26, -21.93], from: 2.0, to: 11.0, height: 4.4, frame: '#1e1e20', mullions: { count: 3, colour: '#1e1e20' }, door: { at: 7.5, colour: '#1e1e20' } },
      { wall: [-6.26, -21.93], from: 13.0, to: 16.6, height: 4.6, signHeight: 0.6, sign: { text: '1 GROSVENOR', colour: '#1e1e20', textColour: '#e8e8e4' }, door: { at: 1.8, width: 1.6, colour: '#1e1e20' } },
      { wall: [-6.26, -21.93], from: 19.4, to: 23.0, height: 4.6, signHeight: 0.6, sign: { text: '7 GROSVENOR', colour: '#1e1e20', textColour: '#e8e8e4' }, door: { at: 1.8, width: 1.6, colour: '#1e1e20' } },
    ],
    parts: [
      box(atGlassBox, 0, 10.5, -0.05, 0.1, 0, 12.0, '#8fa3aa'),
      box(atGlassBox, 0, 10.5, -0.05, 0.2, 12.0, 0.4, '#1a1a1c'),
      box(atImix, 0, 18.0, -0.2, 0.3, 12.5, 0.5, '#1a1a1c'),
    ],
  },
  {
    osm: 'w61760236', archetype: 'shop-row', front: [18.33, -4.85], note: '472-480 Yonge Street',
    wall: MC_GREY, roof: '#3a3a3c', trim: STONE, glass: '#2a3034', material: 'plain',
    bands: [
      { to: 4.6, material: 'plain', colour: MC_GREY, window: 'none' },
      { material: 'brick', colour: '#9a4a38', mortar: '#bfae9c', window: 'none' },
    ],
    floors: [
      { height: 4.2, sill: 0.8, frame: '#ece8de', lintel: STONE, windows: row([39.6, 42.2, 44.8], 1.05, 2.2, 'round', { panes: [2, 3] }) },
      { height: 3.3, sill: 0.7, frame: '#ece8de', lintel: STONE, windows: row([39.6, 42.2, 44.8], 1.05, 1.7, undefined, { panes: [2, 2] }) },
    ],
    mouldings: { pilasters: { at: [37.55, 46.7], width: 0.55, out: 0.06, colour: STONE, from: 4.6 } },
    shop: { height: 4.6, frame: '#2a2a2a', riser: { height: 0.5 } },
    shops: [
      { from: 0.2, to: 3.4, height: 5.0, signHeight: 2.2, fascia: '#c8321e', frame: '#2a2a2a', door: { at: 1.6, width: 1.1, colour: '#2a2a2a' } },
      { from: 3.6, to: 14.8, height: 5.0, signHeight: 1.5, sign: { text: "McDUNALD'S", colour: MC_GREY, textColour: '#f2f2f0', weight: 'bold' }, frame: '#3a3a3c', mullions: { count: 3 }, riser: { height: 0.9, colour: '#c8b89e', material: 'stone' } },
      { from: 15.1, to: 20.5, height: 5.0, signHeight: 1.2, sign: { text: 'BLAZE WOK KITCHEN', colour: '#161616', textColour: '#f4f0e8', weight: 'bold' }, frame: '#2a2a2a', riser: { height: 0.6, colour: '#b0302c' }, door: { at: 2.4, colour: '#2a2a2a' } },
      { from: 20.8, to: 26.0, height: 5.0, signHeight: 1.2, sign: { text: 'LANTERN LANE NOODLES', colour: '#e8efe8', textColour: '#c8282a', weight: 'bold' }, frame: '#24363c', door: { at: 3.8, colour: '#24363c' } },
      { from: 26.3, to: 31.7, height: 5.0, signHeight: 1.7, sign: { text: 'COPPER CAULDRON', colour: '#141414', textColour: '#d8b860', font: 'serif', weight: 'bold' }, frame: '#1a1a1a', fill: '#1e2024', door: { at: 1.2, colour: '#1a1a1a' } },
      { from: 32.0, to: 36.9, height: 5.0, signHeight: 1.1, sign: { text: 'DOMINUS PIZZA', colour: '#1d3c6e', textColour: '#ffffff', weight: 'bold' }, frame: '#2a2a2a', riser: { height: 0.5, colour: '#7c7e80', material: 'stone' }, door: { at: 1.0, colour: '#2a2a2a' } },
      { from: 37.3, to: 46.8, height: 4.6, signHeight: 0.8, fascia: '#4c585c', frame: '#4c585c', mullions: { count: 2, colour: '#4c585c' }, riser: { height: 0.4, colour: '#4c585c' }, door: { at: 4.4, colour: '#2c3236' } },
      { wall: [8.28, 17.55], from: 2.0, to: 9.0, height: 5.0, signHeight: 1.5, sign: { text: "McDUNALD'S", colour: MC_GREY, textColour: '#f2f2f0', weight: 'bold' }, frame: '#3a3a3c', mullions: { count: 2 } },
      { wall: [8.28, 17.55], from: 10.4, to: 12.0, height: 3.0, fill: '#3a3a3c', frame: '#3a3a3c', door: { at: 0.8, width: 1.0, colour: '#2a2a2a' } },
      { wall: [8.28, 17.55], from: 18.0, to: 22.6, height: 5.0, signHeight: 1.6, fascia: MC_GREY, frame: '#3a3a3c', riser: { height: 1.4, colour: '#c8b89e', material: 'stone' } },
      { wall: [8.28, 17.55], from: 23.0, to: 24.6, height: 5.0, signHeight: 1.6, fascia: MC_GREY, fill: '#c8321e', frame: '#3a3a3c', riser: { height: 1.4, colour: '#c8b89e', material: 'stone' } },
      { wall: [8.28, 17.55], from: 25.6, to: 29.0, height: 5.0, signHeight: 2.2, fascia: '#c8321e', frame: '#2a2a2a' },
    ],
    parts: [
      box(atRow, 37.2, 47.0, -0.05, 0.4, 12.1, 0.6, '#8a4232'),
    ],
  },
];

export default entries;
