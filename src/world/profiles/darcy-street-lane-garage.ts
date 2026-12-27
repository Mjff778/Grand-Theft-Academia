import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, houseKit, nearOnly, range } from './kit/baldwin-north-pieces.ts';
import { outhouse } from './kit/cecil-south-row.ts';
import { GARAGE as H, LANE_GARAGE } from './kit/darcy-mccaul-plan.ts';
import { tag } from './kit/shop-walls.ts';

const BLOCK = '#8f8b83', JOINT = '#7d7972', BOARDS = '#80644a', TILES = { tiles: '#464a4c', line: '#383b3d' }, DOOR = '#a3a19b', BLACK = '#2b2c2e';
const K = houseKit(LANE_GARAGE, { brick: BLOCK, mortar: JOINT, frame: BLACK, sill: false, surface: 'stone' }), N = K.lift(K.east(H.a1, H.b0, H.b1), 0.02), E = K.lift(K.front(H.a0, H.a1, H.b1), 0.05), W = K.lift(K.back(H.a0, H.a1, H.b0), 0.03), mid = (H.b0 + H.b1) / 2;
const parts = (): RoofPart[] => [
  ...outhouse(K, H.a0, H.b0, H.a1, H.b1, H.eave, H.ridge, TILES, BOARDS, '#6b5440', { along: 'a' }), ...nearOnly(range(24).map((i) => { const b = H.b0 + 0.6 + i * 0.53, y = H.eave + (H.ridge - H.eave) * (1 - Math.abs(b - mid) / (mid - H.b0)) - 0.2; return K.on(N, b - 0.012, b + 0.012, H.eave - 0.04, Math.max(H.eave, y), 0.02, '#5b4634'); })),
  K.on(N, H.b0 + 0.1, H.b1 - 0.1, H.eave - 0.32, H.eave - 0.04, 0.05, '#5b6d55'), ...[[-46.6, -41.3], [-40.1, -34.8]].flatMap(([p, q], i) => [K.on(N, p! - 0.1, q! + 0.1, 0, 2.32, 0.03, BLACK), K.on(N, p!, q!, 0.04, 2.24, 0.06, DOOR), ...nearOnly(range(3).map((j) => K.on(N, p!, q!, 0.58 + j * 0.55, 0.61 + j * 0.55, 0.066, '#85837d'))), ...tag(N.F, Math.min(N.s(p!), N.s(q!)) + 0.4, 0.55, 4, 1.05, i ? '#4d5a78' : '#33363a', '', i * 3, 0.07, 0.1)]),
  E.F.slab(0.02, E.F.length - 0.02, -0.02, 0, 0, H.eave - 0.05, BLACK), ...tag(E.F, 0.5, 0.45, 6, 1.6, '#6f9a45', '#2f4a2a', 2, 0.02, 0.2), ...tag(E.F, 6.0, 1.35, 2, 0.55, '#b0453f', '', 5, 0.02, 0.16), ...tag(W.F, 0.4, 0.4, 4, 1.4, '#33363a', '#b9b8b2', 1, 0.02, 0.18), ...tag(W.F, 4.4, 0.4, 3, 1.4, '#a8383a', '#2b2c2e', 7, 0.02, 0.2),
];
export default { osm: LANE_GARAGE.osm, name: "Garage on the lane behind D'Arcy Street", style: 'blank', wall: BLOCK, roof: TILES.tiles, trim: BOARDS, glass: GLASS, surface: 'stone', mortar: JOINT, roofParts: [...parts(), ...K.joinery()] } satisfies BuildingProfile;
