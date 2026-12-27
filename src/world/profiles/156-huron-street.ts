import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, houseKit, IRON, nearOnly, range, shrub, type Side } from './kit/baldwin-north-pieces.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { canted } from './kit/cecil-south-row.ts';
import { H156 as H, NO_156 } from './kit/huron-college-plan.ts';
import { cutRoof, slatted } from './kit/spadina-crescent-pieces.ts';

const BRICK = '#77594a', SEAM = '#66503f', STONE = '#9d9384', FRAME = '#3e3c3a', TILES = '#565a52', LINE = '#454941', SOFFIT = '#a8a398';
const K = houseKit(NO_156, { brick: BRICK, mortar: SEAM, frame: FRAME, sill: STONE, surface: 'brick', shade: '#33261f' }), { slab, course } = K, FLOORS = [[0.6, 2.2], [3.4, 5.2], [6.7, 8.45]] as const, F = K.lift(K.front(H.a0, H.a1, H.wall), 0.08);

const walls = (): RoofPart[] => {
  const { near, mid, far } = canted(K, H.bay, 0.08), slant = canted(K, [...H.cant, [H.a1, -12], [H.a1, -13]], 0.08).near, s = slant.F.length / 2, E = K.lift(K.east(H.a1, H.back, H.cant[1]![1]), 0.08), W = K.lift(K.west(H.a0, H.back, H.bay[0]![1]), 0.08), B = K.lift(K.back(H.a0, H.a1, H.back), 0.08);
  const stoned = (S: Side, p: number, q: number, y0: number, y1: number): RoofPart[] => { K.sash(S, p, q, y0, y1); return [K.on(S, p - 0.16, q + 0.16, y1 + 0.03, y1 + 0.32, 0.05, STONE)]; };
  for (const [y0, y1] of FLOORS) { for (const b of [-12.4, -16.6, -20.8, -24.8]) { K.sash(E, b - 0.4, b + 0.4, y0 + 0.2, y1); K.sash(W, b - 0.4, b + 0.4, y0 + 0.2, y1); } for (const a of [49.8, 53.8]) K.sash(B, a - 0.5, a + 0.5, y0 + 0.1, y1); }
  const n = near.F.length / 2, f = far.F.length / 2;
  return [
    course([[H.a0, H.back], ...H.bay, ...H.cant, [H.a1, H.back], [H.a0 + 0.01, H.back]], 0, 8.7, 0.075, BRICK, 'brick', SEAM),
    ...FLOORS.flatMap(([y0, y1], i) => [...(i ? stoned(mid, 49.0, 50.2, y0, y1) : []), ...stoned(near, n - 0.24, n + 0.24, y0, y1), ...stoned(far, f - 0.26, f + 0.26, y0, y1), ...stoned(slant, s - 0.6, s + 0.6, y0, y1)]),
    ...K.door(mid, 49.05, 50.1, H.floor, 2.35, { frame: FRAME, leaf: '#8d8a82', panes: [[0.16, 0.1, 0.84, 0.5], [0.16, 0.56, 0.84, 0.94]], knob: 'r' }), K.on(mid, 48.85, 50.35, 2.38, 2.68, 0.05, STONE), course(H.bay, 3.12, 3.3, 0.1, STONE), course(H.bay, 6.42, 6.6, 0.1, STONE), ...houseNumber(F.F, F.s(53.2), 2.75, 0.26, '156', '#c9c5ba', 0.02),
  ];
};
const top = (): RoofPart[] => {
  const [a0, b0, a1, b1] = H.roof.eaves, y = H.roof.y0;
  return [
    ...cutRoof(K, H.roof, TILES, LINE), slab(a0 + 0.06, b0 + 0.06, a1 - 0.06, b1 - 0.06, y - 0.16, y - 0.02, SOFFIT), ...([[a0, b1 - 0.04, a1, b1 + 0.02], [a0, b0 - 0.02, a1, b0 + 0.04], [a0 - 0.02, b0, a0 + 0.04, b1], [a1 - 0.04, b0, a1 + 0.02, b1]] as const).map(([p, q, r, s]) => slab(p, q, r, s, y - 0.18, y + 0.03, '#4a4640')),
    ...K.stack(49.2, -18.0, 0.6, 1.0, 9.0, 11.6, '#6d5143', '#5b4437', '#6d6a63', 2), slab(51.2, -13.4, 52.6, -12.2, 10.7, 10.95, '#7c8387'),
  ];
};
const stairs = (): RoofPart[] => {
  const a = H.a1 + 0.1, w = 0.85, land = (y: number, b0: number, b1: number): RoofPart[] => [slab(a, b0, a + w, b1, y - 0.07, y, IRON), ...K.fence([[a + w - 0.04, b0, y], [a + w - 0.04, b1, y]], 1.0, IRON, { pitch: 0.16 }), ...K.fence([[a, b1 - 0.03, y], [a + w, b1 - 0.03, y]], 1.0, IRON, { pitch: 0.16 })];
  return [...land(3.25, -15.4, -13.8), ...land(6.5, -21.4, -19.8), ...nearOnly(range(13).map((i) => slab(a + 0.08, -15.45 - i * 0.34, a + w - 0.1, -15.25 - i * 0.34, 3.4 + i * 0.235, 3.45 + i * 0.235, IRON))), K.hull(IRON, [a + w - 0.08, -15.4, 3.2], [a + w - 0.04, -15.4, 3.2], [a + w - 0.08, -15.4, 3.42], [a + w - 0.04, -15.4, 3.42], [a + w - 0.08, -19.8, 6.3], [a + w - 0.04, -19.8, 6.3], [a + w - 0.08, -19.8, 6.52], [a + w - 0.04, -19.8, 6.52])];
};
const yard = (): RoofPart[] => [
  K.paving(48.95, -7.3, 50.3, -4.2, CONCRETE), slab(48.9, -7.35, 50.35, -7.0, 0, 0.14, '#9a968c'), ...slatted(K, [50.5, -4.3], [55.4, -4.3], 1.0, 3, '#8a7a68'), ...slatted(K, [47.0, -4.3], [48.8, -4.3], 1.0, 3, '#8a7a68'), ...shrub(K, 51.8, -5.7, 0.8, 1.4, 1561, ['#5a5a38', '#6a6842', '#47482d']), ...shrub(K, 53.9, -5.9, 0.6, 0.7, 1562),
];

export default {
  osm: NO_156.osm, name: '156 Huron Street', style: 'blank', wall: BRICK, roof: TILES, trim: STONE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(49.58, H.bay[1]![1]), width: 1.05, height: 2.35, shape: 'rect' }],
  roofParts: [...walls(), ...top(), ...stairs(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
