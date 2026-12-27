import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, nearOnly, range } from './kit/baldwin-north-pieces.ts';
import { BLUE, H71 as H, NO_71, TERRACE } from './kit/cecil-south-plan.ts';
import { canopy, pillar, rowHouse } from './kit/cecil-south-row.ts';

const PAINT = '#7f8797', SEAM = '#737b8a', WHITE = '#c9cac7', BROWN = '#463835', TILES = '#5d6164', LINE = '#4b4f52', TIMBER = '#a1937c', PORCH = H.porch;
const h = rowHouse(NO_71, { brick: PAINT, mortar: SEAM, frame: WHITE, sill: WHITE, surface: 'painted-brick', shade: '#4d566a' }, [H.a0, H.a1], BLUE, { tiles: TILES, line: LINE }), { K, slab } = h, F = h.wall;

const front = (): RoofPart[] => {
  K.sash(F, 55.95, 56.65, 4.75, 6.2); K.sash(F, 58.95, 59.7, 4.75, 6.2); K.sash(F, 58.0, 59.6, 1.26, 3.2, { lights: 2 });
  return [
    ...h.slopes({ trim: WHITE, gutter: WHITE, eaves: [[H.a0 + 0.15, H.a1]] }), K.on(F, 57.87, 59.73, 1.14, 3.28, 0.02, BROWN), ...K.door(F, 57.55, 58.45, 3.95, 6.1, { frame: WHITE, leaf: '#b5b8bb', panes: [[0.15, 0.4, 0.85, 0.94]], knob: 'l' }),
    ...K.door(F, 56.0, 56.94, PORCH.floor, 3.25, { frame: PAINT, leaf: '#b4b7ba', light: 0.55, knob: 'r' }), ...nearOnly([0.25, 0.95, 1.65].flatMap((y) => [56.18, 56.52].map((a) => K.on(F, a, a + 0.24, PORCH.floor + y * 0.78 + 0.15, PORCH.floor + y * 0.78 + 0.6, 0.095, '#a4a8ac', 0)))), ...K.pipe(F, 59.9, 4.0, 6.3, WHITE, 0.25), ...K.pipe(K.lift(F, PORCH.b - TERRACE.wall - 0.1), 60.28, 0.3, 3.5, WHITE),
  ];
};
const porch = (): RoofPart[] => {
  const b = PORCH.b - 0.14, pier = [PAINT, SEAM, '#737b8a', 'painted-brick'] as const, y = 3.93, p = 55.8, q = 60.15;
  return [
    ...canopy(K, 55.72, 60.4, TERRACE.wall, PORCH.b, 3.28, 3.8, PAINT, WHITE, '#5a5d60'), ...[55.9, 57.56, 60.05].flatMap((a) => pillar(K, a, b, 1.5, 3.3, PAINT, pier, 0.13, 0.34)), slab(55.72, TERRACE.wall, 60.4, PORCH.b, 0, PORCH.floor, CONCRETE), ...K.flight(56.15, 57.32, PORCH.b, PORCH.floor, 2, 0.32, CONCRETE),
    ...K.fence([[p, TERRACE.wall + 0.1, y], [p, PORCH.b, y], [q, PORCH.b, y], [q, TERRACE.wall + 0.1, y]], 1.15, TIMBER, { pitch: 0.19, width: 0.1, thick: 0.04, rail: 0.09 }), ...range(4).map((i) => { const a = p + (i * (q - p)) / 3; return slab(a - 0.05, PORCH.b - 0.05, a + 0.05, PORCH.b + 0.05, y - 0.05, y + 1.2, TIMBER); }),
  ];
};
const back = (): RoofPart[] => {
  const tail = { a0: 55.75, a1: 59.05, b: -16.25, top: 2.8 }, boards = { colour: '#9a8d7d', kind: 'siding', mortar: '#897c6d' } as const;
  return [
    ...h.behind(H.wing, { deck: '#64676a', rim: '#6d625a', coat: boards, at: [56.7, 58.2], rows: [[3.8, 5.1]], frame: '#a3a39e' }), ...h.behind(tail, { deck: '#64676a', rim: '#8d8f8e', from: H.wing.b, coat: boards, at: [58.2], rows: [[1.2, 2.2]], frame: '#a3a39e' }),
    ...K.door(K.lift(K.back(tail.a0, tail.a1, tail.b), 0.09), 56.2, 57.1, 0.1, 2.2, { frame: '#a3a39e', leaf: '#5f5d58' }), ...h.light('back', 56.6, 57.4, 7.4, 8.4), ...h.light('back', 58.6, 59.4, 7.4, 8.4),
  ];
};
const yard = (): RoofPart[] => [K.paving(55.95, 3.7, 57.2, 5.0, CONCRETE), ...K.boards([57.9, 4.35], [60.35, 4.35], 0.8, '#978b78', '#7a6f5e')];

export default {
  osm: NO_71.osm, name: '71 Cecil Street', style: 'blank', wall: PAINT, roof: TILES, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(56.47, TERRACE.wall), width: 0.95, height: 3.2, shape: 'rect' }],
  roofParts: [...front(), ...porch(), ...back(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
