import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, nearOnly, shrub, WHITE, type P3 } from './kit/baldwin-north-pieces.ts';
import { wireFence } from './kit/baldwin-south-pieces.ts';
import { ROW_C as T, SO_115 } from './kit/baldwin-south-plan.ts';
import { rowHouse, TRIM } from './kit/baldwin-south-row.ts';

const PAINT = '#a59190', SEAM = '#857170', TILES = '#454d45', P = T.porch, TIMBER = '#94795a';
const H = rowHouse(SO_115, { wall: PAINT, seam: SEAM, tiles: TILES, line: '#2d342e', dormer: '#3a2c28', side: '#39403a' }, { a0: T.mid, a1: T.party, bay: [15.45, 16.32, 17.4, 18.2], dormer: 16.91, window: [15.87, 16.88], door: [17.95, 18.76], steps: [17.7, 18.86], porch: [T.mid, T.party] }), { K } = H;

const rest = (): RoofPart[] => {
  const curve = [[1.45, 3.42], [1.95, 3.38], [2.4, 3.1], [2.75, 2.72], [3.02, 2.5]] as const, B = K.back(15.0, 17.4, -17);
  K.sash(B, 15.4, 16.5, 1.1, 2.3, { rail: 0, lights: 2 });
  return [
    K.hull(TRIM, ...[T.party - 0.03, T.party + 0.03].flatMap((a): P3[] => [...curve.map(([b, y]): P3 => [a, b, y]), [a, 1.45, P.floor], [a, 3.02, P.floor]])), H.raw([[18.95, T.b0], [18.95, -14.9], [15.1, -14.9]], 0, 7.6), H.raw([[15.1, -14.9], [15.1, T.b0]], 0, 7.6), ...H.wing(15.1, 18.95, -14.9, 7.6, '#5f6264'),
    K.slab(14.9, -17.1, 17.5, -14.9, 3.58, 3.68, '#5f6264'), ...K.door(B, 16.6, 17.3, 0.02, 2.1, { frame: WHITE, leaf: '#77776f' }), ...K.stack(17.9, -9.8, 0.5, 0.5, 7.7, 9.6, '#6d4738', '#96806f', '#5c3b2e', 0),
  ];
};
const yard = (): RoofPart[] => [
  K.paving(17.8, 5.6, 19.0, 9.3, '#a19b8f'), ...wireFence(K, [[15.0, 9.3], [17.7, 9.3]], 1.05), ...wireFence(K, [[15.0, 9.3], [15.0, 5.7]], 1.0), ...[17.64, 18.92].flatMap((a) => [K.hull(TIMBER, ...[-0.03, 0.03].flatMap((d): P3[] => [[a + d, 3.5, 2.12], [a + d, 5.4, 0.92], [a + d, 3.5, 2.22], [a + d, 5.4, 1.02]])), ...nearOnly([K.slab(a - 0.04, 5.34, a + 0.04, 5.42, 0, 1.0, TIMBER), K.slab(a - 0.04, 4.4, a + 0.04, 4.48, 0, 1.6, TIMBER)])]),
  ...shrub(K, 16.8, 4.4, 0.7, 1.35, 261, ['#5f7a3e', '#76904c', '#48612f']), ...shrub(K, 15.8, 4.9, 0.6, 1.0, 262, ['#6f7d42', '#86924f', '#556334']), ...shrub(K, 16.5, 5.8, 0.6, 0.8, 263, ['#5f7a3e', '#76904c', '#48612f']),
];

export default {
  osm: SO_115.osm, name: '115 Baldwin Street',
  style: 'blank', wall: PAINT, roof: '#5d6061', trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(18.35, T.b1), width: 0.65, height: 3.3, shape: 'rect' }],
  roofParts: [
    ...H.bay(), ...H.roofs(H.light('pair', { box: true }), T.walls[1] + T.thick - 0.02, T.party), ...H.porch({ rail: [15.05, 17.55], steps: '#8d8b83', worn: '#a7a59b', door: '#3a3a38', glazed: true, cellar: false }), ...H.column(19.02, PAINT, SEAM), ...H.gable(19.04), ...rest(), ...yard(), ...K.joinery(),
  ],
} satisfies BuildingProfile;
