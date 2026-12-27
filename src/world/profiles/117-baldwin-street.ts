import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, WHITE } from './kit/baldwin-north-pieces.ts';
import { dustbin, wireFence } from './kit/baldwin-south-pieces.ts';
import { ROW_C as T, SO_117 } from './kit/baldwin-south-plan.ts';
import { OLD_BRICK, rowHouse } from './kit/baldwin-south-row.ts';

const PAINT = '#76483f', SEAM = '#613730', TILES = '#454d45', P = T.porch, end = T.walls[2];
const H = rowHouse(SO_117, { wall: PAINT, seam: SEAM, tiles: TILES, line: '#2d342e', dormer: '#c6c5be', side: '#39403a' }, { a0: T.party, a1: T.a1, bay: [19.6, 20.6, 21.75, 22.4], dormer: 21.17, window: [21.18, 22.2], door: [19.3, 20.02], steps: [19.12, 20.16], porch: [T.party, P.a1] }), { K } = H;

const rest = (): RoofPart[] => {
  const B = K.back(20.0, 22.3, -17);
  K.sash(B, 20.4, 21.4, 1.2, 2.4, { rail: 0, lights: 2 });
  return [H.raw([[T.a1, T.b1], [T.a1, T.b0]], 0, T.top.y), H.raw([[22.1, T.b0], [22.1, -12.6], [18.95, -12.6]], 0, 9.3), ...H.wing(18.95, 22.1, -12.6, 9.3, '#4c4f51'), K.course([[18.95, -14.5], [18.95, T.b0]], 7.7, 9.3, 0.03, '#b9bab5'), K.slab(18.85, -14.6, 22.2, -12.6, 7.38, 7.5, '#5f6264'), K.slab(19.9, -17.1, 22.4, -14.5, 4.38, 4.5, '#5f6264'), ...K.door(B, 21.5, 22.2, 0.02, 2.1, { frame: WHITE, leaf: '#77776f' })];
};
const yard = (): RoofPart[] => [K.paving(19.1, 5.6, 20.2, 9.3, '#a19b8f'), ...wireFence(K, [[20.4, 9.3], [23.1, 9.3]], 1.05), ...dustbin(K, 21.0, 4.1), ...dustbin(K, 21.65, 4.1, '#2f5135'), ...dustbin(K, 22.3, 4.1)];

export default {
  osm: SO_117.osm, name: '117 Baldwin Street',
  style: 'blank', wall: PAINT, roof: '#5d6061', trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(19.66, T.b1), width: 0.58, height: 3.3, shape: 'rect' }],
  roofParts: [
    ...H.bay({ low: true }), ...H.roofs(H.light('pair'), T.party, end + 0.02), ...H.fireWall(end, T.a1, '#80503e', '#613730', OLD_BRICK), ...H.porch({ rail: [20.42, 22.7], steps: '#77808a', worn: '#9a9b96', door: '#c3c2bb', glazed: true, cellar: true }), ...H.column(P.a1 - 0.23, PAINT, SEAM), ...H.newel(20.32), ...rest(), ...yard(), ...K.joinery(),
  ],
} satisfies BuildingProfile;
