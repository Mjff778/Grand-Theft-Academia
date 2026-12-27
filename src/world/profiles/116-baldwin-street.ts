import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, houseKit, IRON, nearOnly, range, shrub, WHITE } from './kit/baldwin-north-pieces.ts';
import { H116, NO_116 } from './kit/baldwin-north-plan.ts';

const BRICK = '#915138', MORTAR = '#ad8b77', FASCIA = '#cfceca', K = houseKit(NO_116, { brick: BRICK, mortar: MORTAR, frame: WHITE, sill: '#87472f' });
const { front, back, west, east, on, sash, slab, course } = K, { a0, a1, block, pier, b0, b1, recess, top } = H116, wall = front(a0, block, b1), inner = front(block, pier, recess), FLOOR = 1.05;

const face = (): RoofPart[] => {
  sash(wall, 22.52, 24.3, 4.42, 6.08, { rail: 0.32, lights: 2 }); sash(wall, 22.5, 24.32, 1.6, 3.32, { rail: 0.34, lights: 2 }); sash(wall, 22.5, 24.3, 0.32, 0.92, { rail: 0, lights: 2 });
  return [
    on(wall, 22.46, 24.36, 6.16, 6.7, 0.07, FASCIA), course([[a0, b0], [a0, b1], [block, b1], [block, recess], [pier, recess], [pier, b1], [a1, b1], [a1, b0]], top - 0.12, top + 0.05, 0.05, '#6d625a'),
    slab(block - 0.02, recess - 0.05, pier + 0.02, b1 - 0.1, 3.42, 3.5, '#d6d4cd'), slab(block - 0.02, b1 - 0.25, pier + 0.04, b1 + 0.02, 3.44, 4.0, FASCIA),
    ...K.door(inner, 25.28, 26.16, FLOOR, 3.3, { frame: WHITE, leaf: '#d4d3cd', panes: [[0.12, 0.42, 0.88, 0.94], [0.12, 0.08, 0.88, 0.36]], knob: 'l' }), ...nearOnly([on(inner, 24.72, 25.02, 2.1, 2.26, 0.12, '#b9b7b0'), on(inner, 25.68, 25.72, FLOOR + 0.1, 3.2, 0.1, WHITE), on(wall, a0 + 0.12, a0 + 0.32, 1.3, 1.75, 0.18, '#a9aba8'), on(wall, a0 + 0.19, a0 + 0.24, 1.75, 6.5, 0.05, '#a9aba8')]),
    slab(block - 0.02, recess - 0.1, pier + 0.05, b1 + 0.45, 0, FLOOR, CONCRETE), ...K.flight(block + 0.05, pier + 0.05, b1 + 0.45, FLOOR, 7, 0.29, CONCRETE),
    ...[block + 0.1, pier].flatMap((a) => K.fence([[a, b1 + 0.05, FLOOR], [a, b1 + 0.45, FLOOR], [a, b1 + 2.15, 0.16]], 0.85, IRON, { pitch: 0.14, width: 0.018, thick: 0.015 })),
  ];
};
const rest = (): RoofPart[] => {
  const n = -14.55, N = back(22.7, 26.25, n), W = west(22.7, n, b0), E = east(26.25, n, b0);
  sash(N, 23.2, 24.2, 3.9, 5.2, { lights: 2, rail: 0 }); sash(N, 24.9, 25.8, 3.9, 5.2, { lights: 2, rail: 0 }); sash(N, 23.1, 24.4, 1.0, 2.3, { lights: 2, rail: 0 }); for (const b of [-8, -11.5]) { sash(W, b - 0.5, b + 0.5, 3.9, 5.1, { lights: 2, rail: 0 }); sash(E, b - 0.5, b + 0.5, 3.9, 5.1, { lights: 2, rail: 0 }); }
  return [
    slab(a0 + 0.05, b0 + 0.05, a1 - 0.05, recess - 0.1, top - 0.1, top + 0.02, '#56534f'), slab(22.62, n - 0.08, 26.33, b0 - 0.02, 6.26, 6.4, '#a5a39c'), course([[26.25, b0], [26.25, n], [22.7, n], [22.7, b0]], 6.12, 6.36, 0.08, WHITE), ...K.door(N, 25.0, 25.9, 0.02, 2.1, { frame: WHITE, leaf: '#77736b' }),
    ...nearOnly([slab(23.2, -1.2, 23.9, -0.5, top, top + 0.5, '#9ea09f'), slab(25.0, -3.4, 25.25, -3.15, top, top + 0.7, '#8d8f8e')]),
    K.bed(22.5, 8.2), K.paving(24.75, 6.9, 26.0, 9.35, '#98948b'), ...K.fence([[21.75, 9.1, 0], [24.6, 9.1, 0]], 0.95, '#3f6f5c', { pitch: 0.09, width: 0.008, thick: 0.02 }), ...nearOnly(range(3).map((i) => slab(21.72 + i * 1.42, 9.07, 21.78 + i * 1.42, 9.13, 0, 1.02, '#3f6f5c'))), ...shrub(K, 22.5, 5.6, 0.45, 0.6, 41), ...shrub(K, 23.6, 5.5, 0.4, 0.5, 42),
  ];
};

export default {
  osm: NO_116.osm, name: '116 Baldwin Street',
  style: 'blank', wall: BRICK, roof: '#56534f', trim: WHITE, glass: GLASS, surface: 'brick', mortar: MORTAR,
  doors: [{ wall: K.ab(25.72, recess), width: 0.75, height: 3.1, shape: 'rect' }],
  roofParts: [...face(), ...rest(), ...K.joinery()],
} satisfies BuildingProfile;
