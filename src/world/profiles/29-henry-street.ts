import type { BuildingProfile } from '../appearance/profile.ts';
import { disc, GLASS, nearOnly, painted, range, shrub, type Pt } from './kit/baldwin-north-pieces.ts';
import { surround } from './kit/baldwin-north-gables.ts';
import { BAY_29, BLOCKS_29 as B, H29 as H, NO_29 } from './kit/henry-east-plan.ts';
import { terraceHouse } from './kit/henry-east-terrace.ts';
import { BUFF, HEAD, RED, RED_SEAM } from './kit/henry-west-buff.ts';
import { flank, quoins, rear, soil, stepsBack } from './kit/henry-west-ground.ts';

const SAGE = '#7c8378', STONE = '#b5b0a2', SHINGLE = '#574a44';
const h = terraceHouse(NO_29, H, BAY_29, { brick: RED, mortar: RED_SEAM, relief: HEAD, trim: SAGE, gutter: '#4a4c4a', tiles: '#54565a', line: '#45474a', frame: SAGE, sill: STONE, base: '#8d8171', buff: BUFF, head: HEAD }), { K, X, wall, attic, c } = h, E = H.end, a = attic.s(X(c));
rear(h.T, B[0]!.b, E, [[1.1, 4.0, 5.5], [2.8, 4.0, 5.5], [2.8, 1.1, 2.6]]); flank(h.T, E, [[1.6, 4.5, 6.0], [-2.4, 1.2, 2.8]]); flank(h.T, 3.8, [[-7.6, 4.0, 5.5]], 0.1);
K.sash(attic, X(c - 0.24), X(c + 0.24), 7.72, 8.62, { sill: STONE, rail: 0 });

export default {
  osm: NO_29.osm, name: '29 Henry Street', style: 'blank', wall: RED, roof: '#54565a', trim: SAGE, glass: GLASS, surface: 'brick', mortar: RED_SEAM,
  doors: [{ wall: h.doorAt(0.8), width: 0.9, height: 2.5, shape: 'rect' }],
  roofParts: [
    ...h.front({ up: [[0.83, 0.86], [3.1, 0.7], [4.23, 0.7]], sill: 4.45, y0: 1.2, y1: 3.05, wide: 0.86, slim: 0.42 }), ...h.roof({ attic: 1.36, deep: 0.3, over: 0.2 }), surround(attic, X(c - 0.24), X(c + 0.24), 7.72, 8.62, 0.11, STONE),
    ...nearOnly(range(3).flatMap((i) => (i < 2 ? [-1, 1] : [0]).map((j) => K.on({ F: attic.F, s: (x) => x }, a + j * (0.26 - i * 0.13) - 0.09, a + j * (0.26 - i * 0.13) + 0.09, 7.42 - i * 0.1, 7.52 - i * 0.1, 0.03, BUFF)))), K.course(h.line([0, H.wall], [E, H.wall]), 5.84, 6.06, 0.072, BUFF, 'brick', '#94816a'), K.course(h.bay.path, 2.3, 2.72, 0.066, BUFF, 'brick', '#94816a'), ...quoins(wall, X(E + 0.06), 1, 0.45, 6.6, BUFF),
    ...h.skirt({ y0: 3.5, y1: 4.05, low: 0.38, high: 0.1, colour: SHINGLE, line: '#463b36', lip: SAGE, cap: '#6d746a', run: 0.6 }),
    ...h.door(0.36, 1.24, 2.5, '#6d726d', { frame: SAGE }), ...nearOnly([...painted(wall.F, [range(9).map((i): Pt => [wall.s(X(0.8)) + 0.28 * Math.cos((i * Math.PI) / 8), 1.97 + 0.3 * Math.sin((i * Math.PI) / 8)])], GLASS, 0.09), ...[-0.1, 0, 0.1].map((d) => K.on(wall, X(0.79 + d), X(0.81 + d), 1.97, 2.24, 0.1, '#6d726d')), ...range(5).map((i) => K.on(wall, X(0.55 + i * 0.12), X(0.575 + i * 0.12), 0.75, 1.8, 0.09, '#5e635e'))]), ...h.bricks(wall, X(0.3), X(1.3), 2.54, 2.76), ...h.steps(0.15, 1.6, 0.9, 2, 0.32, '#8f8b82', '#a3a097'),
    ...h.light('front', 1.0, 1.7, 8.7, 9.3, '#a3a6a5'), ...stepsBack(h.T, B, H.back, [{ deck: '#6b6d6e', rim: '#8f8c86', coat: { colour: '#7d5a4c', mortar: '#6c4c40' } }]), ...K.stack(X(4.95), 1.0, 0.5, 0.65, 8.8, 11.2, '#8f6a52', '#7b5945', '#8a7b66', 1), ...K.pipe(wall, X(5.0), 4.1, 6.55, SAGE, 0.25), ...K.pipe(wall, X(2.1), 4.1, 6.55, SAGE, 0.25),
    K.paving(X(1.55), 6.05, X(0.15), 11.85, '#918d85'), soil(h.T, 2.05, 6.95, 5.15, 8.05), ...range(4).flatMap((i) => shrub(K, X(2.45 + i * 0.78), 7.5, 0.5, 1.35, 291 + i, ['#4c5033', '#5a5f3e', '#3d4129'])), ...K.boards([68.35, 4.2], [69.3, 4.2], 1.7, '#7d6a55', '#6a5946'),
    K.hull('#a5803a', ...([[0.17, 0.1], [0.24, 0.55]] as const).flatMap(([r, y]) => [[-r, -r], [r, -r], [r, r], [-r, r]].map(([p, q]) => [X(1.95) + p!, 6.35 + q!, y] as const))), ...shrub(K, X(1.95), 6.35, 0.2, 0.75, 299), ...nearOnly([K.hull(BUFF, ...disc(0, 0, 0.16, 6).flatMap(([p, q]) => [[X(3.65) + p * 0.8, H.wall + 0.45 + q * 0.8, 4.1], [X(3.65) + p * 1.3, H.wall + 0.45 + q * 1.3, 4.38]] as const))]), ...K.joinery(),
  ],
} satisfies BuildingProfile;
