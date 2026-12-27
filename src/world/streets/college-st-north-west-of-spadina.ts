import type { RoofPart } from '../appearance/profile.ts';
import type { FloorSpec, StreetEntry } from '../appearance/street-profile.ts';
import { lettering } from '../profiles/kit/lettering.ts';
import { archRing, brick, disc, mural, panels, row, shopDoor, teeth } from '../profiles/kit/shop-front.ts';
import { wallFrame, type WallFrame } from '../profiles/kit/wall-frame.ts';

const F282 = wallFrame([0.6, 12.33], [6.5, 10.73], [0, 0]), F280 = wallFrame([0.08, 12.54], [7.08, 10.54], [0, 0]);
const EAST = wallFrame([7.08, 10.54], [1.88, -8.26], [0, 0]);
const CREAM = '#b3a89b', CREAM_TRIM = '#a4998c', WHITE = '#cfcdc6', BEIGE = '#a8a298', COPPER = '#3f6070', SASH = '#25292a', RAW = '#8a4f3c';

const floors = (ats: number[]): FloorSpec[] => [
  { height: 3.65, sill: 0.9, frame: SASH, lintel: 'none', windows: row(ats, 0.98, 1.95, { panes: [1, 2] }) },
  { height: 4.0, sill: 0.8, frame: SASH, lintel: 'none', windows: row(ats, 0.96, 1.8, { head: 'round', panes: [1, 2] }) },
];
const COURSES = { courses: [{ at: 7.36, height: 0.13, out: 0.09, colour: CREAM_TRIM }, { at: 11.2, height: 0.12, out: 0.12, colour: CREAM_TRIM }] };
const front = (f: WallFrame, ats: number[]): RoofPart[] => [
  ...ats.flatMap((s) => [
    ...archRing(f, s, 9.52, 0.78, 0.78, 0.24, CREAM_TRIM, 6, 0.09),
    ...[-0.66, 0.66].map((d) => f.slab(s + d - 0.12, s + d + 0.12, 0, 0.09, 4.5, 5.02, CREAM_TRIM)), f.slab(s - 0.6, s + 0.6, 0, 0.13, 8.06, 0.12, CREAM_TRIM), f.slab(s - 0.6, s + 0.6, 0, 0.13, 4.52, 0.12, CREAM_TRIM),
  ]),
  f.slab(0, f.length, 0, 0.18, 3.75, 0.28, WHITE), f.slab(0, f.length, 0, 0.34, 4.03, 0.14, WHITE), f.slab(0, f.length, 0, 0.14, 4.17, 0.2, WHITE),
  ...teeth(f, 0.35, f.length - 0.35, 11.6, 0.14, 0.13, 0.14, 0.3, CREAM_TRIM), f.slab(0, f.length, -0.3, 0.2, 11.74, 0.18, CREAM_TRIM), f.slab(0, f.length, -0.35, 0.36, 11.92, 0.38, COPPER),
];
const consoleAt = (f: WallFrame, s: number): RoofPart[] => [f.slab(s, s + 0.36, 0, 0.3, 10.75, 1.4, WHITE), f.slab(s - 0.02, s + 0.38, 0, 0.42, 11.75, 0.65, WHITE), f.slab(s + 0.02, s + 0.34, 0, 0.36, 10.62, 0.16, '#b9a46a')];
const bicycle = (f: WallFrame, s: number, y: number, k: number, colour: string): RoofPart[] => [
  ...[0, 1.05 * k].flatMap((d) => [disc(f, s + d, y, 0.34 * k, colour, 0.14, 0.2), disc(f, s + d, y, 0.24 * k, '#6b9c3a', 0.16, 0.21)]),
  f.slab(s, s + 0.55 * k, 0.16, 0.22, y - 0.02, 0.06, colour), f.slab(s + 0.25 * k, s + 0.9 * k, 0.16, 0.22, y + 0.42 * k, 0.06, colour), f.slab(s + 0.5 * k, s + 0.57 * k, 0.16, 0.22, y, 0.5 * k, colour),
];

