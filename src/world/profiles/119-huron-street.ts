import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { DARK, GLASS, nearOnly, painted } from './kit/baldwin-north-pieces.ts';
import { scrawl } from './kit/henry-west-scrawls.ts';
import { NO_119, T119, TERRACE as T } from './kit/huron-baldwin-plan.ts';
import { OLD_BRICK, OLD_SEAM, STONE, terraceKit } from './kit/huron-baldwin-terrace.ts';

const RED = '#8a2c2a', SEAM = '#762624', BROWN = '#4a3029', W = '#cbc9c1', ROOF = { tiles: '#4c6045', line: '#3f5039' };
const H = terraceKit(T119, { brick: RED, mortar: SEAM, frame: DARK, sill: RED }, ROOF, BROWN), { K, wall } = H, { slab, on } = K, P = T.porch;

const front = (): RoofPart[] => {
  K.sash(wall, 6.8, 8.34, 1.77, 3.38, { lights: 2 });
  return [
    ...H.oriel({ path: [[7.28, T.wall], [7.75, -2.15], [8.9, -2.15], [9.37, T.wall]], y0: 4.85, y1: 6.76, lights: [5.0, 6.52], half: 0.44, side: 0.22, colour: BROWN }), H.head(6.8, 8.34, 3.38), H.head(9.75, 10.66, 3.15, 0.3), ...H.number(9.35, 2.52, '119'),
    ...K.door(wall, 9.75, 10.66, P.floor, 3.15, { frame: '#3a2a25', leaf: '#c3c2ba' }), ...nearOnly([...[[0.98, 1.6], [1.75, 2.3], [2.42, 2.95]].flatMap(([y0, y1]) => [on(wall, 9.9, 10.16, y0!, y1!, 0.088, '#aeada5'), on(wall, 10.25, 10.51, y0!, y1!, 0.088, '#aeada5')]), on(wall, 9.12, 9.55, 2.2, 2.42, 0.12, '#c9c8c0'), on(wall, 10.86, 11.1, 2.1, 2.55, 0.14, '#77797a'), on(wall, 10.95, 11.0, 2.55, 3.6, 0.05, '#8d8f8f')]),
  ];
};
const porch = (): RoofPart[] => [
  ...H.porch({ piers: [11.02], brick: { colour: '#7d5341', kind: 'brick', mortar: '#94705c' }, beam: BROWN, gutter: '#3f5140', roof: ROOF, steps: '#8f8d86', worn: '#aeaca4', rail: W, under: '#a5a6a3' }), slab(5.98, P.b - 0.02, 6.06, P.b + 0.06, 0, P.eave, '#c4c3bc'),
  ...([[6.1, 7.42], [9.24, 10.66]] as const).flatMap(([p, q]) => K.fence([[p, P.b - 0.1, P.floor], [q, P.b - 0.1, P.floor]], 0.92, W, { pitch: 0.12, width: 0.045, thick: 0.045, rail: 0.07 })), ...H.lattice(6.1, 7.4, '#a5a6a3'),
  slab(9.45, P.b - 0.1, 10.6, P.b + 0.03, 0, P.floor - 0.3, '#24211f'), slab(9.32, P.b, 9.46, 1.35, 0, 0.42, '#8f8c84'), slab(10.58, P.b, 10.74, 1.35, 0, 0.42, '#8f8c84'),
];
const back = (): RoofPart[] => {
  const S = K.lift(K.back(7.1, 11.3, -18.2), 0.13), E = K.lift(K.east(11.3, -21.4, -18.2), 0.09), coat = { colour: OLD_BRICK, kind: 'brick', mortar: OLD_SEAM } as const; K.sash(S, 10.2, 10.95, 5.35, 6.9, { frame: W, sill: STONE }); K.sash(S, 7.6, 8.2, 5.35, 6.9, { frame: W, sill: STONE });
  const e = 3.62, r = 0.28; return [
    ...H.roofs({ gutter: '#4a3029', back: coat, deck: '#4b4d50', at: [[6.4, 0.7, 5.2, 6.7], [6.4, 0.7, 1.7, 3.2]], frame: W }), ...H.box(6.4, 10.9, 10.35, '#46494b', '#3b3e42', [8.0, 9.4]), K.course([[11.3, -17.6], [11.3, -18.2], [7.1, -18.2], [7.1, -17.6]], 0, T.deck - 0.1, 0.08, coat.colour, coat.kind, coat.mortar), slab(7.05, -18.26, 11.35, -17.5, T.deck - 0.08, T.deck + 0.06, '#4b4d50'),
    K.course([[11.3, -18.2], [11.3, -21.4], [8.4, -21.4], [8.4, -18.2]], 0, e - 0.1, 0.08, '#8f7a5a', 'brick', '#a08b6b'), K.hull('#55575a', [8.4 - r, -21.4 - r, e], [11.3 + r, -21.4 - r, e], [11.3 + r, -18.15, e], [8.4 - r, -18.15, e], [9.85, -18.15, 4.75], [9.85, -19.9, 4.75], [8.4 - r, -21.4 - r, e - 0.1], [11.3 + r, -21.4 - r, e - 0.1], [11.3 + r, -18.15, e - 0.1], [8.4 - r, -18.15, e - 0.1]),
    K.slates([[[8.4 - r, -21.4 - r, e], [11.3 + r, -21.4 - r, e], [9.85, -19.9, 4.75]], [[11.3 + r, -21.4 - r, e], [11.3 + r, -18.15, e], [9.85, -18.15, 4.75], [9.85, -19.9, 4.75]], [[8.4 - r, -18.15, e], [8.4 - r, -21.4 - r, e], [9.85, -19.9, 4.75], [9.85, -18.15, 4.75]]], 0.2, '#45474a'), K.course([[11.3, -18.2], [11.3, -21.4], [8.4, -21.4], [8.4, -18.2]], e - 0.22, e - 0.02, r + 0.02, BROWN),
    ...K.door(E, -21.1, -20.3, 0.1, 2.1, { frame: BROWN, leaf: '#777a7b' }),
  ];
};
const yard = (): RoofPart[] => {
  const line = '#6f6a62', col = '#a39f95', f = (p: number, q: number): RoofPart[] => { const S = K.front(p, q, 7), L = q - p; return [...K.boards([p, 7], [q, 7], 1.0, col, line), ...nearOnly(painted(S.F, scrawl(0.15, L - 0.15, 0.25, 0.85, 4, 0.045, p * 3), '#34363a', 0.045))]; };
  return [
    K.paving(7.6, 1.3, 9.05, 6.7, '#a09c93'), ...[[6.3, 6.2], [10.4, 6.2], [5.95, 3.2], [10.8, 3.2]].map(([a, b]) => K.bed(a!, b!)), ...f(5.5, 7.5), ...f(9.15, 11.25), ...K.boards([5.5, 0.6], [5.5, 7], 1.0, col, line), ...K.boards([11.25, 7], [11.25, 0.6], 1.0, col, line),
    ...nearOnly([[6.2, 1.1, '#2d3033'], [6.95, 1.05, '#2d3033']].map(([a, b, c]) => K.hull(c as string, ...([[0.24, 0.02], [0.3, 0.95], [0.31, 1.02]] as const).flatMap(([w, y]) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [(a as number) + i! * w, (b as number) + j! * w, y] as const))))),
  ];
};

export default {
  osm: NO_119.osm, name: '119 Huron Street', style: 'blank', wall: RED, roof: ROOF.tiles, trim: STONE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(10.2, T.wall), width: 0.8, height: 3.0, shape: 'rect' }],
  roofParts: [...front(), ...porch(), ...back(), ...H.fire(5.65), ...H.dormer({ a0: 7.56, a1: 9.09, win: [7.8, 8.85], face: BROWN, frame: '#5a3b32', side: BROWN }), ...K.stack(5.66, -5.7, 0.62, 1.0, 8.6, 12.7, '#6a4b3f', '#80604f', '#5c4238', 3), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
