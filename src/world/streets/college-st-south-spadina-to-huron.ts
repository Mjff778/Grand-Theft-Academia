import type { StreetEntry } from '../appearance/street-profile.ts';
import { lettering, textWidth } from '../profiles/kit/lettering.ts';
import { brick, disc, panels, plate, row, shopDoor } from '../profiles/kit/shop-front.ts';
import { wallFrame } from '../profiles/kit/wall-frame.ts';

const F253 = wallFrame([4.08, -12.06], [-10.32, -7.96], [0, 0]), F261 = wallFrame([0.41, -14.97], [-7.59, -12.67], [0, 0]);
const GREY = '#84878b', CHARCOAL = '#3b3c43', ALU = '#b9bab6', PURPLE = '#4a2a78', RED = '#c23a35', TEAL = '#1f9680';

export default [
  {
    osm: 'w804457413', archetype: 'shop-row', front: [-3.12, -10.01], note: '253-259 College Street',
    wall: CHARCOAL, roof: '#6d6c68', trim: '#2f3036', glass: '#5a636a',
    bands: brick(4.0, '#303137', 'painted-brick'), roofShape: { shape: 'flat' },
    floors: [{ height: 3.6, frame: '#6a5348', lintel: 'none', windows: [
      ...row([1.88, 4.57], 1.5, 1.2, { sill: 1.3, panes: [2, 1], frame: '#4a4c50' }).map((w, i) => (i ? { ...w, width: 1.05 } : w)),
      ...row([8.1, 13.4], 2.2, 1.34, { sill: 1.22, panes: [3, 2] }),
    ] }],
    shop: { height: 3.75, frame: ALU, riser: { height: 0.62, colour: ALU } },
    shops: [
      { from: 1.15, to: 5.75, height: 2.95, frame: ALU, riser: { height: 0.75, colour: '#d4d4d0' }, mullions: { count: 2 }, door: { at: 0.73, width: 1.2 } },
      { from: 6.2, to: 7.4, signHeight: 0.3, fascia: CHARCOAL, frame: '#8d9088', door: { at: 0.6, width: 0.9 } },
      { from: 7.5, to: 14.9, signHeight: 1.0, fascia: '#1c1b1d', riser: { height: 1.05, colour: '#d6d2c8' }, mullions: { count: 4 }, door: { at: 3.35, width: 1.9 } },
    ],
    parts: [
      ...panels(F253, [[0, 5.88, 2.95, 5.28], [0, 1.1, 0, 5.28], [0, 5.88, 6.52, 7.45], [0, 1.1, 5.28, 6.52], [2.66, 4.02, 5.28, 6.52], [5.12, 5.88, 5.28, 6.52]], GREY, 0.07),
      F253.slab(0, 5.88, -0.2, 0.14, 7.45, 0.2, '#6a4038'), F253.slab(5.88, 14.97, -0.2, 0.1, 8.02, 0.14, '#4c5a55'),
      ...lettering(F253, 1.55, 3.18, 0.4, 'TACO KNELL', '#e9e9e6', { bold: 0.24, t: 0.07, deep: 0.1 }),
      F253.slab(5.6, 5.8, 0, 0.75, 3.1, 1.02, '#1d1b22'), F253.slab(5.58, 5.82, 0.12, 0.7, 3.38, 0.62, PURPLE),
      ...shopDoor(F253, 1.88, 1.2, ALU), ...shopDoor(F253, 6.8, 0.9, '#8d9088'), ...shopDoor(F253, 10.85, 1.9, ALU),
      ...lettering(F253, 7.7, 3.02, 5.15 / textWidth('SHAWARMAGEDDON', 1), 'SHAWARMAGEDDON', '#d8403a', { bold: 0.26, t: 0.14, deep: 0.08 }),
      F253.slab(13.0, 14.9, 0, 0.2, 2.78, 0.95, '#e4e3de'), ...lettering(F253, 13.4, 2.98, 0.52, 'XXL', '#222122', { bold: 0.15, t: 0.2, deep: 0.06 }),
      F253.slab(10.88, 11.02, 0, 0.12, 5.55, 0.1, '#2b2b2e'), F253.slab(10.88, 11.02, 0.12, 1.25, 4.55, 0.75, '#dfddd6'), F253.slab(10.88, 11.02, 0.12, 1.25, 5.3, 0.3, RED),
      ...panels(F253, [[7.75, 8.6, 0.2, 0.98], [8.7, 9.6, 0.2, 0.98]], RED, 0.14), ...panels(F253, [[7.83, 8.52, 0.42, 0.9], [8.78, 9.52, 0.42, 0.9]], '#e3c9a4', 0.17),
      F253.slab(12.0, 14.8, 0, 0.14, 0.2, 0.8, '#b98a4a'), ...([[12.5, 0.6, 0.28, '#7f8f3c'], [13.2, 0.55, 0.3, '#a5502e'], [13.95, 0.62, 0.3, '#d4b06a'], [14.45, 0.5, 0.22, '#7f8f3c']] as const).map(([s, y, r, c]) => disc(F253, s, y, r, c, 0.1, 0.18)),
      F253.slab(5.9, 14.95, 0, 0.12, 4.02, 0.12, '#2f3036'), F253.slab(8.5, 9.35, 0, 0.16, 2.2, 0.45, '#3f6f9e'),
    ],
  },
  {
    osm: 'w1134803594', archetype: 'shop-row', front: [-3.59, -13.82], note: '261 College Street',
    wall: '#383a43', roof: '#73726d', trim: '#2c2d34', glass: '#7d8486',
    bands: brick(4.25, '#2d2e36', 'painted-brick'), roofShape: { shape: 'flat' },
    floors: [{ height: 2.4, sill: 0.45, frame: '#d2d2cc', lintel: 'none', windows: row([1.75, 6.24], 2.3, 1.3, { panes: [2, 1] }) }],
    shop: { height: 4.25, frame: '#c9c9c4', riser: { height: 0.65, colour: '#34353d' } },
    shops: [
      { from: 0.1, to: 6.85, signHeight: 1.3, sign: { text: 'COLLEGE ST MOLAR BEARS DENTAL', colour: TEAL, textColour: '#eef4f0', weight: 'bold' }, fill: '#a9b0ac', mullions: { count: 1 }, door: { at: 6.18, width: 0.85 } },
    ],
    parts: [
      F261.slab(6.85, 8.25, 0, 0.12, 2.95, 1.3, TEAL), F261.slab(6.85, 8.3, 0, 0.08, 0, 2.95, '#1f1f22'), F261.slab(7.05, 7.85, 0, 0.13, 0.05, 2.1, '#96693f'), F261.slab(7.25, 7.7, 0, 0.16, 0.7, 0.85, '#2b2523'),
      ...shopDoor(F261, 6.28, 0.85, '#c9c9c4'),
      F261.slab(0.45, 2.3, 0, 0.16, 0.72, 2.1, '#2f4a5c'), plate(F261, [[0.85, 1.75], [1.9, 1.75], [2.0, 2.2], [1.8, 2.5], [0.95, 2.5], [0.75, 2.2]], '#e6e6e0', 0.2),
      plate(F261, [[0.85, 1.76], [1.33, 1.76], [1.12, 0.95], [0.98, 0.95]], '#e6e6e0', 0.2), plate(F261, [[1.42, 1.76], [1.9, 1.76], [1.77, 0.95], [1.63, 0.95]], '#e6e6e0', 0.2),
      F261.slab(2.75, 3.5, 0, 0.16, 1.3, 0.8, '#dfe5ea'), F261.slab(2.82, 3.43, 0, 0.18, 1.36, 0.25, '#3a62a8'),
      plate(F261, [[4.0, 0.72], [5.75, 0.72], [5.75, 1.75], [4.9, 1.35]], '#4f9d45', 0.16),
      F261.slab(0, 8.32, -0.2, 0.1, 6.6, 0.24, '#2c2d34'),
      ...panels(F261, [[1.7, 2.3, 0.2, 0.42], [2.5, 3.2, 0.25, 0.5], [3.4, 4.3, 0.18, 0.45]], '#a6a3ad', 0.12),
    ],
  },
] satisfies StreetEntry[];
