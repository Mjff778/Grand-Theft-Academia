import type { RoofPart } from '../appearance/profile.ts';
import type { StreetEntry, WindowAt } from '../appearance/street-profile.ts';

const r3 = (n: number): number => Math.round(n * 1000) / 1000;
interface Hole { at: number; width: number; y0: number; y1: number }
const holes = (ats: number[], width: number, height: number, sill: number): Hole[] =>
  ats.map((at) => ({ at, width: width + 0.16, y0: sill - 0.08, y1: sill + height + 0.08 }));
const slab = (
  a: [number, number], along: [number, number], out: [number, number], from: number, to: number, y0: number, y1: number, colour: string,
  open: Hole[] = [],
): RoofPart[] => {
  const p = (u: number, v: number): [number, number] => [r3(a[0] + along[0] * u + out[0] * v), r3(a[1] + along[1] * u + out[1] * v)];
  const piece = (u0: number, u1: number, v0: number, v1: number): RoofPart =>
    ({ type: 'block', outline: [p(u0, -0.04), p(u1, -0.04), p(u1, 0.025), p(u0, 0.025)], height: r3(v1 - v0), y: r3(v0), colour });
  const cuts = [...new Set([y0, y1, ...open.flatMap((h) => [h.y0, h.y1])])].filter((y) => y >= y0 && y <= y1).sort((m, n) => m - n);
  const pieces: RoofPart[] = [];
  for (let k = 0; k + 1 < cuts.length; k++) {
    const v0 = cuts[k]!, v1 = cuts[k + 1]!;
    const inBand = open.filter((h) => h.y0 < v1 - 1e-6 && h.y1 > v0 + 1e-6).sort((m, n) => m.at - n.at);
    let u = from;
    for (const h of inBand) {
      if (h.at - h.width / 2 > u) pieces.push(piece(u, h.at - h.width / 2, v0, v1));
      u = Math.max(u, h.at + h.width / 2);
    }
    if (to > u) pieces.push(piece(u, to, v0, v1));
  }
  return pieces;
};
const row = (ats: number[], width: number, height: number, head: WindowAt['head'] = undefined, extra: Partial<WindowAt> = {}): WindowAt[] =>
  ats.map((at) => ({ at, width, height, ...(head ? { head } : {}), ...extra }));

const SLATE = '#4a4a4e';

