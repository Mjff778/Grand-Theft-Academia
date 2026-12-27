import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { LANE_SHED, SHED as G } from './kit/baldwin-mccaul-plan.ts';
import { GLASS, houseKit, nearOnly, bar, range, WHITE } from './kit/baldwin-north-pieces.ts';

const BLOCK = '#a7a79c', JOINT = '#929287', TILES = '#4c5054', LINE = '#3b3f43';
const K = houseKit(LANE_SHED, { brick: BLOCK, mortar: JOINT, frame: WHITE, sill: '#8f8d84', surface: 'stone' }), { a0, a1, b0, b1 } = G, c = (a0 + a1) / 2, lane = K.back(a0, a1, b0);
const parts = (): RoofPart[] => {
  const F = lane.F, L = F.length, yard = K.front(a0, a1, b1);
  K.sash(yard, a0 + 0.7, a0 + 1.6, 1.1, 2.2, { rail: 0, lights: 2 });
  return [
    ...K.pitched('b', c, a0 - 0.2, a1 + 0.2, b0 - 0.2, b1 + 0.2, G.ridge, G.eave - 0.02, TILES, LINE, { thick: 0.1, pitch: 0.2 }), ...([[lane, b0, 1], [yard, b1, -1]] as const).map(([, b, k]) => K.hull(BLOCK, ...[b + k * 0.01, b + k * 0.2].flatMap((v): [number, number, number][] => [[a0, v, G.eave - 0.05], [a1, v, G.eave - 0.05], [c, v, G.ridge - 0.1]]))),
    bar(F, 0.75, L - 0.75, 0.02, 2.5, 0.05, WHITE), bar(F, 0.85, L - 0.85, 0.03, 2.4, 0.08, '#b5b4ab'), ...nearOnly(range(4).map((i) => bar(F, 0.87, L - 0.87, 0.5 + i * 0.48, 0.53 + i * 0.48, 0.09, '#8d8c84'))), ...K.door(yard, a1 - 1.5, a1 - 0.6, 0.02, 2.1, { frame: WHITE, leaf: '#6b6f72' }),
  ];
};
export default { osm: LANE_SHED.osm, name: 'Shed behind 19 Baldwin Street', style: 'blank', wall: BLOCK, roof: TILES, trim: WHITE, glass: GLASS, surface: 'stone', mortar: JOINT, roofParts: [...parts(), ...K.joinery()] } satisfies BuildingProfile;
