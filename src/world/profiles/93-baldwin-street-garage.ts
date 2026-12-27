import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { endWall, mainRoof, type Slopes } from './kit/baldwin-north-gables.ts';
import { disc, GLASS, nearOnly, painted } from './kit/baldwin-north-pieces.ts';
import { garageKit } from './kit/cecil-south-lane.ts';
import { scrawl } from './kit/henry-west-scrawls.ts';
import { LANE_EAST as G } from './kit/huron-beverley-darcy-plan.ts';

const BLOCK = '#aaa89f', SEAM = '#8b8981', BROWN = '#4b3830', TILES = '#6d5a4c', LINE = '#584840', WHITE = '#c3c2bb', LINES = '#a9a8a1';
const g = garageKit(G, { brick: BLOCK, mortar: SEAM, frame: WHITE, sill: false, surface: 'stone' }), { K, F, L } = g, S: Slopes = { front: [G.b1 + 0.35, 2.52], back: [G.b0 - 0.4, 2.52], ridge: [G.ridge.b, G.ridge.y] };
const spray = (): RoofPart[] => {
  const blob = (r: number, grow: number) => [[4.2, 1.35], [4.85, 1.2], [5.45, 1.3]].map(([s, y]) => disc(s!, y!, r + grow, 9));
  return nearOnly([...painted(F, blob(0.46, 0.09), '#9c2f33', 0.064), ...painted(F, blob(0.46, 0), '#c9b259', 0.068), ...painted(F, scrawl(3.95, 5.75, 0.95, 1.7, 4, 0.05, 91), '#8f2d33', 0.074), ...painted(F, [disc(1.55, 1.45, 0.5, 9), disc(2.05, 1.0, 0.48, 9)], '#b9ab5c', 0.064), ...painted(F, scrawl(0.8, 2.7, 0.5, 2.0, 5, 0.045, 95), '#232425', 0.072), ...painted(F, scrawl(0.7, 1.9, 0.25, 0.8, 3, 0.05, 97), '#5a7fa0', 0.07)]);
};

export default {
  osm: G.osm, name: 'Garage behind 93 Baldwin Street', style: 'blank', wall: BLOCK, roof: TILES, trim: BROWN, glass: GLASS, surface: 'stone', mortar: SEAM,
  roofParts: [
    ...mainRoof(K, G.a0 - 0.15, G.a1 + 0.02, S, TILES, LINE), ...endWall(K, G.a0, -1, G.b0, G.b1, G.top - 0.05, S), ...endWall(K, G.a1, 1, G.b0, G.b1, G.top - 0.05, S), K.slab(G.a0 - 0.1, G.b0 - 0.38, G.a1, G.b0, 2.3, 2.4, '#b6b4ab'), K.gutter(G.a0 - 0.15, G.a1, G.b0 - 0.4, 2.5, BROWN, -1), K.gutter(G.a0 - 0.15, G.a1, G.b1 + 0.35, 2.5, BROWN),
    ...g.door(0.45, 3.05, 2.18, WHITE, LINES, '#8b8a84', 4, 4), ...g.door(3.6, L - 0.5, 2.18, WHITE, LINES, '#8b8a84', 4, 4), ...spray(), ...K.pipe(g.lane, G.a1 - 0.2, 0.1, 2.3, BROWN), ...g.yard('#7a766d', '#8b8a84'),
  ],
} satisfies BuildingProfile;
