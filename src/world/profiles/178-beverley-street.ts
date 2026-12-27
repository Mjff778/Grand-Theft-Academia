import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { crown, surround } from './kit/baldwin-north-gables.ts';
import { GLASS, nearOnly, shrub, WHITE } from './kit/baldwin-north-pieces.ts';
import { dustbin } from './kit/baldwin-south-pieces.ts';
import { SLOPES, terraceHouse } from './kit/beverley-terrace.ts';
import { NO_178, ORIELS, TERRACE as T } from './kit/huron-beverley-darcy-plan.ts';
import { number } from './kit/spadina-bloor-signs.ts';

const BRICK = '#74493a', SEAM = '#8a786a', WOOD = '#a17d58', TILES = '#5f6a60', LINE = '#4e584f';
const h = terraceHouse(NO_178, T.party[0], T.party[1], { brick: BRICK, mortar: SEAM, frame: WHITE, sill: '#8f8a80' }, { tiles: TILES, line: LINE, eaves: '#bdbcb5', beam: '#bfbeb7', column: '#8d9a86', floor: '#8a8478' }, SLOPES), { K, F, a0, a1 } = h, f = T.porch.floor;

const openings = (): RoofPart[] => {
  K.sash(F, 3.35, 5.2, 1.95, 3.35, { lights: 3, rail: 0.68 });
  return [
    ...K.door(F, 1.05, 1.95, T.porch.deck, 6.45, { frame: '#bdbcb5', leaf: '#a9b0b2', panes: [[0.12, 0.35, 0.88, 0.94]] }), ...crown(F, 1.05, 1.95, 6.45, 0.12, '#bdbcb5', '#5f3a2e', { deep: 0.18, out: 0.05 }),
    surround(F, 1.35, 2.35, f, 3.45, 0.06, '#bdbcb5', 0.026), ...K.door(F, 1.35, 2.35, f, 3.45, { frame: '#bdbcb5', leaf: '#4b3a33', panes: [[0.16, 0.4, 0.84, 0.92]], light: 0.36 }), ...crown(F, 3.35, 5.2, 3.38, 0.2, '#bdbcb5', '#5f3a2e', { deep: 0.2, out: 0.06 }), ...nearOnly(number(F.F, F.s(2.6), 2.75, 0.17, '178', '#c9c6bb', 0.02)),
  ];
};
const yard = (): RoofPart[] => [K.paving(1.5, 86.9, 2.75, 88.0, '#a19d93'), K.bed(4.4, 86.5), ...dustbin(K, 3.4, 86.2, '#2c3138'), ...dustbin(K, 4.1, 86.2, '#26364a'), ...shrub(K, 5.2, 86.5, 0.7, 1.5, 41)];

export default {
  osm: NO_178.osm, name: '178 Beverley Street',
  style: 'blank', wall: BRICK, roof: TILES, trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(1.85, T.wall), width: 0.95, height: 3.4, shape: 'rect' }],
  roofParts: [
    ...h.roof(), ...h.oriel(ORIELS.n178, 4.75, 7.08, '#bfbeb7', '#c6c5be'), ...h.porch({ cols: [[a0 + 0.08, true]], skirt: '#6f6a5f', lattice: '#a5a297', pier: ['#7d4d3d', SEAM, '#a29c8f'], stair: T.stairs[1], steps: WOOD, rail: WOOD }), ...h.balcony(WOOD, '#b5b4ad', [-1]),
    ...h.dormer(3.1, 1.75, 82.0, 9.8, { lid: '#4e574f', side: '#4d594f', edge: '#5b554b', peak: 10.75, over: 0.42, window: [1.0, 8.72, 9.48, 2], frame: '#c6c5be' }), ...openings(), ...h.rear(2.0, a1, { rim: '#aeaca4', low: [4.0, a1], step: '#565b57' }), ...yard(), ...K.joinery(),
  ],
} satisfies BuildingProfile;