export default [
  {
    osm: 'w435734466', archetype: 'shop-row', front: [3.55, 11.53], note: '282 College Street',
    wall: CREAM, roof: '#6b6a66', trim: CREAM_TRIM, glass: '#53605f',
    bands: brick(3.75, '#978c80', 'painted-brick'), roofShape: { shape: 'flat' },
    floors: floors([2.0, 4.35]), mouldings: COURSES,
    shop: { height: 3.75, frame: WHITE, riser: { height: 0.62, colour: '#c3c1ba' } },
    shops: [
      { from: 0.75, to: 1.72, signHeight: 1.0, fascia: BEIGE, door: { at: 0.48, width: 0.72 } },
      { from: 1.85, to: 5.62, signHeight: 0.98, fascia: '#6b9c3a', riser: { height: 0.2 }, mullions: { count: 1 } },
    ],
    parts: [
      ...front(F282, [2.0, 4.35]), ...consoleAt(F282, 0.03), ...panels(F282, [[0, 1.85, 2.76, 3.76], [5.62, 6.1, 2.76, 3.76]], BEIGE, 0.12), F282.slab(0, 0.3, 0, 0.12, 0, 2.76, BEIGE), F282.slab(0.3, 0.72, 0, 0.1, 0, 2.76, RAW),
      F282.slab(5.65, 6.1, 0, 0.13, 0, 2.76, WHITE), F282.slab(5.75, 6.08, 0, 0.15, 1.45, 1.3, '#6b9c3a'), F282.slab(1.95, 5.5, 0, 0.12, 0.2, 0.42, '#3b3f3e'), F282.slab(2.3, 3.5, 0, 0.14, 0.25, 0.28, '#b9b79f'), F282.slab(4.2, 5.3, 0, 0.14, 0.25, 0.28, '#b9b79f'),
      ...bicycle(F282, 2.3, 3.12, 0.62, '#eef1ea'), ...lettering(F282, 3.5, 3.1, 0.46, 'JOLTIN', '#eef1ea', { bold: 0.24, t: 0.14, deep: 0.06 }), F282.slab(3.5, 5.4, 0, 0.17, 2.9, 0.09, '#dfe6d6'),
      ...shopDoor(F282, 1.23, 0.72, '#8f8b7c'), ...[[3.0, 4.75, 0.2], [0.35, 5.2, 0.16], [5.3, 8.0, 0.14], [1.2, 11.35, 0.16]].map(([s, y, r]) => F282.slab(s!, s! + r!, 0, 0.066, y!, r! * 0.7, RAW)),
    ],
  },
  {
    osm: 'w435734467', archetype: 'shop-row', front: [3.58, 11.54], note: '280 College Street',
    wall: CREAM, roof: '#6b6a66', trim: CREAM_TRIM, glass: '#53605f',
    bands: brick(3.75, '#978c80', 'painted-brick'), roofShape: { shape: 'flat' },
    floors: floors([0.76, 3.05, 5.3]), mouldings: COURSES,
    shop: { height: 3.75, frame: WHITE, riser: { height: 0.2, colour: '#c3c1ba' } },
    shops: [
      { from: 0.4, to: 3.72, signHeight: 0.98, sign: { text: 'SPOKES PEOPLE', colour: '#d5d2c0', textColour: '#202321', weight: 'bold' }, fill: '#33565c', mullions: { count: 1 } },
      { from: 3.95, to: 5.0, signHeight: 1.0, fascia: BEIGE, door: { at: 0.53, width: 0.78 } },
      { from: 5.22, to: 6.35, signHeight: 1.0, fascia: BEIGE, door: { at: 0.57, width: 0.86 } },
    ],
    parts: [
      ...front(F280, [0.76, 3.05, 5.3]), ...consoleAt(F280, 6.86), ...panels(F280, [[0, 0.4, 2.76, 3.76], [3.72, 7.28, 2.76, 3.76]], BEIGE, 0.12), F280.slab(0, 0.38, 0, 0.13, 0, 2.76, WHITE), F280.slab(3.74, 3.94, 0, 0.13, 0, 2.76, WHITE), F280.slab(5.02, 5.2, 0, 0.13, 0, 2.76, WHITE), F280.slab(6.37, 6.6, 0, 0.13, 0, 2.76, WHITE),
      F280.slab(6.6, 6.98, 0, 0.1, 0, 2.76, RAW), ...[0.75, 1.15, 1.55].map((y) => F280.slab(6.62, 6.9, 0, 0.2, y, 0.33, '#a9a79d')),
      ...panels(F280, [[0.5, 2.0, 0.22, 2.5]], '#93303f', 0.14), ...panels(F280, [[1.0, 1.55, 0.45, 1.35], [2.15, 2.65, 0.3, 1.2], [2.2, 3.35, 1.2, 1.9]], '#c9ccc8', 0.17), F280.slab(2.1, 3.35, 0, 0.18, 1.9, 0.55, '#b8412f'), disc(F280, 1.25, 1.95, 0.4, '#a94a58', 0.1, 0.17),
      ...shopDoor(F280, 4.48, 0.82, WHITE), F280.slab(4.14, 4.82, 0, 0.12, 0.25, 1.75, '#a32a3a'), ...shopDoor(F280, 5.79, 0.86, WHITE),
      ...[[4.2, 4.7, 0.2], [2.0, 5.3, 0.2], [6.6, 5.0, 0.22], [6.3, 10.4, 0.2], [2.1, 6.0, 0.14], [4.4, 11.3, 0.14]].map(([s, y, r]) => F280.slab(s!, s! + r!, 0, 0.066, y!, r! * 0.7, RAW)),
      ...mural(EAST, 0.4, 18.8, 5.8, '#3f5f80', ['#4f86b5', '#7d5a9a', '#dfe5e8', '#c25a6d', '#e0c04a', '#3f9c9a', '#d98a3f']),
    ],
  },
] satisfies StreetEntry[];
