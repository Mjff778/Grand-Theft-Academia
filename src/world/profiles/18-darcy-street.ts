import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, LINING, shrub } from './kit/baldwin-north-pieces.ts';
import { pent } from './kit/cecil-south-row.ts';
import { hooded, railing, shoulder, steep, timberPosts } from './kit/darcy-mansards.ts';
import { H18 as H, NO_18 } from './kit/darcy-mccaul-plan.ts';
import { low } from './kit/henry-east-south-pieces.ts';
import { westHouse } from './kit/mccaul-west-pieces.ts';
import { bayLights } from './kit/ross-gables.ts';

const PAINT = '#4b4e52', SEAM = '#404347', BLACK = '#26282b', TILES = { tiles: '#625a63', line: '#504951' }, METAL = { tiles: '#6b4a46', line: '#543a37' }, TIMBER = '#9b7650', RENDER = '#94663f', CREAM = '#aaa59b';
const COAT = { colour: PAINT, kind: 'painted-brick' as const, mortar: SEAM }, P = H.porch, y = H.floor;
const T = westHouse(NO_18, { brick: PAINT, mortar: SEAM, frame: BLACK, sill: BLACK, surface: 'painted-brick' }, { front: [H.wall, H.eave], ridge: [-9, H.curb], back: [H.back, H.eave] }, [H.a0, H.a1]), { K, slab, skin } = T, F = T.face(H.wall);
const front = (): RoofPart[] => {
  const at = { frame: BLACK, ring: '#3a3d41', sill: BLACK }, hood = { side: BLACK, tiles: '#3a3b3f', line: '#2c2d30', trim: BLACK, frame: '#8d8f91' };
  return [
    skin([[H.a0, H.back], [H.a0, H.wall], [H.a1, H.wall]], 0, H.eave, COAT), skin([[H.a1, H.wall], [H.a1, H.back]], 0, H.eave + 0.4, { colour: RENDER, kind: 'stucco', mortar: RENDER }), ...[[-29.35, -28.55], [-27.6, -26.85], [-25.85, -25.1]].flatMap(([p, q]) => low(K, F, p!, q!, 4.28, 5.85, at)),
    ...steep(K, { a0: H.a0 + 0.22, a1: H.a1 - 0.22, b: H.wall, y0: H.eave + 0.02, y1: H.curb, set: 0.95, back: H.wall - 1.2 }, TILES, BLACK, { cap: '#4a4c50' }), ...[-28.2, -26.0].flatMap((a) => hooded(K, { a, w: 0.48, b: H.wall - 0.22, back: H.wall - 1.3, y0: 7.0, y1: 8.45, peak: 8.95 }, hood)),
    ...shoulder(K, H.a0, -1, [[H.wall + 0.12, H.eave + 0.2], [H.wall - 0.75, H.curb + 0.2], [H.back, H.curb + 0.05]], H.eave - 0.1, 0.24, PAINT, '#55585c'), ...shoulder(K, H.a1, 1, [[H.wall + 0.12, H.eave + 0.2], [H.wall - 0.75, H.curb + 0.2], [H.back, H.curb + 0.05]], H.eave - 0.1, 0.24, RENDER, '#55585c'), slab(H.a0 + 0.2, H.back, H.a1 - 0.2, H.wall - 1.1, H.curb - 0.06, H.curb + 0.03, '#5d6668'),
    skin(H.bay, 0, 2.95, COAT), ...bayLights(K, H.bay, [[1.05, 2.68]], { half: 0.42, side: 0.22, frame: BLACK, sill: BLACK, arch: [BLACK, '#3a3d41'] }, 0.1), slab(-29.0, -4.75, -28.3, -4.5, 0.05, 0.4, '#5b4138'),
    ...T.door(F, -25.98, -25.1, y, 2.92, { frame: BLACK, leaf: '#2b2d30', light: 0.55, panes: [[0.2, 0.3, 0.8, 0.9]], knob: 'l' }), K.on(F, -26.75, -26.3, 1.55, 1.85, 0.12, '#a9abaa'), K.on(F, -26.3, -26.18, 2.35, 2.6, 0.12, '#d8cda0'),
  ];
};
const porch = (): RoofPart[] => [
  ...pent(K, H.a0 + 0.05, P.a0 - 0.08, H.wall, -4.45, P.low + 0.05, P.high, METAL, CREAM), ...pent(K, P.a0 - 0.12, P.a1 + 0.25, H.wall, P.b, P.low, P.high, METAL, CREAM, [0.35, 0.35]), ...timberPosts(K, [P.a0 + 0.12, P.a1 - 0.1], P.b - 0.1, y, P.low - 0.3, 0.17, TIMBER),
  slab(P.a0 + 0.25, H.wall, P.a1, P.b, y - 0.12, y, '#8d877c'), slab(P.a0 + 0.25, P.b - 0.05, P.a1, P.b + 0.02, 0, y - 0.1, '#7b5e42'), slab(P.a0 + 0.28, H.wall, P.a1 - 0.05, P.b - 0.05, 2.75, 2.8, LINING), ...railing(K, [P.a0 + 0.2, P.b - 0.1], [-26.65, P.b - 0.1], y, 0.92, TIMBER), ...railing(K, [P.a0 + 0.2, -4.4], [P.a0 + 0.2, P.b - 0.15], y, 0.92, TIMBER), ...railing(K, [P.a1 - 0.08, H.wall + 0.15], [P.a1 - 0.08, P.b - 0.15], y, 0.92, TIMBER), ...T.flight(-26.5, -25.0, P.b, y, 3, 0.3, '#8f7a5e', '#a08d72'),
];
const yard = (): RoofPart[] => [slab(-29.75, -4.1, -27.6, 1.88, 0, 0.1, '#7c8f3e'), K.paving(-26.4, -2.2, -25.3, 1.8, '#85898a', 0.12), ...shrub(K, -27.95, -3.0, 0.38, 0.85, 181), ...shrub(K, -28.9, -3.6, 0.3, 0.5, 182), K.on(T.left(H.a0, 0.1), -6.2, -6.12, 0.4, 6.2, 0.08, '#8a8c8d')];
const behind = (): RoofPart[] => { const R = H.rear; return [skin([[H.a1, H.back], [H.a0, H.back]], 0, H.curb - 0.1, COAT), ...T.rear(R.a0, R.a1, R.b, R.top, { colour: '#7a4b3d', kind: 'brick', mortar: '#8f6a5b' }, { deck: '#6f4b46', rim: '#5a3d39', from: H.back, at: [-27.8, -25.8], rows: [[3.9, 5.2], [1.1, 2.5]], frame: '#c6c4be' })]; };
export default {
  osm: NO_18.osm, name: "18 D'Arcy Street", style: 'blank', wall: PAINT, roof: '#5d6668', trim: BLACK, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(-25.54, H.wall), width: 0.9, height: 2.9, shape: 'rect' }], roofParts: [...front(), ...porch(), ...yard(), ...behind(), ...K.joinery()],
} satisfies BuildingProfile;
