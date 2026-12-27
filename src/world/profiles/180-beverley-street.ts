import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { crown, endWall } from './kit/baldwin-north-gables.ts';
import { GLASS, nearOnly, shrub, type P3 } from './kit/baldwin-north-pieces.ts';
import { SLOPES, terraceHouse } from './kit/beverley-terrace.ts';
import { NO_180, ORIELS, TERRACE as T } from './kit/huron-beverley-darcy-plan.ts';

const BRICK = '#86503f', SEAM = '#94806f', SAGE = '#8c9c84', DARK = '#33312e', TILES = '#47494a', LINE = '#393b3c';
const h = terraceHouse(NO_180, T.party[1], T.north, { brick: BRICK, mortar: SEAM, frame: DARK, sill: '#8f8a80' }, { tiles: TILES, line: LINE, eaves: '#8f9b88', beam: '#8c9a85', column: '#8f9f87', floor: '#7f8a78' }, SLOPES), { K, F, a0, a1 } = h, f = T.porch.floor;

const openings = (): RoofPart[] => {
  K.sash(F, 6.95, 8.85, 2.0, 3.5, { lights: 3, rail: 0 });
  return [
    K.on(F, 9.78, 10.7, 4.4, 6.35, 0.03, DARK), ...K.door(F, 9.84, 10.64, T.porch.deck, 6.35, { frame: '#5a6455', leaf: DARK, panes: [[0.12, 0.1, 0.88, 0.95]] }), ...crown(F, 9.78, 10.7, 6.35, 0.2, DARK, '#70402f', { deep: 0.2, out: 0.05 }),
    ...K.door(F, 9.9, 10.8, f, 3.45, { frame: '#5a332c', leaf: '#963b36', panes: [[0.2, 0.12, 0.8, 0.42], [0.2, 0.5, 0.8, 0.9]], light: 0.34 }), ...crown(F, 9.86, 10.84, 3.45, 0.12, '#5a332c', '#70402f', { deep: 0.18, out: 0.04 }), ...nearOnly([K.on(F, 9.5, 9.66, 2.55, 2.85, 0.14, '#2c2d2e')]),
  ];
};
const chimney = (): RoofPart[] => K.stack(a0 - 0.05, 79.7, 0.62, 0.9, 9.4, 12.2, '#8c5b43', SEAM, '#7a4d39', 3);
const side = (): RoofPart[] => {
  const N = K.east(a1, T.mid, T.wall); for (const [b, y0, y1] of [[80.2, 5.3, 6.6], [75.2, 5.3, 6.6], [77.2, 2.2, 3.6]] as const) K.sash(N, b, b + 0.8, y0, y1);
  const top = (b: number, y: number): P3[] => [[a1 + 0.1, b, y], [a1 + 0.17, b, y]];
  return [...endWall(K, a1, 1, T.mid, T.wall, 7.15, SLOPES), K.hull('#a9afa4', ...top(T.eave.b, T.eave.y), ...top(T.ridge.b, T.ridge.y + 0.02), ...top(T.eave.b, T.eave.y - 0.22), ...top(T.ridge.b, T.ridge.y - 0.24)), K.hull('#a9afa4', ...top(T.mid, T.brow.y), ...top(T.ridge.b, T.ridge.y + 0.02), ...top(T.mid, T.brow.y - 0.22), ...top(T.ridge.b, T.ridge.y - 0.24)), ...K.pipe(F, a1 - 0.12, T.porch.deck, 7.1, '#c3c2bb')];
};
const yard = (): RoofPart[] => [K.paving(9.4, 86.9, 10.6, 88.0, '#a19d93'), K.bed(7.6, 86.5), ...shrub(K, 8.75, 86.6, 0.55, 4.2, 31, ['#33472b', '#3e5434', '#2a3b25']), ...shrub(K, 7.2, 86.6, 0.75, 1.1, 32)];

export default {
  osm: NO_180.osm, name: '180 Beverley Street',
  style: 'blank', wall: BRICK, roof: TILES, trim: SAGE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(10.35, T.wall), width: 0.9, height: 3.4, shape: 'rect' }],
  roofParts: [
    ...h.roof(a0, a1 + 0.15), ...h.oriel(ORIELS.n180, 4.75, 7.08, '#4a4a45', DARK), ...h.porch({ cols: [[a0, true], [a1 - 0.25, true]], skirt: '#5d6a58', lattice: SAGE, pier: ['#8f4e3d', SEAM, '#99a08e'], stair: T.stairs[2], steps: '#737e6e', rail: SAGE }), ...h.balcony(SAGE, '#8c9a85', [1]),
    ...h.dormer(8.5, 1.85, 82.0, 9.75, { lid: '#3d3f40', side: '#3b3f3f', edge: '#4d5148', over: 0.34, window: [0.95, 8.7, 9.45, 3], frame: '#6d7567' }), ...openings(), ...chimney(), ...side(), ...h.rear(a0, 11.0, { rim: '#aeaca4', low: [6.4, 8.1], step: '#4b4d4e' }), ...yard(), ...K.joinery(),
  ],
} satisfies BuildingProfile;
