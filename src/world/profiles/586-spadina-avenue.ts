import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, IRON, shrub } from './kit/baldwin-north-pieces.ts';
import { dustbin } from './kit/baldwin-south-pieces.ts';
import { bayKit, deck, pickets, stoop } from './kit/spadina-willcocks-bays.ts';
import { H586 as H, NO_586, TAIL_586 as T, WALL } from './kit/spadina-willcocks-plan.ts';

const TAUPE = '#7d6d60', SEAM = '#6e5f53', BROWN = '#574a40', TILES = '#4f5254', LINE = '#3f4244', STEP = '#50463d';
const h = bayKit(NO_586, H, { brick: TAUPE, mortar: SEAM, frame: '#8b7d70', sill: '#6a5b4f', surface: 'painted-brick', shade: '#4a4038', tiles: TILES, line: LINE, trim: BROWN, lintel: '#6a5b4f', base: '#675a4f', panel: '#6f6055', slats: '#6a5b4f' }, {
  low: [1.85, 4.0], high: [5.4, 7.4, 6.95], over: [7.1, 7.95, 5.3, 7.25, 6.8], attic: [9.9, 10.7, 8.85, 10.2], rail: 8.4, collar: 10.4, collarFill: '#7a6b5f',
}), { K } = h, { slab } = K;

const entrance = (): RoofPart[] => [
  ...K.door(h.W, 7.15, 8.15, H.floor, 3.55, { frame: '#6a5b4f', leaf: '#43352c', panes: [[0.2, 0.5, 0.8, 0.92]], light: 0.5, knob: 'r' }), K.on(h.W, 6.95, 8.35, 3.6, 3.92, 0.07, '#6a5b4f'), ...stoop(K, 6.75, 8.5, H.floor, 1.1, 5, STEP, '#665a4e', 0.3), ...K.pipe(h.W, 12.4, 0.2, 7.7, '#8b7d70', 0.3), ...K.pipe(h.W, 6.4, 0.2, 7.7, '#8b7d70', 0.3),
  K.hull('#5c4f45', [12.72, -2.0, 0], [13.2, -2.0, 0], [12.72, -2.06, 0], [13.2, -2.06, 0], [12.72, -2.0, 2.7], [13.2, -2.0, 2.7], [12.72, -2.06, 2.7], [13.2, -2.06, 2.7]),
];
const rear = (): RoofPart[] => {
  const y = T.top + 0.1;
  h.behind(T.a0, T.a1, T.b, [7.8, 10.3], [[1.4, 3.1], [4.5, 6.1]]);
  return [
    ...h.rear(), ...deck(K, T.a0, T.b, T.a1, H.wing!.b - 0.05, T.top, '#77756f', '#4e453d'), ...K.fence([[T.a0 + 0.1, -15.4, y], [T.a0 + 0.1, T.b + 0.1, y], [T.a1 - 0.1, T.b + 0.1, y], [T.a1 - 0.1, -15.4, y]], 1.05, '#8d8a84', { pitch: 0.16, width: 0.05, thick: 0.05 }), ...K.door(K.back(H.a0, H.a1, H.wing!.b), 7.4, 8.3, y, y + 1.6, { frame: '#8b7d70', leaf: BROWN }),
    ...K.stack(H.a1 - 0.4, -12.6, 0.5, 0.7, 8.6, 11.4, '#7d4536', '#6f4a3c', '#5f5a52'), ...h.chimney(H.a0 + 0.45, 13.3),
  ];
};
const yard = (): RoofPart[] => [
  K.paving(6.9, 1.6, 8.4, 6.75, '#7d5a4e'), slab(6.85, 0.8, 8.45, 1.7, 0, 0.04, '#7d5a4e'), K.bed(11.1, 4.1), ...shrub(K, 11.2, 4.1, 0.85, 1.7, 5861, ['#5c6b34', '#6b7a3e', '#48562a']), ...shrub(K, 9.3, 3.6, 0.55, 1.0, 5862), ...[9.4, 10.1, 10.8].flatMap((a) => dustbin(K, a, 0.65, '#26324a')), ...pickets(K, [[8.65, 6.1], [12.85, 6.1]], 0.85, IRON),
];

export default {
  osm: NO_586.osm, name: '586 Spadina Avenue',
  style: 'blank', wall: TAUPE, roof: TILES, trim: BROWN, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(7.65, WALL), width: 0.95, height: 3.3, shape: 'rect' }],
  roofParts: [...h.walls(), ...h.front(), ...h.roof(), ...rear(), ...entrance(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
