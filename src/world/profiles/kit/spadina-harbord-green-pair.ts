import type { RoofPart } from '../../appearance/profile.ts';
import type { Kit } from './baldwin-north-pieces.ts';
import { timberRails } from './spadina-harbord-arches.ts';
import { T600 as T } from './spadina-harbord-plan.ts';
import type { TwinLook } from './spadina-harbord-twins.ts';

export const GREEN_BRICK = '#8d5646', TILES = '#55575a';
const STONE = '#7a6a5e', ROUGH = '#73645a', GREEN = '#33463d';
export const greenLook: TwinLook = {
  brick: GREEN_BRICK, mortar: '#8f7a6c', frame: GREEN, sill: '#74655a', shade: '#46332b', tiles: TILES, line: '#414246', wood: GREEN, dim: '#24332c', panel: '#3b5147', ring: [STONE, '#6e5f54', '#837266'], stones: { deep: 0.46, k: 15 },
  ground: { to: 4.38, colour: ROUGH, kind: 'rough-stone', mortar: '#4b4038' }, base: { to: 1.25, colour: '#6b5d53', mortar: '#453a33' }, skirt: { colour: '#3c3e42', line: '#2b2d30', kind: 'shingle', flare: 0.28 }, lintel: '#74655a', light: '#d6d5cf', sashes: '#cfcfc9', deck: '#4d4f52',
};
const WOOD = '#6e6858', WORN = '#8b8573';
export function pairSteps(K: Kit): RoofPart[] {
  const a0 = T.party - 2.6, a1 = T.party + 2.6, f = T.front, n = 7;
  return [K.slab(a0, f, a1, f + 0.35, 0, T.floor, WOOD), ...K.flight(a0, a1, f + 0.35, T.floor, n, 0.28, WOOD, WORN), ...timberRails(K, [a0 - 0.06, a1 + 0.06], f + 0.3, f + 2.0, T.floor, WORN)];
}
