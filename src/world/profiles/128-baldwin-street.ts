import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { backDormer, BRICK, fireWall, mansard, MORTAR, TILES } from './kit/baldwin-north-pair.ts';
import { houseKit, IRON, LEAD, nearOnly, range, WHITE, type P3 } from './kit/baldwin-north-pieces.ts';
import { DORMER_128, NO_128, PAIR } from './kit/baldwin-north-plan.ts';

const K = houseKit(NO_128, { brick: BRICK, mortar: MORTAR, frame: WHITE, sill: '#8d877b' });
const { front, back, on, sash, arched, hull, slab, course } = K;
const BLUE = '#3a62b4', DEEP = '#2f529b', BLACK = '#2a2b2c', { party, east: E, front128: F0 } = PAIR, wall = front(party, E, F0), FLOOR = 0.6, PORCH = { b: 4.55, eave: 3.2 } as const;

const face = (): RoofPart[] => {
  sash(wall, -18.95, -18.1, 1.0, 2.94); sash(wall, -17.78, -16.94, 1.0, 2.94); sash(wall, -17.72, -16.8, 7.98, 9.5);
  const { a0, a1, top } = DORMER_128, cap = (d: number, y: number): P3[] => [[a0 - d, 1.6, y], [a1 + d, 1.6, y], [a1 + d, F0 + d, y], [a0 - d, F0 + d, y]];
  return [
    ...arched(wall, -17.75, 4.25, 0.74, 2.1), ...arched(wall, -16.55, 4.25, 0.74, 2.1), ...nearOnly([on(wall, -18.3, -16.0, 4.1, 4.2, 0.1, '#8d877b')]),
    course([[party, F0], [E, F0]], 7.12, 7.26, 0.12, BLACK), course([[party, F0], [E, F0]], 7.58, 7.72, 0.14, BLACK), ...nearOnly([course([[party, F0], [E, F0]], 7.3, 7.36, 0.04, '#7d4635')]),
    hull(BLACK, ...cap(0.12, top), ...cap(0.17, top + 0.16)), hull(TILES, ...cap(0.13, top + 0.16), [-17.6, 1.5, 10.45], [-16.85, 1.5, 10.45]),
    on(wall, -17.8, -17.72, 7.95, 9.55, 0.05, WHITE), ...K.pipe(wall, party + 0.12, 0.2, 7.1, BLACK),
  ];
};
const porch = (): RoofPart[] => {
  const { b, eave } = PORCH, l = party - 0.08, r = E + 0.1, o = 0.22, wallY = 4.12, S = front(party, E, b - 0.05);
  const roof: P3[] = [[l, F0, wallY], [r - 0.35, F0, wallY], [r, b + o, eave], [l, b + o, eave]], under = roof.map(([p, q, y]): P3 => [p, q, y - 0.1]), post = (a: number): RoofPart => slab(a - 0.06, b - 0.14, a + 0.06, b - 0.02, FLOOR, eave - 0.12, BLUE);
  return [
    hull(TILES, ...roof, ...under), K.slates([roof], 0.19, '#3f4143'), hull(TILES, [r - 0.35, F0, wallY], [r, b + o, eave], [r, F0, eave], [r - 0.35, F0, eave]), K.gutter(l, r, b + o, eave + 0.02, BLACK),
    slab(party + 0.02, b - 0.17, E - 0.02, b + 0.02, eave - 0.24, eave - 0.03, BLUE), slab(party + 0.02, F0, E - 0.02, b, eave - 0.1, eave - 0.06, '#8fa6cf'),
    ...[party + 0.1, -17.88, -16.42, E - 0.1].map(post), slab(party + 0.02, F0 - 0.05, E - 0.02, b, 0, FLOOR, DEEP), slab(party + 0.02, F0, E - 0.02, b + 0.03, FLOOR - 0.04, FLOOR + 0.004, '#4c6fb6'),
    ...K.fence([[-17.88, b - 0.08, FLOOR], [-16.42, b - 0.08, FLOOR]], 0.92, BLUE, { pitch: 0.14, width: 0.045, thick: 0.03 }), ...K.fence([[E - 0.1, F0 + 0.1, FLOOR], [E - 0.1, b - 0.08, FLOOR]], 0.92, BLUE, { pitch: 0.14, width: 0.045, thick: 0.03 }),
    ...K.flight(-16.36, E - 0.02, b, FLOOR, 4, 0.29, '#7b7468', '#8f8779'), ...K.fence([[-16.42, b, FLOOR], [-16.42, b + 0.9, 0.15]], 0.9, BLUE, { pitch: 0.16, width: 0.045, thick: 0.03 }),
    ...K.door(wall, -16.28, -15.2, FLOOR, 2.86, { frame: '#5b3a30', leaf: '#262425', light: 0.36, panes: [[0.18, 0.42, 0.82, 0.92]], knob: 'l' }),
    ...nearOnly([on(wall, -16.75, -16.45, 1.75, 1.9, 0.12, IRON), on(wall, -16.78, -16.42, 2.1, 2.3, 0.05, '#3c2a24'), ...range(9).map((i) => on(S, party + 0.15 + i * 0.32, party + 0.17 + i * 0.32, 0.05, FLOOR - 0.06, 0.02, '#22407f', -0.02))]),
  ];
};
const rear = (): RoofPart[] => {
  const n = back(-18.45, -15.0, -12.2), low = back(-17.53, -15.04, -16.07), wall0 = back(party, -18.45, PAIR.back);
  sash(n, -17.9, -17.1, 4.2, 5.8); sash(n, -16.4, -15.6, 4.2, 5.8); sash(low, -16.9, -16.1, 1.0, 2.1, { rail: 0 }); sash(wall0, -19.1, -18.6, 4.6, 5.9);
  return [
    course([[-15.0, -7.2], [-15.0, -12.2], [-18.45, -12.2], [-18.45, -7.2]], 6.9, 7.12, 0.06, '#5a5752'), slab(-18.4, -12.15, -15.05, -7.2, 6.8, 7.04, LEAD), slab(-17.6, -16.15, -14.98, -12.2, 2.66, 2.8, TILES),
    ...K.door(back(-18.45, -17.53, -12.2), -18.4, -17.6, 0.02, 2.05, { frame: WHITE, leaf: '#6d6a63' }),
  ];
};
const yard = (): RoofPart[] => [K.paving(-16.6, 6.4, -15.35, 9.35, '#8e8a81'), ...K.boards([-19.15, 9.1], [-16.8, 9.1], 1.25, '#96897a', '#655c50'), ...K.boards([-15.2, 7.45], [-15.2, 9.05], 1.2, '#96897a', '#655c50', 0.32)];

export default {
  osm: NO_128.osm, name: '128 Baldwin Street',
  style: 'blank', wall: BRICK, roof: TILES, trim: WHITE, glass: '#2b3138', surface: 'brick', mortar: MORTAR,
  doors: [{ wall: K.ab(-15.74, F0), width: 0.9, height: 2.6, shape: 'rect' }],
  roofParts: [...face(), ...porch(), ...rear(), ...mansard(K, party, E - 0.2, F0 + 0.05, '#575b5c'), ...fireWall(K, E, F0, 1), ...backDormer(K, -19.15, -17.7), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
