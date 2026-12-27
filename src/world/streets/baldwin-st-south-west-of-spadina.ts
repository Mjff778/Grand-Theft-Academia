import type { RoofPart } from '../appearance/profile.ts';
import type { StreetEntry } from '../appearance/street-profile.ts';
import { brick, disc, mural, panels, plate, shopDoor } from '../profiles/kit/shop-front.ts';
import { lettering, textWidth } from '../profiles/kit/lettering.ts';
import { wallFrame } from '../profiles/kit/wall-frame.ts';

const EAST = wallFrame([4.03, -8.82], [-2.69, -6.88], [0, 0]), SHOP = wallFrame([-2.89, -7.55], [-7.98, -6.09], [0, 0]), WEST = wallFrame([-2.26, -5.34], [-7.35, -3.87], [0, 0]), GABLE = wallFrame([6.8, 0.79], [4.03, -8.82], [0, 0]);
const RED = '#682d28', BLACK = '#232325', SHINGLE = '#3c3d40', BLOCK = '#c3c2bb', BROWN = '#5f4838', DECK = '#77695a', PANE = '#3d474d', BEIGE = '#a89d8b';
const EAVE = 5.75, RIDGE = 9.2;

export default [
  {
    osm: 'w804618079', archetype: 'shop-row', front: [0.67, -7.85], note: '142-146 Baldwin Street',
    wall: RED, roof: SHINGLE, trim: BLACK, glass: PANE,
    bands: brick(3.1, '#51241f', 'painted-brick'), roofShape: { shape: 'flat' },
    floors: [{ height: 2.6, sill: 0.45, frame: BLACK, lintel: BLACK, windows: [{ at: 1.7, width: 0.85, height: 1.65, head: 'segment', panes: [1, 2] }, { at: 5.35, width: 0.85, height: 1.65, head: 'segment', panes: [1, 2] }] }],
    shop: { height: 2.85, frame: BLACK, riser: { height: 1.15, colour: BLOCK, material: 'rough-stone' } },
    shops: [
      { from: 1.0, to: 3.3, height: 2.8 },
      { from: 4.55, to: 6.45, height: 2.45, riser: { height: 0.62, colour: BLACK }, door: { at: 0.95, width: 1.3, height: 2.15 } },
      { wall: [-5.43, -6.82], from: 1.3, to: 4.85, height: 3.0, signHeight: 0.55, fascia: BROWN, riser: { height: 0.62, colour: BROWN, material: 'brick' }, mullions: { count: 2 }, door: { at: 2.8, width: 1.0 } },
    ],
    parts: [
      ...([[0, 1.0, 0, 2.85], [3.3, 4.55, 0, 2.85], [6.45, 7.0, 0, 2.85], [4.55, 6.45, 2.45, 2.85]] as const).map(([a, b, y0, y1]): RoofPart => ({ type: 'wallCourse', path: [EAST.at(a, 0.08), EAST.at(b, 0.08)], y: y0, height: y1 - y0, depth: 0.1, surface: 'rough-stone', mortar: '#a9a8a2', colour: BLOCK })),
      EAST.slab(0, 7.0, 0, 0.12, 2.85, 0.27, BLACK), ...shopDoor(EAST, 5.5, 1.3, BLACK, 2.15), EAST.slab(-0.45, 0.35, 0, 0.55, 0, 2.55, BLACK), EAST.slab(0.35, 4.2, 0.5, 0.58, 0, 0.95, BLACK), ...[0.2, 0.42, 0.64].map((y) => EAST.slab(0.35, 4.2, 0.58, 0.6, y, 0.03, '#3a3a3c')),
      EAST.slab(3.78, 3.86, 0.05, 0.85, 2.72, 0.05, BLACK), EAST.slab(3.72, 3.92, 0.25, 0.85, 2.1, 0.6, '#c9c8c2'), EAST.slab(3.7, 3.94, 0.35, 0.75, 2.32, 0.18, '#a5603a'), EAST.slab(1.35, 2.95, 0, 0.1, 1.95, 0.5, '#23282a'), ...lettering(EAST, 1.44, 2.05, 0.27, 'BUNGEE', '#c98a4a', { bold: 0.26, t: 0.1, deep: 0.05 }),
      { type: 'crystal', colour: RED, corners: [0.02, 6.98].flatMap((s) => [EAST.at3(s, 0, EAVE), EAST.at3(s, -5, RIDGE), EAST.at3(s, -10, EAVE)]) },
      ...([[0.45, -5.05], [-10.45, -4.95]] as const).map(([t0, t1]): RoofPart => ({ type: 'crystal', colour: SHINGLE, corners: [-0.35, 7.1].flatMap((s) => [EAST.at3(s, t0, EAVE - 0.28), EAST.at3(s, t0, EAVE - 0.08), EAST.at3(s, t1, RIDGE + 0.02), EAST.at3(s, t1, RIDGE + 0.22)]) })),
      { type: 'crystal', colour: '#4a4d52', corners: [2.0, 5.0].flatMap((s) => [EAST.at3(s, -1.3, 6.5), EAST.at3(s, -1.3, 8.0), EAST.at3(s, -4.6, 8.9), EAST.at3(s, -4.6, 6.5)]) }, { type: 'crystal', colour: '#34363a', corners: [1.8, 5.2].flatMap((s) => [EAST.at3(s, -1.0, 7.95), EAST.at3(s, -1.0, 8.08), EAST.at3(s, -4.8, 9.0), EAST.at3(s, -4.8, 9.14)]) },
      { type: 'stripWindows', colour: '#6d7073', glass: PANE, windows: [{ left: EAST.at(2.25, -1.28), right: EAST.at(4.75, -1.28), y: 7.0, height: 0.85, lights: [1, 1, 1] }] },
      GABLE.slab(6.6, 7.6, 0, 0.45, 0, 9.4, '#5e2d28'), GABLE.slab(6.5, 7.7, -0.5, 0.5, 9.4, 0.2, '#8a8278'), GABLE.slab(6.85, 7.35, -0.2, 0.25, 9.6, 0.35, '#8a5a44'),
      GABLE.window(1.4, 3.6, 0.85, 1.35, '#8f938c', PANE), GABLE.window(4.9, 3.85, 1.0, 1.4, '#a9b0a4', PANE, { depth: 0.2 }), GABLE.window(3.3, 6.6, 0.8, 0.65, '#a9b0a4', PANE),
      ...panels(SHOP, [[1.15, 1.3, 0, 3.05], [4.85, 5.3, 0, 3.05]], BROWN, 0.12), SHOP.slab(0, 1.15, 0, 0.1, 0, 2.6, BLACK), SHOP.slab(0, 1.15, 0, 0.1, 2.6, 0.45, BROWN), SHOP.slab(0.4, 0.95, 0, 0.13, 1.0, 1.05, '#cfcfca'), ...shopDoor(SHOP, 4.1, 1.0, BLACK),
      { type: 'crystal', colour: '#c4a030', corners: [1.4, 5.0].flatMap((s) => [SHOP.at3(s, 0, 3.15), SHOP.at3(s, 0.4, 3.12), SHOP.at3(s, 0.68, 2.92), SHOP.at3(s, 0.75, 2.4), SHOP.at3(s, 0, 2.4)]) }, ...lettering(SHOP, 3.2 - textWidth('ISLAND THYME', 0.27) / 2, 2.52, 0.27, 'ISLAND THYME', '#2a2620', { bold: 0.22, t: 0.74, deep: 0.05 }),
      SHOP.slab(-0.1, 5.4, -2.3, 0.15, 3.05, 0.14, '#2f2c2a'), SHOP.slab(-0.05, 5.35, 0, 0.08, 3.2, 1.05, DECK), SHOP.slab(-0.05, 0.03, -2.2, 0, 3.2, 1.05, DECK), SHOP.slab(5.27, 5.35, -2.2, 0, 3.2, 1.05, DECK), { type: 'scoreLines', colour: '#5c5046', dir: 'ribs', pitch: 0.17, width: 0.035, faces: [[SHOP.at3(-0.05, 0.09, 3.2), SHOP.at3(5.35, 0.09, 3.2), SHOP.at3(5.35, 0.09, 4.25), SHOP.at3(-0.05, 0.09, 4.25)]] },
      { type: 'wallCourse', path: [WEST.at(0, 0.06), WEST.at(5.3, 0.06)], y: 3.15, height: 2.9, depth: 0.08, surface: 'siding', mortar: '#767f78', colour: '#8b958d' }, WEST.window(1.5, 3.9, 1.1, 1.3, '#c6c8c2', PANE, { depth: 0.12 }), WEST.window(3.9, 3.3, 0.95, 2.0, '#c6c8c2', PANE, { depth: 0.12 }),
      { type: 'crystal', colour: '#c2c0b8', corners: [0.6, 4.8].flatMap((s) => [WEST.at3(s, 0.05, 5.5), WEST.at3(s, 0.05, 5.38), WEST.at3(s, 1.1, 5.0), WEST.at3(s, 1.1, 4.88)]) }, WEST.slab(-0.05, 5.4, -1.6, 0.4, 5.88, 0.36, '#6b645a'),
      WEST.slab(0, 5.3, -1.75, -1.52, 6.2, 2.6, BEIGE), { type: 'stripWindows', colour: '#cfcbc0', glass: PANE, windows: [{ left: WEST.at(1.3, -1.36), right: WEST.at(3.7, -1.36), y: 6.9, height: 1.1, lights: [1, 1] }] }, WEST.slab(-0.2, 5.4, -10.0, -1.2, 8.6, 0.36, '#5e574e'),
      ...mural(wallFrame(SHOP.at(5.3, 0), SHOP.at(5.3, -2.1), [0, 0]), 0.05, 2.0, 2.9, '#4a3f55', ['#7f9a3a', '#6a4a86', '#a8b85a', '#2f2b36']), plate(EAST, [[4.7, 1.2], [5.1, 1.2], [5.1, 1.7], [4.7, 1.7]], '#cfcfca', 0.12), disc(EAST, 2.15, 1.75, 0.22, '#a5402f', 0.06, 0.12),
    ],
  },
] satisfies StreetEntry[];
