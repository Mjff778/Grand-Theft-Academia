import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, IRON, shrub, WHITE } from './kit/baldwin-north-pieces.ts';
import { dustbin } from './kit/baldwin-south-pieces.ts';
import { ROW_C as T, SO_113 } from './kit/baldwin-south-plan.ts';
import { OLD_BRICK, OLD_MORTAR, rowHouse } from './kit/baldwin-south-row.ts';

const PAINT = '#393c3e', SEAM = '#27292b', TILES = '#3d3e3d', P = T.porch, end = T.walls[0] + T.thick, mid = T.walls[1];
const H = rowHouse(SO_113, { wall: PAINT, seam: SEAM, tiles: TILES, line: '#282928', dormer: '#c6c5be', side: '#333533' }, { a0: T.a0, a1: T.mid, bay: [11.36, 12.08, 13.1, 13.85], dormer: 12.56, window: [12.61, 13.55], door: [10.8, 11.56], steps: [11.18, 12.24], porch: [P.a0, T.mid] }), { K } = H;

const rest = (): RoofPart[] => [
  H.raw([[T.a0, T.b0], [T.a0, T.b1]], 0, T.top.y), H.raw([[10.5, -16.8], [10.5, T.b0]], 0, 7.7), H.raw([[13.7, T.b0], [13.7, -16.8], [10.5, -16.8]], 0, 7.7), ...H.wing(10.5, 13.7, -16.8, 7.7, '#6b5a48'), ...K.fence([[10.7, -9, 7.95], [10.7, -16.6, 7.95], [13.5, -16.6, 7.95], [13.5, -9, 7.95]], 0.95, '#8a6b4d', { pitch: 0.18, width: 0.05, thick: 0.05 }),
];
const yard = (): RoofPart[] => [
  K.paving(11.1, 5.6, 12.4, 9.3, '#a19b8f'), ...K.fence([[12.7, 9.3, 0.02], [14.6, 9.3, 0.02]], 0.95, IRON, { pitch: 0.14, width: 0.02 }), ...dustbin(K, 10.6, 4.9), ...dustbin(K, 10.6, 5.6, '#2b2d2f'), ...dustbin(K, 10.6, 6.3, '#2f5135'), ...shrub(K, 14.3, 5.2, 0.45, 0.9, 251, ['#6f7d42', '#86924f', '#556334']), ...shrub(K, 14.2, 6.5, 0.4, 0.7, 252, ['#6f7d42', '#86924f', '#556334']),
];

export default {
  osm: SO_113.osm, name: '113 Baldwin Street',
  style: 'blank', wall: PAINT, roof: '#5d6061', trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(11.18, T.b1), width: 0.6, height: 3.3, shape: 'rect' }],
  roofParts: [
    ...H.bay({ transom: true }), ...H.roofs(H.light('slider'), end - 0.02, mid + 0.02), ...H.fireWall(T.a0, end, '#4a3029', '#33211c', OLD_BRICK), ...H.fireWall(mid, mid + T.thick, '#a59190', '#857170', OLD_BRICK), ...K.stack(mid + 0.16, -0.35, 0.52, 0.75, 10.3, 11.75, OLD_BRICK, OLD_MORTAR, '#5c3b2e', 1),
    ...H.porch({ rail: [12.42, 14.46], steps: '#3b3c3c', worn: '#a7a59b', door: '#25272a', glazed: false, cellar: true }), ...H.column(P.a0 + 0.27, PAINT, SEAM), ...H.column(14.75, PAINT, SEAM), ...H.gable(11.72), ...H.newel(12.34), ...rest(), ...yard(), ...K.joinery(),
  ],
} satisfies BuildingProfile;
