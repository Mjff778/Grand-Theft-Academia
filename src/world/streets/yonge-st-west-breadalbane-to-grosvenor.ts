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
const dormers = (at: (u: number, o: number) => P, ats: number[], colour: string, width = 1.3, body = 1.0, gable = 0.7): RoofPart =>
  ({ type: 'dormers', at: ats.map((u) => at(u, -0.3)), width, body, gable, depth: 2.0, colour, window: { width: width - 0.55, height: 0.9, glass: '#2c3236' } });

const SLATE = '#44444c';
const FLAT_ROOF = '#3a3a3d';

const at496 = frontage([19.2, 0.19], [16.02, -10.61]);
const at514 = frontage([16.8, -0.33], [14.3, -8.85]);
const atCorner = frontage([12.27, 0.65], [9.63, -8.36]);

const entries: StreetEntry[] = [
  {
    osm: 'w156529579', archetype: 'shop-row', front: [17.61, -5.21], note: '496 Yonge Street',
    wall: '#a39d8f', roof: SLATE, trim: '#d9d2c0', glass: '#2a3034', material: 'painted-brick',
    bands: [{ to: 4.5, material: 'painted-brick', colour: '#1f55a0', window: 'none' }, { material: 'painted-brick', colour: '#a39d8f', mortar: '#a39d8f' }],
    roofShape: { shape: 'mansard', mansard: { height: 3.7, inset: 1.4 } },
    floors: [{
      height: 4.7, sill: 0.7, frame: '#d9d2c0',
      windows: row([3.0, 4.85, 6.4, 8.55, 10.0], 1.1, 2.4, 'round', { panes: [2, 3], lintel: '#d9d2c0' }),
    }],
    mouldings: { cornice: { colour: '#d9d2c0', height: 0.45, out: 0.28 }, courses: [{ at: 4.5, colour: '#d9d2c0' }], quoins: { colour: '#6b4a42' } },
    shop: { height: 4.5, frame: '#1f55a0', mullions: { count: 1, colour: '#1f55a0' }, riser: { height: 0.9 } },
    shops: [
      { from: 0.3, to: 2.3, height: 3.4, fill: '#161618', frame: '#1f55a0', door: { at: 1.0, width: 0.95, colour: '#161618' } },
      { from: 3.75, to: 5.25, height: 3.4, awning: '#6b4b3c', frame: '#1f55a0', riser: { height: 1.3, colour: '#1f55a0' } },
      { from: 5.55, to: 7.05, height: 3.4, awning: '#6b4b3c', frame: '#1f55a0', riser: { height: 1.3, colour: '#1f55a0' } },
      { from: 7.35, to: 8.55, fill: '#c4573a', frame: '#c4573a', fascia: '#c4573a' },
      { from: 8.65, to: 10.45, height: 3.1, awning: '#d8c890', frame: '#1a1a1a', riser: { height: 1.4, colour: '#c4573a' } },
      ...[0.5, 5.6, 14.5, 19.7, 24.9].map((from) => ({ wall: [12.55, 2.16] as P, from, to: from + 4.1, height: 3.4, awning: '#6b4b3c', frame: '#1f55a0', riser: { height: 0.9, colour: '#1f55a0' } })),
      { wall: [12.55, 2.16] as P, from: 10.2, to: 11.7, height: 3.2, fill: '#1f55a0', frame: '#1f55a0', door: { at: 0.75, width: 0.8, colour: '#16181c' } },
    ],
    parts: [
      dormers(at496, [5.55, 9.25], '#d9d2c0', 1.9, 1.0, 0.7),
    ],
  },
  {
    osm: 'w156529582', archetype: 'shop-row', front: [17.62, -5.21], note: '500 Yonge Street',
    wall: '#6f8794', roof: FLAT_ROOF, trim: '#3a3c40', glass: '#6f8794', material: 'glass',
    bands: [{ to: 4.4, material: 'concrete', colour: '#2b2b2e', window: 'none' }, { material: 'glass', colour: '#6f8794' }],
    roofShape: { shape: 'flat' },
    mouldings: { courses: [{ at: 4.4, colour: '#3a3c40' }, { at: 7.9, colour: '#3a3c40' }], pilasters: { at: 'ends', colour: '#3a3c40' } },
    shop: {
      height: 4.4, frame: '#1a1a1a', mullions: { count: 1, colour: '#1a1a1a' }, riser: { height: 0.5 },
      blade: { text: 'SMILE CLINIC', colour: '#e8f0f2', textColour: '#2a6a8a', at: 'left', width: 0.7, height: 2.2, y: 5.0 },
    },
    shops: [
      { from: 0.9, to: 3.0, height: 4.4, frame: '#141414', sign: { text: '500', colour: '#141414', textColour: '#d8d0c0', weight: 'bold' }, door: { at: 1.05, width: 0.95 } },
      { from: 3.1, to: 8.95, height: 4.4, frame: '#1a1a1a', sign: { text: 'VELVET HEART', colour: '#141414', textColour: '#f2f2f2', weight: 'bold' }, mullions: { count: 3, colour: '#1a1a1a' }, door: { at: 0.95, width: 0.95 } },
    ],
  },
  {
    osm: 'w156529570', archetype: 'shop-row', front: [15.62, -4.6], note: '504 Yonge Street',
    wall: '#5c5e68', roof: FLAT_ROOF, trim: '#c9c7c2', glass: '#2a3034', material: 'painted-brick',
    bands: [{ to: 4.2, material: 'painted-brick', mortar: '#5c5e68', window: 'none' }, { material: 'painted-brick', mortar: '#5c5e68' }],
    roofShape: { shape: 'flat' },
    floors: [
      { height: 3.1, sill: 0.5, frame: '#c9c7c2', windows: row([1.7, 3.8, 5.9, 8.0], 1.0, 1.7, undefined, { panes: [1, 2], lintel: '#3c3e46' }) },
      { height: 3.1, sill: 0.5, frame: '#c9c7c2', windows: row([1.7, 3.8, 5.9, 8.0], 1.0, 1.7, undefined, { panes: [1, 2], lintel: '#3c3e46' }) },
    ],
    mouldings: { cornice: { colour: '#c9c7c2', height: 0.4, out: 0.25 }, courses: [{ at: 4.2, colour: '#c9c7c2' }] },
    shop: { height: 4.2, frame: '#2a2a2a', mullions: { count: 1, colour: '#2a2a2a' }, riser: { height: 0.5 } },
    shops: [
      { from: 0.15, to: 4.9, fill: '#a8845c', frame: '#2a2a2a', fascia: '#a8845c', door: { at: 4.15, width: 0.9 } },
      { from: 5.0, to: 8.95, frame: '#1a1a1a', sign: { text: 'LUXE NAILS', colour: '#1a1a1a', textColour: '#d4b25a', weight: 'bold' }, door: { at: 0.8, width: 0.9 } },
    ],
  },
  {
    osm: 'w156529597', archetype: 'shop-row', front: [13.75, -4.77], note: '506-508 Yonge Street',
    wall: '#585b66', roof: FLAT_ROOF, trim: '#c9c7c2', glass: '#2a3034', material: 'painted-brick',
    bands: [{ to: 4.2, material: 'painted-brick', mortar: '#585b66', window: 'none' }, { material: 'painted-brick', mortar: '#585b66' }],
    roofShape: { shape: 'flat' },
    floors: [
      { height: 3.1, sill: 0.5, frame: '#c9c7c2', windows: row([1.3, 3.3, 5.3, 7.3], 1.0, 1.7, undefined, { panes: [1, 2], lintel: '#c9c7c2' }) },
      { height: 3.1, sill: 0.5, frame: '#c9c7c2', windows: row([1.3, 3.3, 5.3, 7.3], 1.0, 1.7, undefined, { panes: [1, 2], lintel: '#3c3e46' }) },
    ],
    mouldings: { cornice: { colour: '#c9c7c2', height: 0.4, out: 0.25 }, courses: [{ at: 4.2, colour: '#c9c7c2' }] },
    shop: { height: 4.2, frame: '#2a2a2a', mullions: { count: 1, colour: '#2a2a2a' }, riser: { height: 0.5 } },
    shops: [
      { from: 0.3, to: 3.1, frame: '#3a3a3a', sign: { text: 'FRUIT PARLOUR', colour: '#b39a80', textColour: '#4a6a3a', font: 'serif' } },
      { from: 3.2, to: 4.4, height: 3.2, fill: '#1c1c1e', frame: '#2a2a2a', door: { at: 0.6, width: 0.75, colour: '#161618' } },
      { from: 4.5, to: 8.85, frame: '#1d2b5c', sign: { text: 'SAFFRON GARDEN', colour: '#1d2b5c', textColour: '#d4b25a', font: 'serif' }, door: { at: 0.95, width: 0.95 } },
    ],
  },
  {
    osm: 'w156529587', archetype: 'shop-row', front: [11.9, -3.5], note: '510-512 Yonge Street',
    wall: '#8d857a', roof: FLAT_ROOF, trim: '#c8c2b6', glass: '#2a3034', material: 'painted-brick',
    bands: [{ to: 4.3, material: 'painted-brick', mortar: '#8d857a', window: 'none' }, { material: 'painted-brick', mortar: '#8d857a' }],
    roofShape: { shape: 'flat' },
    mouldings: { cornice: { colour: '#c8c2b6', height: 0.35, out: 0.2 } },
    shop: { height: 3.9, frame: '#2a2a2a', mullions: { count: 1, colour: '#2a2a2a' }, riser: { height: 0.5 } },
    shops: [
      { from: 0.2, to: 4.1, frame: '#161616', sign: { text: 'SATURN STREET EATERY', colour: '#161616', textColour: '#e8742a', weight: 'bold' }, door: { at: 0.85, width: 0.95 } },
      { from: 4.2, to: 8.8, frame: '#2a2a2a', sign: { text: 'GRILL STICK HOUSE', colour: '#c4262e', textColour: '#f6efe0', weight: 'bold' }, door: { at: 1.05, width: 0.95 } },
    ],
  },
  {
    osm: 'w156529592', archetype: 'shop-row', front: [15.55, -4.59], note: '514-516 Yonge Street',
    wall: '#3a322c', roof: SLATE, trim: '#cfc8bc', glass: '#2a3034', material: 'panel',
    bands: [{ to: 4.4, material: 'panel', colour: '#3a322c', window: 'none' }, { material: 'panel', colour: '#3a322c' }],
    roofShape: { shape: 'mansard', mansard: { height: 1.9, inset: 0.7 } },
    floors: [{ height: 3.2, sill: 0.35, frame: '#cfc8bc', windows: row([1.35, 2.3, 3.25, 5.45, 6.4, 7.35], 0.75, 1.75, undefined, { panes: [1, 2], lintel: 'none' }) }],
    mouldings: { cornice: { colour: '#cfc8bc', height: 0.35, out: 0.22 } },
    shop: { height: 4.4, frame: '#2a2a2a', mullions: { count: 1, colour: '#2a2a2a' }, riser: { height: 0.5 } },
    shops: [
      { from: 0.2, to: 4.2, frame: '#2a2a2a', sign: { text: 'BOBA BUDDY', colour: '#8fd03c', textColour: '#ffffff', weight: 'bold' }, door: { at: 3.3, width: 0.95 } },
      { from: 4.4, to: 8.7, frame: '#2a2a2a', sign: { text: 'SPOKE SERVICE', colour: '#69c9c0', textColour: '#1c2a2a', weight: 'bold' }, door: { at: 0.85, width: 0.95 } },
    ],
    parts: [dormers(at514, [2.3, 6.4], '#cfc8bc', 2.1, 0.8, 0.4)],
  },
  {
    osm: 'w156529589', archetype: 'shop-row', front: [17.93, -5.27], note: '518-520 Yonge Street',
    wall: '#5c6b73', roof: FLAT_ROOF, trim: '#c9c2b5', glass: '#5c6b73', material: 'glass',
    bands: [{ to: 4.4, material: 'stone', colour: '#c9c2b5', mortar: '#b8b0a2', window: 'none' }, { material: 'glass', colour: '#5c6b73' }],
    roofShape: { shape: 'flat' },
    mouldings: { courses: [{ at: 4.4, colour: '#c9c2b5' }, { at: 7.6, colour: '#c9c2b5' }], cornice: { colour: '#c9c2b5', height: 0.4, out: 0.25 } },
    shop: { height: 4.2, frame: '#2a2a2a', mullions: { count: 3, colour: '#2a2a2a' }, riser: { height: 0.3 } },
    shops: [
      { from: 0.7, to: 6.7, height: 4.2, frame: '#1a1a1a', fill: '#1a1a1a', sign: { text: 'IRON TEMPLE', colour: '#1f9a96', textColour: '#ffffff', weight: 'bold' } },
      { from: 6.8, to: 8.1, height: 3.0, frame: '#1a1a1a', fill: '#202226', door: { at: 0.65, width: 0.75, colour: '#16181c' } },
    ],
  },
  {
    osm: 'w156529565', archetype: 'shop-row', front: [18.64, -5.63], note: '524 Yonge Street',
    wall: '#a89f8c', roof: FLAT_ROOF, trim: '#e4ddcc', glass: '#2a3034', material: 'stucco',
    bands: [{ to: 4.2, material: 'stucco', window: 'none' }, { material: 'stucco' }],
    roofShape: { shape: 'false-front', falseFront: { height: 1.6, outline: 'curved' } },
    floors: [{ height: 3.0, sill: 0.7, frame: '#f0ece2', windows: row([2.2, 4.35, 6.5], 1.95, 1.6, undefined, { panes: [3, 2], lintel: '#e4ddcc' }) }],
    mouldings: { cornice: { colour: '#e4ddcc', height: 0.35, out: 0.22 }, courses: [{ at: 4.2, colour: '#e4ddcc' }], pilasters: { at: 'ends', colour: '#e4ddcc' } },
    shop: { height: 4.2, frame: '#2a2a2a', mullions: { count: 1, colour: '#2a2a2a' }, riser: { height: 0.5 } },
    shops: [
      { from: 1.4, to: 3.95, frame: '#2a2a2a', sign: { text: 'HOT POT BROTH', colour: '#f0ece6', textColour: '#c4262e', weight: 'bold' } },
      { from: 4.0, to: 5.05, height: 3.0, frame: '#2a2a2a', fill: '#4a4640', door: { at: 0.52, width: 0.75, colour: '#2a2a2a' } },
      { from: 5.15, to: 8.6, frame: '#2a2a2a', sign: { text: 'FOR LEASE', colour: '#f2f0ea', textColour: '#2a2a2a', weight: 'bold' } },
    ],
  },
  {
    osm: 'w156529595', archetype: 'shop-row', front: [10.95, -3.86], note: '526-528 Yonge Street',
    wall: '#bdb59f', roof: SLATE, trim: '#e4ddcb', glass: '#2a3034', material: 'painted-brick',
    bands: [{ to: 4.3, material: 'painted-brick', colour: '#bdb59f', window: 'none' }, { material: 'painted-brick', colour: '#bdb59f', mortar: '#bdb59f' }],
    roofShape: { shape: 'mansard', mansard: { height: 2.0, inset: 0.9 } },
    floors: [
      { height: 3.0, sill: 0.7, frame: '#e4ddcb', windows: row([2.2, 3.6, 6.0, 7.4], 0.85, 1.7, 'segment', { panes: [1, 2], lintel: '#e4ddcb' }) },
      { height: 2.9, sill: 0.7, frame: '#e4ddcb', windows: row([2.2, 3.6, 6.0, 7.4], 0.85, 1.7, 'segment', { panes: [1, 2], lintel: '#e4ddcb' }) },
    ],
    mouldings: { cornice: { colour: '#e4ddcb', height: 0.45, out: 0.28 }, courses: [{ at: 4.3, colour: '#e4ddcb' }, { at: 7.3, colour: '#e4ddcb' }], quoins: { colour: '#6b4a3a' } },
    shop: { height: 4.3, frame: '#2a2a2a', mullions: { count: 1, colour: '#2a2a2a' }, riser: { height: 0.5 } },
    shops: [
      { from: 0.3, to: 4.6, frame: '#2a2a2a', sign: { text: 'CRUMB', colour: '#8a7a6a', textColour: '#f6f2ea', font: 'serif' }, door: { at: 0.9, width: 0.95 } },
      { from: 4.8, to: 9.2, frame: '#161616', sign: { text: 'THE BUZZ', colour: '#161616', textColour: '#e0302a', weight: 'bold' }, door: { at: 3.4, width: 0.95 } },
      { wall: [1.77, -6.05], from: 0.6, to: 7.0, height: 3.6, frame: '#2a2a2a' },
      { wall: [1.77, -6.05], from: 9.0, to: 14.0, height: 3.6, frame: '#2a2a2a' },
    ],
    parts: [dormers(atCorner, [2.9, 6.5], '#e4ddcb', 1.2, 1.0, 0.7)],
  },
];

export default entries;
