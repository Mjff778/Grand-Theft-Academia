import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { broad, cottageHalf, hippedPorch } from './kit/baldwin-north-cottages.ts';
import { COTTAGES_A as T, NO_96 } from './kit/baldwin-north-east-plan.ts';
import { GLASS, IRON, nearOnly, painted, shrub, WHITE } from './kit/baldwin-north-pieces.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';

const RED = '#5a2e2f', SEAM = '#452425', PLUM = '#604146', TILES = '#444b41', LINE = '#313833', GUTTER = '#33292a';
const c = cottageHalf(NO_96, T, 1, { brick: RED, seam: SEAM, tiles: TILES, line: LINE, board: '#bcbbb3', gutter: GUTTER, frame: WHITE }, { reach: 5.2 }), { K, X, block, mid, on, slab } = c;

const face = (): RoofPart[] => {
  const s = block.s(105.8), flake = (p: readonly (readonly [number, number])[]): (readonly [number, number])[] => p.map(([x, y]) => [s + x, y]);
  return [
    ...c.base(RED, SEAM, '#8d8a84', 0.75), K.course(c.line([c.step, T.mid], [c.step, T.block], [c.end, T.block], [c.end, T.mid]), 3.52, 6.2, 0.02, PLUM, 'stucco'), K.course(c.line([c.step, T.block], [c.end, T.block]), 3.5, 3.56, 0.05, '#543439'),
    ...broad(c, 105.33, 107.55, 4.64, 5.92, [[105.88, 105.98], [106.91, 107.04]], [[105.98, 106.91, 5.25]]), ...painted(block.F, [flake([[0, 3.86], [0.5, 3.84], [0.62, 3.98], [0.1, 4.02]]), flake([[0.45, 3.84], [0.95, 3.9], [1.0, 4.02], [0.5, 4.0]]), flake([[0.85, 3.93], [1.4, 3.95], [1.42, 4.08], [1.05, 4.06]])], '#a59b91', 0.045),
    ...c.headed(block, 105.33, 106.22, 1.42, 3.04, { fill: WHITE, rail: 0.5 }), ...c.headed(block, 106.6, 107.45, 1.42, 3.04, { fill: WHITE, rail: 0.5 }), ...c.headed(mid, 103.52, 104.36, 4.56, 6.14, { fill: WHITE, ring: '#543334', rail: 0.44, rise: 0.14 }),
    ...K.pipe(c.cheek, 2.2, 3.9, 6.1, '#5a3a3c'), slab(0.7, T.mid, 1.9, T.mid + 0.05, 4.3, 4.5, '#33363a'), slab(1.9, T.mid, c.step, T.mid + 0.6, 4.2, 4.36, '#33363a'), ...nearOnly([on(mid, 103.12, 103.17, 4.4, 6.9, 0.05, '#6f6a67')]),
  ];
};
const door = (): RoofPart[] => [
  ...K.door(mid, 104.18, 105.0, T.floor, 2.5, { frame: '#3a2a2a', leaf: '#2d2324', knob: 'l' }), ...nearOnly([on(mid, 103.2, 103.45, 1.9, 2.2, 0.14, '#6f7373'), on(mid, 103.55, 103.75, 1.75, 2.0, 0.12, '#55585a'), on(mid, 104.45, 104.7, 1.5, 1.58, 0.1, '#9a9a95')]),
  ...hippedPorch(c, { post: '#c1c0b9', tiles: '#424940', line: '#2e3531', rail: '#8a6a45', reach: 2.35 }), slab(-0.06 + 0.12, 4.66, 0.18, 4.78, T.floor, 2.6, '#c1c0b9'), ...K.fence([[X(0.05), 2.4, T.floor], [X(0.05), 4.6, T.floor]], 0.75, WHITE, { pitch: 0.13, width: 0.04, thick: 0.03 }), ...houseNumber(K.front(104.7, 105.2, 4.78).F, 0.27, 1.75, 0.12, '96', '#2b2a29', 0.012, 0.2),
];
const yard = (): RoofPart[] => [
  K.paving(102.9, 4.9, 103.9, 9.35, '#8f8a81'), K.bed(106.4, 5.4), ...K.fence([[104.2, 8.3, 0.02], [107.6, 8.3, 0.02], [107.6, 5.2, 0.02]], 1.0, IRON, { pitch: 0.14, width: 0.022 }), ...shrub(K, 106.4, 5.4, 0.55, 0.9, 321, ['#56603a', '#667046', '#444d2e']), ...shrub(K, 105.4, 4.3, 0.35, 0.6, 322),
];

export default {
  osm: NO_96.osm, name: '96 Baldwin Street',
  style: 'blank', wall: RED, roof: TILES, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(104.6, T.mid), width: 0.7, height: 2.4, shape: 'rect' }],
  roofParts: [...face(), ...c.roofs(), ...door(), ...c.rear(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
