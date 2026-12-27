import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, IRON, nearOnly, range, shrub, type P3 } from './kit/baldwin-north-pieces.ts';
import { dustbin, houseNumber } from './kit/baldwin-south-pieces.ts';
import { bayKit, pickets, stoop, stoopRails } from './kit/spadina-willcocks-bays.ts';
import { H588 as H, NO_588, TAIL_588 as T, WALL } from './kit/spadina-willcocks-plan.ts';

const BRICK = '#8a4a35', SEAM = '#75493a', BROWN = '#4b3930', STONE = '#8d897f', AWNING = '#1f2022';
const h = bayKit(NO_588, H, { brick: BRICK, mortar: SEAM, frame: '#55463c', sill: '#5a463b', shade: '#4a2a20', tiles: '#6a6559', line: '#544f45', trim: BROWN, lintel: '#5f4337', base: '#6e6a62', panel: '#74402f', slats: '#5b473b' }, {
  low: [1.85, 4.0], high: [5.4, 7.4], over: [13.6, 14.45, 5.3, 7.25], attic: [16.32, 17.2, 8.85, 10.25], rail: 8.4, collar: 10.4, collarFill: '#8b9596',
}), { K } = h, { slab, hull } = K;

const entrance = (): RoofPart[] => {
  const a0 = 13.2, a1 = 14.8, c = (a0 + a1) / 2, r = 1.0, arc = (n: number, b: number): P3[] => range(n + 1).map((i) => { const t = (i * Math.PI) / (2 * n); return [b, WALL + r * 1.05 * Math.sin(t), 3.35 + r * Math.cos(t)] as P3; });
  return [
    ...K.door(h.W, 13.55, 14.5, H.floor, 3.3, { frame: BROWN, leaf: '#6d4a32', panes: [[0.2, 0.5, 0.8, 0.92]], light: 0.4, knob: 'r' }), ...stoop(K, a0, a1, H.floor, 1.0, 5, STONE, '#a5a196'), ...stoopRails(K, [a0 + 0.04, a1 - 0.04], H.floor, 1.0, 5, IRON),
    hull(AWNING, ...arc(6, a0), ...arc(6, a1), [a0, WALL, 3.35], [a1, WALL, 3.35]), slab(a0, WALL + r, a1, WALL + r * 1.06, 3.12, 3.4, AWNING), ...houseNumber(K.front(a0, a1, WALL + r * 0.98).F, c - a0, 3.62, 0.3, '588', '#c9c8c2', 0.1, 0.16),
    ...K.fence([[15.05, -0.9, 0.05], [15.05, 0.75, 0.05], [18.6, 0.75, 0.05], [18.6, -1.3, 0.05]], 1.0, IRON), slab(15.0, 0.68, 18.65, 0.82, 0, 0.14, CONCRETE), ...nearOnly([slab(15.6, -0.5, 17.9, 0.6, 0, 0.03, '#3b3a37')]),
    ...K.pipe(h.W, 18.95, 0.2, 7.7, BROWN, 0.3),
  ];
};
const rear = (): RoofPart[] => { h.behind(T.a0, T.a1, T.b, [14.5, 16.8], [[1.4, 3.1], [4.4, 6.0]]); return [...h.rear(), ...h.wing(T.a0, T.a1, T.b, H.wing!.b + 0.1, T.eave, T.ridge), ...h.chimney(H.a1 - 0.45), ...h.chimney(H.a0 + 0.45, 13.3)]; };
const yard = (): RoofPart[] => [
  K.paving(13.3, 1.5, 14.7, 6.75, CONCRETE), slab(13.3, 0.6, 14.7, 1.6, 0, 0.04, CONCRETE), K.bed(17.65, 4.1), ...shrub(K, 17.6, 4.1, 0.75, 1.1, 5881), ...shrub(K, 16.1, 3.4, 0.5, 0.8, 5882), ...pickets(K, [[14.95, 6.1], [19.7, 6.1]], 0.85, IRON, { kerb: '#8b877c' }), ...dustbin(K, 19.0, 1.7, '#26364a'),
];

export default {
  osm: NO_588.osm, name: '588 Spadina Avenue',
  style: 'blank', wall: BRICK, roof: '#6a6559', trim: BROWN, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(14.0, WALL), width: 0.95, height: 3.2, shape: 'rect' }],
  roofParts: [...h.walls(), ...h.front(), ...h.roof(), ...rear(), ...entrance(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
