import type { RoofPart } from '../appearance/profile.ts';
import type { FloorSpec, StreetEntry } from '../appearance/street-profile.ts';
import { fineNear, gridWindow, railing } from '../profiles/kit/facade-pieces.ts';
import { wallFrame } from '../profiles/kit/wall-frame.ts';

const S = wallFrame([-7.29, 15.19], [18.51, 7.19], [0, 0]);
const STONE = '#b3aa97', SASH = '#2f5546', PANE = '#49555a', OAK = '#6a4429', IRON = '#222426';
const FOOT = 2.55, FLOOR = 2.72;
const COLUMNS: [number, number][] = [[1.7, 1.5], [5.2, 1.5], [8.8, 1.35], [11.7, 1.0], [13.85, 0.45], [16, 1.0], [18.7, 1.0], [21.6, 1.65], [24.6, 1.1]];
const PORTAL = 5.2;
const floors: FloorSpec[] = [
  { height: FOOT, windows: [] },
  ...Array.from({ length: 6 }, (_, k): FloorSpec => ({
    height: FLOOR, sill: 0.15, frame: SASH, lintel: 'none',
    windows: COLUMNS.filter(([at]) => !(at === PORTAL && k < 2)).map(([at, width]) => ({ at, width, height: 1.65, ...(k < 3 && width > 0.6 ? { panes: [3, 3] as [number, number] } : k < 5 && width > 0.6 ? { panes: [2, 2] as [number, number] } : {}) })),
  })),
];
const p = (d: number) => PORTAL + d;
const parts: RoofPart[] = [
  ...[-1.75, 1.75].flatMap((d) => [S.slab(p(d) - 0.32, p(d) + 0.32, -0.05, 0.4, 0.3, 4.1, STONE), S.slab(p(d) - 0.4, p(d) + 0.4, -0.05, 0.5, 0, 0.35, STONE), ...[-0.18, 0, 0.18].map((f) => S.slab(p(d) + f - 0.05, p(d) + f + 0.05, 0.38, 0.45, 0.7, 3.4, '#c4bca9'))]),
  ...[[-1.43, -0.85], [0.85, 1.43]].map(([a, b]) => S.slab(p(a!), p(b!), -0.05, 0.2, 0.3, 3.9, '#a69d8b')), S.slab(p(-1.43), p(1.43), -0.05, 0.22, 3.75, 0.65, '#a69d8b'),
  S.slab(p(-0.85), p(0.85), 0, 0.06, 0.3, 3.45, OAK), ...[-0.4, 0.4].map((d) => S.window(p(d), 0.95, 0.6, 1.7, OAK, '#3a3230', { depth: 0.09, bar: 0.07 })), ...gridWindow(S, PORTAL, 2.95, 1.5, 0.7, 4, 2, OAK, '#7a6a48', { depth: 0.09 }),
  S.slab(p(-2.2), p(2.2), -0.05, 0.5, 4.4, 0.75, STONE), S.slab(p(-2.4), p(2.4), -0.05, 0.75, 5.15, 0.2, '#c4bca9'), S.slab(p(-1.2), p(1.2), 0.48, 0.53, 4.65, 0.22, '#8d8474'),
  ...gridWindow(S, PORTAL, 5.75, 1.6, 1.75, 4, 3, SASH, PANE), S.slab(p(-1.15), p(-0.85), -0.05, 0.22, 5.35, 2.35, STONE), S.slab(p(0.85), p(1.15), -0.05, 0.22, 5.35, 2.35, STONE), S.slab(p(-1.3), p(1.3), -0.05, 0.32, 7.65, 0.35, STONE),
  ...railing(S, p(-0.95), p(0.95), 0.62, 5.35, 0.7, IRON, 0.24),
  ...[-2.0, 2.0].flatMap((d) => [S.slab(p(d) - 0.16, p(d) + 0.16, 0.2, 0.52, 5.35, 0.3, STONE), S.slab(p(d) - 0.28, p(d) + 0.28, 0.08, 0.64, 5.65, 0.4, STONE), S.slab(p(d) - 0.1, p(d) + 0.1, 0.26, 0.46, 6.05, 0.3, STONE)]),
  ...S.steps(PORTAL, 3.4, 0.3, 2, 0.9, '#a8a59c'),
  ...[-2.1, 2.1].flatMap((d) => [S.slab(p(d) - 0.05, p(d) + 0.05, 1.3, 1.4, 0, 1.9, IRON), S.slab(p(d) - 0.17, p(d) + 0.17, 1.18, 1.52, 1.9, 0.34, '#eceae2')]),
  ...Array.from({ length: 13 }, (_, i) => S.slab(10.8 - (i % 2 ? 0.16 : 0.26), 10.8 + (i % 2 ? 0.16 : 0.26), -0.03, 0.05, 2.9 + i * 1.18, 0.5, STONE)),
  S.slab(20.4, 22.8, -0.05, 0.3, 4.75, 0.35, STONE), S.slab(20.55, 20.8, -0.05, 0.22, 4.35, 0.4, STONE), S.slab(22.4, 22.65, -0.05, 0.22, 4.35, 0.4, STONE),
  ...[11.8, 16.0, 18.7, 21.6, 24.6].map((s) => S.window(s, 0.3, 0.95, 1.35, SASH, PANE)),
  ...[[0.3, 2.7], [7.9, 11.2]].flatMap(([a, b]) => [S.slab(a!, b!, 0.1, 1.5, 0, 0.6, '#8f8676'), S.slab(a! + 0.15, b! - 0.15, 0.2, 1.35, 0.6, 1.0, '#56663a')]),
  ...[13.8, 17.4, 20.2].flatMap((s): RoofPart[] => [S.slab(s - 0.4, s + 0.4, 0.5, 1.3, 0, 0.55, IRON), { type: 'crystal', colour: '#3f5733', corners: [S.at3(s - 0.4, 0.5, 0.55), S.at3(s + 0.4, 0.5, 0.55), S.at3(s + 0.4, 1.3, 0.55), S.at3(s - 0.4, 1.3, 0.55), S.at3(s, 0.9, 2.2)] }]),
  ...[[8.8, 3], [11.7, 4], [18.7, 2], [21.6, 3], [18.7, 4], [1.7, 4]].map(([s, k]) => S.slab(s! - 0.3, s! + 0.3, 0, 0.5, FOOT + 0.2 + k! * FLOOR, 0.45, '#cfcfca')),
];

const entries: StreetEntry[] = [
  {
    osm: 'w99454272', archetype: 'low-rise', front: [5.61, 11.19], note: '2 Sultan Street',
    wall: '#7d6a52', roof: '#5f5b55', trim: STONE, glass: PANE, material: 'brick',
    bands: [{ material: 'brick', mortar: '#9a8d78', window: { width: 1.3, height: 1.65 }, floor: FLOOR, spacing: 3.4, firstSill: 2.7 }],
    roofShape: { shape: 'flat' }, floorsFrom: 0, floors,
    mouldings: { courses: [{ at: 2.4, height: 0.16, out: 0.08, colour: STONE }, { at: 5.2, height: 0.1, out: 0.06, colour: '#8a7a62' }, { at: 16.0, height: 0.14, out: 0.08, colour: '#8a7a62' }], cornice: { colour: STONE, height: 0.3, out: 0.15 }, plinth: { height: 0.35, colour: STONE } },
    doors: [{ at: PORTAL, width: 1.6, height: 2.6, colour: OAK, recess: 0, glazed: true }],
    parts: fineNear(parts),
  },
];

export default entries;