const entries: StreetEntry[] = [
  {
    osm: 'w103952540', archetype: 'shop-row', front: [11.24, 0.39], note: '570-576 Yonge Street',
    wall: '#8e4c38', roof: SLATE, trim: '#cdb47e', glass: '#2a3034', material: 'brick',
    bands: [{ material: 'brick', mortar: '#b8a68a' }],
    roofShape: { shape: 'mansard', eave: 7.6, mansard: { height: 2.6, inset: 1.0 } },
    floors: [
      { height: 3.4, sill: 0.8, windows: [...row([1.2, 3.1, 5.0, 6.9], 0.9, 1.7, 'segment'), ...row([10.2], 1.3, 1.6), ...row([12.9, 14.9], 0.8, 1.6, 'segment')] },
    ],
    mouldings: { cornice: { colour: '#3e3a36', brackets: 8 } },
    shop: {
      height: 4.2, frame: '#3a1a18', mullions: { count: 2, colour: '#2a2a2a' }, riser: { height: 0.5, material: 'stone' },
      sign: { text: 'BEYOND BROTH', colour: '#7a1f1c', textColour: '#f4f0e8', weight: 'bold' },
      pilasters: '#5a2a22',
      entrance: { at: 7.2, width: 1.0, height: 2.4, colour: '#2a2422', glazed: true, recess: 0.02 },
    },
    shops: [
      { wall: [-3.75, 9.17], from: 0.3, to: 4.3, height: 3.6, sign: { text: 'SNAPSHOT PHOTO STUDIO', colour: '#f0dc92', textColour: '#263a8c', font: 'serif' }, door: { at: 3.2 } },
      { wall: [-3.75, 9.17], from: 4.4, to: 7.8, height: 3.6, sign: { text: 'CLIPPER & CO', colour: '#1f4fb4', textColour: '#ffffff', font: 'serif', weight: 'bold' }, door: { at: 0.8 } },
      { wall: [-3.75, 9.17], from: 7.9, to: 11.0, height: 3.6, riser: { height: 0.6, colour: '#f2f2f0' }, sign: { text: 'BERRY BLISS', colour: '#f6f4f0', textColour: '#d0262a', weight: 'bold' }, door: { at: 2.4 } },
      { wall: [-3.75, 9.17], from: 11.1, to: 13.1, height: 3.6, fill: '#e9c63a', sign: { text: 'CLOUD CITY VAPE', colour: '#161616', textColour: '#f2f2f2', weight: 'bold' } },
    ],
    parts: [
      ...slab([12.46, 4.21], [-0.29, -0.957], [0.957, -0.29], 8.3, 11.75, 4.2, 7.6, '#a88a5e', holes([10.2], 1.3, 1.6, 5.0)),
      ...slab([12.46, 4.21], [-0.29, -0.957], [0.957, -0.29], 8.5, 11.6, 0.3, 3.8, '#1e1a18'),
      ...slab([12.46, 4.21], [-0.29, -0.957], [0.957, -0.29], 12.0, 15.85, 0.3, 3.8, '#3a2a24'),
      ...slab([12.46, 4.21], [-0.29, -0.957], [0.957, -0.29], 11.75, 16.05, 4.2, 7.6, '#8c8aa6', holes([12.9, 14.9], 0.8, 1.6, 5.0)),
      { type: 'dormers', at: [[8.4, -9.1]], width: 1.4, body: 0.6, gable: 1.0, depth: 2.5, colour: '#8c8aa6', window: { width: 0.7, height: 1.0 } },
    ],
  },
  {
    osm: 'w103953742', archetype: 'shop-row', front: [10.25, -3.24], note: '578 Yonge Street',
    wall: '#6f5a3e', roof: '#3c3a38', trim: '#3e342a', glass: '#2a3034', material: 'brick',
    bands: [{ material: 'brick', mortar: '#8a7a62' }],
    roofShape: { shape: 'false-front', eave: 11.6, falseFront: { height: 0.9, outline: 'curved' } },
    floors: [
      { height: 3.6, sill: 0.7, frame: '#2e2a26', windows: row([2.1, 6.1], 2.6, 1.9, undefined, { panes: [3, 1] }) },
      { height: 3.2, sill: 0.8, windows: row([1.2, 3.1, 5.1, 7.0], 0.9, 1.5) },
    ],
    mouldings: { cornice: { colour: '#3e342a', brackets: 6 }, courses: [{ at: 7.8, colour: '#3e342a' }] },
    shop: {
      height: 4.0, frame: '#2a2a2a', mullions: { count: 2, colour: '#2a2a2a' }, riser: { height: 0.4 },
      sign: { text: 'MOON BOWL', colour: '#f0f0ec', textColour: '#1a1a1a', weight: 'bold' },
      blade: { text: 'SPA', colour: '#c8282a', textColour: '#ffffff', at: 'right', width: 0.5, height: 1.0 },
      entrance: { at: 'right', width: 1.0, height: 2.4, colour: '#2a2a2a', glazed: true, recess: 0.2 },
    },
  },
  {
    osm: 'w103953738', archetype: 'shop-row', front: [11.3, -3.51], note: '580-582 Yonge Street',
    wall: '#94583e', roof: SLATE, trim: '#d0b98a', glass: '#2a3034', material: 'brick',
    bands: [{ material: 'brick', mortar: '#c2ad8a' }],
    roofShape: { shape: 'mansard', eave: 7.0, mansard: { height: 2.4, inset: 0.9 } },
    floors: [
      { height: 3.4, sill: 0.8, frame: '#e8e4dc', windows: row([0.9, 2.6, 4.6, 6.3], 0.8, 1.5, 'segment') },
    ],
    mouldings: { cornice: { colour: '#e8e4dc', brackets: 6 } },
    shop: {
      height: 3.6, frame: '#1c1c1c', mullions: { count: 1, colour: '#1c1c1c' }, riser: { height: 0.4 },
      sign: { text: 'LEAF & PEARL', colour: '#141414', textColour: '#ffffff', weight: 'bold' },
      entrance: { at: 'left', width: 0.9, height: 2.3, colour: '#2a2a2a', glazed: true, recess: 0.15 },
    },
    parts: [
      ...slab([12.4, -0.06], [-0.304, -0.953], [0.953, -0.304], 0, 3.6, 3.6, 7.0, '#b49ab2', holes([0.9, 2.6], 0.8, 1.5, 4.4)),
      { type: 'dormers', at: [[11.85, -1.78], [10.76, -5.21]], width: 1.3, body: 0.6, gable: 1.0, depth: 2.4, colour: '#ece8e0', window: { width: 0.6, height: 1.0 } },
    ],
  },
  {
    osm: 'w103953740', archetype: 'shop-row', front: [11.12, -3.2], note: '586 Yonge Street',
    wall: '#a2603e', roof: SLATE, trim: '#d8c08a', glass: '#2a3034', material: 'brick',
    bands: [{ material: 'brick', mortar: '#c8b48e' }],
    roofShape: { shape: 'mansard', eave: 7.4, mansard: { height: 2.6, inset: 0.9 } },
    floors: [{ height: 3.4, sill: 0.8, frame: '#ece8e0', windows: row([1.1, 2.9, 4.7], 0.85, 1.6, 'segment') }],
    mouldings: { cornice: { colour: '#ece8e0', brackets: 4 }, courses: [{ at: 4.1, colour: '#d8c08a' }] },
    shop: {
      height: 4.0, frame: '#6a6e72', mullions: { count: 1, colour: '#6a6e72' }, riser: { height: 0.3 },
      entrance: { at: 'left', width: 1.0, height: 2.4, colour: '#4a4440', recess: 0.25 },
    },
    parts: [
      { type: 'dormers', at: [[11.46, -2.07], [10.75, -4.37]], width: 1.2, body: 0.6, gable: 0.9, depth: 2.4, colour: '#f0ece4', window: { width: 0.6, height: 1.0 } },
    ],
  },
  {
    osm: 'w103953720', archetype: 'shop-row', front: [6.81, -2.0], note: '588 Yonge Street',
    wall: '#8a5a3e', roof: SLATE, trim: '#d2c09a', glass: '#2a3034', material: 'brick',
    bands: [{ material: 'brick', mortar: '#b8a68a' }],
    roofShape: { shape: 'mansard', eave: 8.3, mansard: { height: 2.8, inset: 1.0 } },
    floors: [{ height: 4.3, sill: 0.9, frame: '#ece8e0', windows: row([1.3, 3.1, 4.9], 0.9, 1.8, 'segment') }],
    mouldings: { cornice: { colour: '#e4dccb', brackets: 5 }, pilasters: { at: 'ends', width: 0.3, colour: '#d2c09a', from: 4.0 } },
    shop: {
      height: 4.0, frame: '#6e6a66', mullions: { count: 2, colour: '#3a3a3a' }, riser: { height: 0.5, material: 'stone' },
      sign: { text: 'CA$H 4 YA', colour: '#f2c12e', textColour: '#1a1a1a', weight: 'bold' },
      entrance: { at: 'right', width: 1.0, height: 2.4, colour: '#4a4a4a', glazed: true, recess: 0.2 },
    },
    parts: [
      { type: 'dormers', at: [[6.81, -2.0]], width: 2.4, body: 0.8, gable: 1.0, depth: 2.6, colour: '#f0ece4', window: { width: 1.6, height: 1.1 } },
    ],
  },
  {
    osm: 'w103953743', archetype: 'shop-row', front: [7.28, -2.17], note: '590-592 Yonge Street',
    wall: '#86503a', roof: '#3c3a38', trim: '#c9b48e', glass: '#2a3034', material: 'brick',
    bands: [{ material: 'brick', mortar: '#a8957a' }],
    roofShape: { shape: 'flat' },
    floors: [
      { height: 3.6, sill: 0.7, frame: '#ece8e0', windows: row([1.3, 3.6, 6.4, 8.7], 1.0, 1.9) },
      { height: 3.6, sill: 0.9, frame: '#2e2a26', windows: row([1.3, 3.6, 6.4, 8.7], 1.0, 1.7, 'round') },
    ],
    mouldings: { cornice: { colour: '#3e342a', brackets: 8 }, courses: [{ at: 7.5, height: 0.35, colour: '#c9b48e' }, { at: 10.3, height: 0.3, colour: '#c9b48e' }] },
    shop: {
      height: 4.0, frame: '#1a1a1a', mullions: { count: 2, colour: '#1a1a1a' }, riser: { height: 0.5 },
      sign: { text: 'HANOK BISTRO', colour: '#161616', textColour: '#ffffff', weight: 'bold' },
      awning: '#d0832e',
      entrance: { at: 'centre', width: 1.0, height: 2.4, colour: '#8a3a26', glazed: true, recess: 0.2 },
    },
  },
  {
    osm: 'w103953741', archetype: 'shop-row', front: [7.28, -2.2], note: '594-596 Yonge Street',
    wall: '#8a5038', roof: '#3c3a38', trim: '#cbb892', glass: '#2a3034', material: 'brick',
    bands: [{ material: 'brick', mortar: '#a8957a' }],
    roofShape: { shape: 'flat' },
    floors: [
      { height: 3.6, sill: 0.7, frame: '#ece8e0', windows: row([1.3, 3.4, 6.1, 8.4], 1.0, 1.9) },
      { height: 3.6, sill: 0.9, frame: '#ece8e0', windows: row([1.3, 3.4, 6.1, 8.4], 1.0, 1.7, 'round') },
    ],
    doors: [
      { at: 2.4, width: 1.0, height: 2.4, colour: '#2a2a2a', glazed: true, recess: 0.2 },
      { at: 9.0, width: 1.0, height: 2.9, colour: '#2a2a2a', head: 'round', recess: 0.2 },
    ],
    mouldings: { cornice: { colour: '#3e342a', brackets: 6 }, courses: [{ at: 11.0, height: 0.3, colour: '#cbb892' }] },
    shop: {
      height: 4.0, frame: '#2a2a2a', mullions: { count: 2, colour: '#3a3a3a' }, riser: { height: 0.5 },
      sign: { text: 'PETAL HOUSE', colour: '#eceae4', textColour: '#8a1c2c', font: 'serif' },
    },
    parts: slab([8.71, 2.63], [-0.289, -0.957], [0.957, -0.289], 0, 4.8, 4.0, 12.6, '#e2ded4', [...holes([1.3, 3.4], 1.0, 1.9, 4.7), ...holes([1.3, 3.4], 1.0, 1.7, 8.5)]),
  },
  {
    osm: 'w103953725', archetype: 'shop-row', front: [6.65, -2.05], note: '598-600 Yonge Street',
    wall: '#d9cca0', roof: '#3c3a38', trim: '#3c3a36', glass: '#2a3034', material: 'painted-brick',
    bands: [{ material: 'painted-brick', mortar: '#c8bb92' }],
    roofShape: { shape: 'flat' },
    floors: [
      { height: 3.4, sill: 0.8, frame: '#f2eee4', windows: row([1.0, 2.8, 4.7, 6.5], 0.8, 1.6) },
      { height: 3.4, sill: 0.8, frame: '#f2eee4', windows: row([1.0, 2.8, 4.7, 6.5], 0.8, 1.5) },
    ],
    mouldings: { cornice: { colour: '#3c3a36', brackets: 6 } },
    shop: {
      height: 4.0, frame: '#1a1a1a', mullions: { count: 1, colour: '#1a1a1a' }, riser: { height: 0.5 },
      sign: { text: 'GLOSS NAIL SPA', colour: '#1a1a1a', textColour: '#d9b45a', font: 'serif', weight: 'bold' },
      blade: { text: 'BOOKS', colour: '#7a1e28', textColour: '#f2eee4', at: 'right', width: 0.6, height: 2.6, y: 4.6 },
      entrance: { at: 'centre', width: 1.0, height: 2.4, colour: '#2a2a2a', glazed: true, recess: 0.2 },
    },
  },
  {
    osm: 'w103953733', archetype: 'shop-row', front: [10.08, -3.31], note: '602-604 Yonge Street',
    wall: '#55403a', roof: '#3a3634', trim: '#cfc6b4', glass: '#2a3034', material: 'brick',
    bands: [{ material: 'brick', mortar: '#6e5e54' }],
    roofShape: { shape: 'flat' },
    floors: [
      { height: 3.4, sill: 0.8, frame: '#ece8e0', windows: row([0.9, 2.5, 4.3, 5.9], 0.75, 1.5) },
      { height: 3.3, sill: 0.8, frame: '#ece8e0', windows: row([0.9, 2.5, 4.3, 5.9], 0.75, 1.5) },
    ],
    mouldings: { cornice: { colour: '#3a302a', brackets: 4 } },
    shop: {
      height: 3.8, frame: '#1a1a1a', mullions: { count: 1, colour: '#e8e4dc' }, riser: { height: 0.4 },
      sign: { text: 'CLOUD VAPES', colour: '#121212', textColour: '#ffffff', weight: 'bold' },
      blade: { text: 'PIERCING', colour: '#1a1a1a', textColour: '#ffffff', at: 'right', width: 0.5, height: 2.4, y: 4.6 },
      entrance: { at: 'right', width: 0.9, height: 2.3, colour: '#d8d2c4', glazed: true, recess: 0.2 },
    },
  },
  {
    osm: 'w103953732', archetype: 'shop-row', front: [8.73, -2.71], note: '606 Yonge Street',
    wall: '#a8613f', roof: '#3c3a38', trim: '#cbb894', glass: '#2a3034', material: 'brick',
    bands: [{ material: 'brick', mortar: '#b09a80' }],
    roofShape: { shape: 'flat' },
    floors: [
      { height: 3.6, sill: 0.8, frame: '#3a3a3a', windows: row([1.7, 3.4, 4.4, 6.1], 0.85, 1.7) },
      { height: 3.6, sill: 0.8, frame: '#3a3a3a', windows: row([1.7, 3.4, 4.4, 6.1], 0.85, 1.7) },
    ],
    mouldings: { cornice: { colour: '#3e3a36', brackets: 6 }, pilasters: { at: [0.2], width: 0.4, colour: '#a8613f', from: 4.4 } },
    shop: {
      height: 4.4, frame: '#8a8e94', mullions: { count: 2, colour: '#6a6e72' }, riser: { height: 0.4 },
      sign: { text: 'FOR LEASE', colour: '#1f2b5c', textColour: '#e8ecf4' },
      entrance: { at: 6.0, width: 1.6, height: 2.6, colour: '#6a6e72', glazed: true, recess: 0.2 },
    },
  },
  {
    osm: 'w103953724', archetype: 'shop-row', front: [8.85, -2.74], note: '608 Yonge Street',
    wall: '#a8613f', roof: '#3c3a38', trim: '#cbb894', glass: '#2a3034', material: 'brick',
    bands: [{ material: 'brick', mortar: '#b09a80' }],
    roofShape: { shape: 'flat' },
    floors: [
      { height: 3.6, sill: 0.8, frame: '#3a3a3a', windows: row([1.0, 2.6, 3.6, 5.3], 0.85, 1.7) },
      { height: 3.6, sill: 0.8, frame: '#3a3a3a', windows: row([1.0, 2.6, 3.6, 5.3], 0.85, 1.7) },
    ],
    mouldings: { cornice: { colour: '#3e3a36', brackets: 6 } },
    shop: {
      height: 4.4, frame: '#8a8e94', mullions: { count: 2, colour: '#6a6e72' }, riser: { height: 0.4 },
      sign: { text: 'FOR LEASE', colour: '#1f2b5c', textColour: '#e8ecf4' },
      pilasters: '#a8613f',
    },
  },
  {
    osm: 'w204338143', archetype: 'shop-row', front: [9.13, -2.27], note: '610-618 Yonge Street',
    wall: '#a0573a', roof: '#4a4440', trim: '#d6c49a', glass: '#2a3034', material: 'brick',
    bands: [{ material: 'brick', mortar: '#b8a68a' }],
    roofShape: { shape: 'flat' },
    floorsFrom: 0,
    floors: [
      { height: 4.2, sill: 0.5, frame: '#161616', lintel: 'none', windows: row([1.1, 3.1, 5.0, 8.6], 1.5, 2.6, undefined, { panes: [2, 1] }) },
      {
        height: 3.4, sill: 0.8, frame: '#2f5b3e',
        windows: [...row([1.2, 3.0], 0.9, 1.8, 'round'), { at: 6.8, width: 2.6, height: 2.2, frame: '#1a1a1a', panes: [4, 2] }, ...row([11.1, 13.5], 0.9, 1.9, 'round')],
      },
      { height: 3.2, sill: 0.8, frame: '#1a1a1a', windows: row([5.9, 7.7], 0.85, 1.5) },
      { height: 3.0, sill: 0.8, frame: '#1a1a1a', windows: row([5.9, 7.7], 0.85, 1.4) },
    ],
    mouldings: { quoins: { colour: '#d6c49a' }, courses: [{ at: 4.2, colour: '#1a1a1a' }] },
    shop: {
      height: 4.2, frame: '#161616', mullions: { count: 2, colour: '#161616' }, riser: { height: 0.5 },
      sign: { text: 'THE APRICOT', colour: '#161616', textColour: '#f4f0e8', font: 'serif', weight: 'bold' },
    },
    doors: [
      { at: 6.8, width: 1.6, height: 3.0, colour: '#1a1a1a', glazed: true, recess: 0.25, head: 'round' },
      { at: 12.4, width: 1.0, height: 2.5, colour: '#1a1a1a', glazed: true, recess: 0.2 },
    ],
    parts: [
      ...slab([11.28, 5.01], [-0.282, -0.959], [0.959, -0.282], 0, 9.4, 0, 4.2, '#161616', [...holes([1.1, 3.1, 5.0, 8.6], 1.5, 2.6, 0.5), { at: 6.8, width: 1.8, y0: 0, y1: 3.2 }]),
      ...slab([11.28, 5.01], [-0.282, -0.959], [0.959, -0.282], 4.18, 9.4, 4.2, 14.2, '#b9a06a', [...holes([6.8], 2.6, 2.2, 5.0), ...holes([5.9, 7.7], 0.85, 1.5, 8.4), ...holes([5.9, 7.7], 0.85, 1.4, 11.6)]),
      { type: 'dormers', at: [[10.7, 2.98]], width: 1.6, body: 0.6, gable: 1.0, depth: 2.4, colour: '#2f5b3e', window: { width: 0.8, height: 0.9 } },
      { type: 'dormers', at: [[7.5, -7.75]], width: 1.2, body: 0.7, gable: 0.7, depth: 2.0, colour: '#2f5b3e', window: { width: 0.6, height: 0.8 } },
    ],
  },
];

export default entries;
